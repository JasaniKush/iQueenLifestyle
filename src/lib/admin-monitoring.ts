/**
 * Server-side Admin Activity Monitoring, Session Lifecycle & Notification Orchestrator.
 *
 * Security invariants:
 * - Only runs server-side; never imports into client bundles.
 * - Never trusts admin ID/name/email from request bodies; always receives verified server identity.
 * - Preserves audit history in Supabase + in-memory fallback independently of entity deletions.
 * - Never exposes passwords, raw session tokens, API keys, or cookies in logs or emails.
 * - Separates transaction persistence from email delivery so failed emails never lose logs.
 */

import crypto from 'crypto';
import {
  AdminActivityLog,
  AdminLogoutType,
  AdminNotificationSettings,
  AdminSession,
  FieldChangeDiff,
  NotificationDeliveryStatus,
  Product,
  Profile,
} from '@/types/database';
import { isSupabaseConfigured, getServiceSupabase } from '@/lib/supabase';
import { isOwnerAdminEmail } from '@/lib/admin-auth';
import {
  buildAdminLoginEmail,
  buildAdminLogoutEmail,
  buildCatalogueUpdateEmail,
  buildGeneralAdminEventEmail,
  buildProductDeletedEmail,
  buildProductEditedEmail,
  buildProductsAddedEmail,
  RenderedEmail,
} from '@/lib/email/templates';
import {
  getDefaultNotificationEmail,
  sendTransactionalEmail,
} from '@/lib/email/mailer';

// Shared in-memory stores attached to globalThis so Next.js route chunks stay consistent
const globalAuditLogs: AdminActivityLog[] =
  (globalThis as any).__iqueen_audit_logs_v2 || [];
const globalAdminSessions: AdminSession[] =
  (globalThis as any).__iqueen_admin_sessions_v2 || [];
const globalSessionTokenMap: Map<string, string> =
  (globalThis as any).__iqueen_session_token_map_v2 || new Map<string, string>();
const globalEventKeys: Set<string> =
  (globalThis as any).__iqueen_audit_event_keys_v2 || new Set<string>();
const globalHeartbeatThrottle: Map<string, number> =
  (globalThis as any).__iqueen_heartbeat_throttle_v2 || new Map<string, number>();

const defaultSettings: AdminNotificationSettings = {
  id: 'default',
  notification_email: getDefaultNotificationEmail(),
  notify_on_login: true,
  notify_on_logout: true,
  notify_on_product_changes: true,
  notify_on_catalogue_changes: true,
  notify_on_buyer_changes: true,
  notify_on_order_changes: true,
  notify_on_security_changes: true,
  updated_at: new Date().toISOString(),
};

if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).__iqueen_audit_logs_v2 = globalAuditLogs;
  (globalThis as any).__iqueen_admin_sessions_v2 = globalAdminSessions;
  (globalThis as any).__iqueen_session_token_map_v2 = globalSessionTokenMap;
  (globalThis as any).__iqueen_audit_event_keys_v2 = globalEventKeys;
  (globalThis as any).__iqueen_heartbeat_throttle_v2 = globalHeartbeatThrottle;
}

let inMemorySettings: AdminNotificationSettings =
  (globalThis as any).__iqueen_notif_settings_v2 || { ...defaultSettings };
if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).__iqueen_notif_settings_v2 = inMemorySettings;
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-' + crypto.randomBytes(6).toString('hex');
}

export function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function parseUserAgentInfo(userAgent?: string | null): {
  device: string;
  browser: string;
} {
  const ua = userAgent || '';
  if (!ua) return { device: 'Unknown Device', browser: 'Unknown Browser' };

  let device = 'Desktop';
  if (/iPhone/i.test(ua)) device = 'iPhone (iOS)';
  else if (/iPad/i.test(ua)) device = 'iPad (iPadOS)';
  else if (/Android/i.test(ua)) device = /Mobile/i.test(ua) ? 'Android Mobile' : 'Android Tablet';
  else if (/Windows/i.test(ua)) device = 'Windows PC';
  else if (/Macintosh|Mac OS X/i.test(ua)) device = 'Mac';
  else if (/Linux/i.test(ua)) device = 'Linux Desktop';

  let browser = 'Unknown Browser';
  const edge = ua.match(/Edg\/([\d.]+)/);
  const chrome = ua.match(/Chrome\/([\d.]+)/);
  const firefox = ua.match(/Firefox\/([\d.]+)/);
  const safari = ua.match(/Version\/([\d.]+).*Safari/);

  if (edge) browser = `Microsoft Edge ${edge[1].split('.')[0]}`;
  else if (chrome && !/Edg\//i.test(ua)) browser = `Google Chrome ${chrome[1].split('.')[0]}`;
  else if (firefox) browser = `Mozilla Firefox ${firefox[1].split('.')[0]}`;
  else if (safari) browser = `Apple Safari ${safari[1].split('.')[0]}`;
  else if (/curl/i.test(ua)) browser = 'API Client (curl)';

  return { device, browser };
}

export function extractSafeIp(request?: Request): string | undefined {
  if (!request) return undefined;
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim().slice(0, 64);
  const realIp = request.headers.get('x-real-ip');
  return realIp ? realIp.trim().slice(0, 64) : undefined;
}

// ─────────────────────────────────────────────────────────────────────────────
// Notification Settings
// ─────────────────────────────────────────────────────────────────────────────

export async function getNotificationSettings(): Promise<AdminNotificationSettings> {
  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const { data, error } = await client
        .from('admin_notification_settings')
        .select('*')
        .eq('id', 'default')
        .maybeSingle();
      if (!error && data) {
        return {
          ...(data as AdminNotificationSettings),
          notification_email:
            process.env.ADMIN_ACTIVITY_NOTIFICATION_EMAIL?.trim() ||
            data.notification_email ||
            getDefaultNotificationEmail(),
        };
      }
    } catch {
      // Fallback
    }
  }
  return {
    ...inMemorySettings,
    notification_email:
      process.env.ADMIN_ACTIVITY_NOTIFICATION_EMAIL?.trim() ||
      inMemorySettings.notification_email ||
      getDefaultNotificationEmail(),
  };
}

export async function updateNotificationSettings(
  updates: Partial<AdminNotificationSettings>
): Promise<AdminNotificationSettings> {
  const now = new Date().toISOString();
  inMemorySettings = {
    ...inMemorySettings,
    ...updates,
    id: 'default',
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      await client.from('admin_notification_settings').upsert({
        id: 'default',
        notification_email: inMemorySettings.notification_email,
        notify_on_login: inMemorySettings.notify_on_login,
        notify_on_logout: inMemorySettings.notify_on_logout,
        notify_on_product_changes: inMemorySettings.notify_on_product_changes,
        notify_on_catalogue_changes: inMemorySettings.notify_on_catalogue_changes,
        notify_on_buyer_changes: inMemorySettings.notify_on_buyer_changes,
        notify_on_order_changes: inMemorySettings.notify_on_order_changes,
        notify_on_security_changes: inMemorySettings.notify_on_security_changes,
        updated_at: now,
      });
    } catch (err) {
      console.warn('[Audit] Supabase updateNotificationSettings fallback:', err);
    }
  }

  return inMemorySettings;
}

// ─────────────────────────────────────────────────────────────────────────────
// Email Renderer from Audit Record (used for immediate send AND safe retries)
// ─────────────────────────────────────────────────────────────────────────────

export function renderEmailForAuditLog(log: AdminActivityLog): RenderedEmail | null {
  if (log.status === 'failed') return null;
  const adminName = log.admin_name || log.admin_email || log.admin_id || 'Administrator';
  const adminEmail = log.admin_email || '';
  const meta = log.metadata || {};

  const logType = log.action_type;
  switch (logType) {
    case 'ADMIN_LOGIN':
      return buildAdminLoginEmail({
        adminName,
        adminEmail,
        loginAt: (meta.login_at as string) || log.created_at,
        device: (meta.device as string) || 'Unknown Device',
        browser: (meta.browser as string) || 'Unknown Browser',
        sessionId: log.session_id || log.entity_id || log.id,
      });

    case 'ADMIN_LOGOUT':
    case 'ADMIN_SESSION_EXPIRED':
      return buildAdminLogoutEmail({
        adminName,
        adminEmail,
        loginAt: (meta.login_at as string) || log.created_at,
        logoutAt: (meta.logout_at as string) || log.created_at,
        lastActivityAt: meta.last_activity_at as string | undefined,
        durationSeconds: Number(meta.session_duration_seconds ?? 0),
        sessionEndTypeLabel:
          (meta.session_end_type_label as string) ||
          (logType === 'ADMIN_SESSION_EXPIRED'
            ? 'Session expiry'
            : 'Explicit logout'),
        sessionId: log.session_id || log.entity_id || log.id,
      });

    case 'PRODUCT_CREATED':
    case 'PRODUCT_BULK_CREATED':
    case 'CATALOGUE_PRODUCTS_CREATED': {
      const products = Array.isArray(meta.products)
        ? meta.products
        : [{ id: log.entity_id || 'N/A', name: log.entity_name || 'Product', sku: meta.sku }];
      return buildProductsAddedEmail({
        adminName,
        creationMethod:
          meta.creation_method === 'Bulk'
            ? 'Bulk'
            : meta.creation_method === 'Catalogue'
            ? 'Catalogue'
            : 'Manual',
        createdAt: log.created_at,
        products,
      });
    }

    case 'PRODUCT_UPDATED': {
      const changes: FieldChangeDiff[] = Array.isArray(meta.changes) ? meta.changes : [];
      return buildProductEditedEmail({
        adminName,
        productName: log.entity_name || 'Product',
        productId: log.entity_id || 'N/A',
        updatedAt: log.created_at,
        changes:
          changes.length > 0
            ? changes
            : [
                {
                  field: 'updated',
                  label: 'Update Summary',
                  previousValue: 'Previous revision',
                  updatedValue: log.activity_description || 'Product updated',
                },
              ],
      });
    }

    case 'PRODUCT_BULK_UPDATED': {
      const items = Array.isArray(meta.products) ? meta.products : [];
      const targetStatus = String(meta.new_status || log.new_values?.status || 'updated');
      return buildGeneralAdminEventEmail({
        subject: `iQueen Lifestyle | ${items.length} Products Updated (${targetStatus})`,
        eyebrow: 'Bulk Product Update',
        heading: 'BULK PRODUCT STATUS UPDATED',
        intro: `An administrator updated the status of ${items.length} product(s).`,
        adminName,
        timestamp: log.created_at,
        details: [
          { label: 'Updated Products Count', value: String(items.length) },
          { label: 'New Status', value: targetStatus },
          {
            label: 'Affected Products',
            value:
              items
                .slice(0, 25)
                .map((p: any) => `${p.name || p.id} (${p.id})`)
                .join(', ') + (items.length > 25 ? ` + ${items.length - 25} more` : ''),
          },
        ],
        footerLabel: 'iQueen Lifestyle | Product Management Notification',
      });
    }

    case 'PRODUCT_DELETED':
    case 'PRODUCT_BULK_DELETED': {
      const products = Array.isArray(meta.products)
        ? meta.products
        : [{ id: log.entity_id || 'N/A', name: log.entity_name || 'Product', sku: meta.sku }];
      return buildProductDeletedEmail({
        adminName,
        deletedAt: log.created_at,
        products,
      });
    }

    case 'CATALOGUE_UPLOADED':
    case 'CATALOGUE_REPLACED':
      return buildCatalogueUpdateEmail({
        action: logType === 'CATALOGUE_REPLACED' ? 'Replacement' : 'New Upload',
        fileName: (meta.file_name as string) || log.entity_name || 'Catalogue File',
        fileType: (meta.file_type as string) || 'Document',
        fileSizeDisplay: (meta.file_size_display as string) || 'N/A',
        uploadedBy: adminName,
        uploadedAt: log.created_at,
        itemsDetected:
          typeof meta.items_detected === 'number' ? meta.items_detected : undefined,
      });

    default:
      return buildGeneralAdminEventEmail({
        subject: `iQueen Lifestyle | ${meta.email_subject_suffix || logType.replace(/_/g, ' ')}`,
        eyebrow: meta.eyebrow || 'Admin Activity',
        heading: meta.heading || logType.replace(/_/g, ' '),
        intro: log.activity_description || 'An administrative operation was completed.',
        adminName,
        timestamp: log.created_at,
        details: [
          { label: 'Action Type', value: logType },
          ...(log.entity_name ? [{ label: 'Target', value: log.entity_name }] : []),
          ...(log.entity_id ? [{ label: 'Entity ID', value: log.entity_id }] : []),
          ...(log.old_values?.status
            ? [{ label: 'Previous Status', value: String(log.old_values.status) }]
            : []),
          ...(log.new_values?.status
            ? [{ label: 'New Status', value: String(log.new_values.status) }]
            : []),
          ...(meta.extra_summary ? [{ label: 'Details', value: String(meta.extra_summary) }] : []),
        ],
        notice: meta.notice as string | undefined,
        footerLabel: 'iQueen Lifestyle | Admin Monitoring Notification',
      });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Audit Logging + Notification Pipeline
// ─────────────────────────────────────────────────────────────────────────────

function shouldSendNotificationForType(
  activityType: string,
  settings: AdminNotificationSettings
): boolean {
  if (activityType === 'ADMIN_LOGIN') return settings.notify_on_login;
  if (activityType === 'ADMIN_LOGOUT' || activityType === 'ADMIN_SESSION_EXPIRED') {
    return settings.notify_on_logout;
  }
  if (activityType.startsWith('PRODUCT_') || activityType.startsWith('CATALOGUE_PRODUCTS')) {
    return settings.notify_on_product_changes;
  }
  if (activityType.startsWith('CATALOGUE_') || activityType.startsWith('COLLECTION_')) {
    return settings.notify_on_catalogue_changes;
  }
  if (activityType.startsWith('BUYER_')) return settings.notify_on_buyer_changes;
  if (activityType.startsWith('ORDER_')) return settings.notify_on_order_changes;
  if (activityType.startsWith('ADMIN_') || activityType.startsWith('SETTINGS_')) {
    return settings.notify_on_security_changes;
  }
  return true;
}

export async function recordAdminAuditEvent(params: {
  admin: Profile | { id: string; email: string; full_name: string };
  sessionId?: string;
  activityType: string;
  description: string;
  entityType: string;
  entityId: string;
  entityName?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  metadata?: Record<string, any>;
  eventKey?: string;
  status?: 'success' | 'failed';
  ipAddress?: string;
  sendEmail?: boolean;
}): Promise<AdminActivityLog> {
  // Duplicate event guard (idempotency)
  if (params.eventKey) {
    if (globalEventKeys.has(params.eventKey)) {
      const existing = globalAuditLogs.find((l) => l.event_key === params.eventKey);
      if (existing) return existing;
    }
    if (isSupabaseConfigured()) {
      try {
        const client = getServiceSupabase();
        const { data: existingDb } = await client
          .from('admin_activity_logs')
          .select('*')
          .eq('event_key', params.eventKey)
          .maybeSingle();
        if (existingDb) {
          return mapDbLogToType(existingDb);
        }
      } catch {
        // Ignore lookup error and continue
      }
    }
    globalEventKeys.add(params.eventKey);
  }

  const now = new Date().toISOString();
  const id = generateUuid();
  const status = params.status || 'success';
  const adminName = (params.admin.full_name || params.admin.email).replace(' (Administrator)', '');

  // Step 3: Write the audit record FIRST so failure to send email never loses the record
  const actorIsOwner = isOwnerAdminEmail(params.admin.email);
  const shouldAttemptEmail =
    status === 'success' && params.sendEmail !== false && !actorIsOwner;

  const logRecord: AdminActivityLog = {
    id,
    admin_id: params.admin.id,
    admin_name: adminName,
    admin_email: params.admin.email,
    session_id: params.sessionId,
    action_type: params.activityType,
    activity_description: params.description,
    entity_type: params.entityType,
    entity_id: params.entityId,
    entity_name: params.entityName,
    target_resource: `${params.entityType}:${params.entityName || params.entityId}`,
    old_values: params.oldValues || {},
    new_values: params.newValues || {},
    metadata: params.metadata || {},
    details: {
      description: params.description,
      old_values: params.oldValues || {},
      new_values: params.newValues || {},
      ...(params.metadata || {}),
    },
    event_key: params.eventKey,
    status,
    notification_status: shouldAttemptEmail ? 'pending' : 'skipped',
    notification_attempts: 0,
    created_at: now,
  };

  globalAuditLogs.unshift(logRecord);
  if (globalAuditLogs.length > 2000) globalAuditLogs.length = 2000;

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      await client.from('admin_activity_logs').insert({
        id: logRecord.id,
        admin_id: uuidRegex.test(params.admin.id) ? params.admin.id : null,
        actor_admin_id: params.admin.id,
        admin_name: logRecord.admin_name,
        admin_email: logRecord.admin_email,
        session_id: params.sessionId && uuidRegex.test(params.sessionId) ? params.sessionId : null,
        action: logRecord.action_type,
        activity_type: logRecord.action_type,
        activity_description: logRecord.activity_description,
        entity_type: logRecord.entity_type,
        entity_id: logRecord.entity_id,
        entity_name: logRecord.entity_name,
        old_values: logRecord.old_values,
        new_values: logRecord.new_values,
        metadata: logRecord.metadata,
        details: logRecord.details,
        ip_address: params.ipAddress || null,
        event_key: logRecord.event_key || null,
        status: logRecord.status,
        notification_status: logRecord.notification_status,
        notification_attempts: 0,
        created_at: now,
      });
    } catch (dbErr) {
      console.warn('[Audit] Failed to insert audit log in Supabase (kept in memory):', dbErr);
    }
  }

  // Step 4 & 5: Trigger immediate silent email ONLY for non-owner admins (e.g. Rudra)
  if (shouldAttemptEmail) {
    const settings = await getNotificationSettings();
    if (shouldSendNotificationForType(params.activityType, settings)) {
      await deliverAuditNotification(logRecord, settings.notification_email);
    } else {
      await updateLogNotificationStatus(logRecord.id, {
        notification_status: 'skipped',
      });
    }
  }

  return logRecord;
}

async function deliverAuditNotification(
  logRecord: AdminActivityLog,
  recipientEmail?: string
): Promise<AdminActivityLog> {
  // Never resend if already delivered
  if (logRecord.notification_status === 'sent') {
    return logRecord;
  }

  const email = renderEmailForAuditLog(logRecord);
  if (!email) {
    return updateLogNotificationStatus(logRecord.id, {
      notification_status: 'skipped',
    });
  }

  const recipient = recipientEmail || getDefaultNotificationEmail();
  const result = await sendTransactionalEmail({
    to: recipient,
    email,
    idempotencyKey: logRecord.event_key || `audit-${logRecord.id}`,
  });

  const nextAttempts = (logRecord.notification_attempts || 0) + Math.max(1, result.attempts);
  const nextStatus: NotificationDeliveryStatus = result.ok ? 'sent' : 'failed';

  return updateLogNotificationStatus(logRecord.id, {
    notification_status: nextStatus,
    notification_provider: result.provider,
    notification_message_id: result.messageId,
    notification_error: result.ok ? '' : result.error,
    notification_attempts: nextAttempts,
    notification_sent_at: result.ok ? new Date().toISOString() : undefined,
  });
}

async function updateLogNotificationStatus(
  logId: string,
  updates: Partial<AdminActivityLog>
): Promise<AdminActivityLog> {
  const cleanedUpdates = {
    ...updates,
    notification_error: updates.notification_error === '' ? undefined : updates.notification_error,
  };
  const idx = globalAuditLogs.findIndex((l) => l.id === logId);
  if (idx !== -1) {
    globalAuditLogs[idx] = { ...globalAuditLogs[idx], ...cleanedUpdates };
  }

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const payload: Record<string, any> = {};
      if (updates.notification_status !== undefined) payload.notification_status = updates.notification_status;
      if (updates.notification_provider !== undefined) payload.notification_provider = updates.notification_provider;
      if (updates.notification_message_id !== undefined) payload.notification_message_id = updates.notification_message_id;
      if (updates.notification_error !== undefined) {
        payload.notification_error = updates.notification_error === '' ? null : updates.notification_error;
      }
      if (updates.notification_attempts !== undefined) payload.notification_attempts = updates.notification_attempts;
      if (updates.notification_sent_at !== undefined) payload.notification_sent_at = updates.notification_sent_at;

      if (Object.keys(payload).length > 0) {
        await client.from('admin_activity_logs').update(payload).eq('id', logId);
      }
    } catch (err) {
      console.warn('[Audit] Failed to update notification status in Supabase:', err);
    }
  }

  return (
    globalAuditLogs[idx] || {
      id: logId,
      admin_id: 'system',
      action_type: 'UNKNOWN',
      target_resource: '',
      created_at: new Date().toISOString(),
      ...updates,
    }
  );
}

/**
 * Safely retries ONLY the failed email delivery without ever re-executing the original mutation.
 */
export async function retryAuditNotification(logId: string): Promise<AdminActivityLog | null> {
  const logs = await listAuditLogs({ limit: 500 });
  const target = logs.find((l) => l.id === logId);
  if (!target) return null;
  if (target.notification_status === 'sent') return target;
  if (target.status === 'failed') return target;

  const settings = await getNotificationSettings();
  return deliverAuditNotification(target, settings.notification_email);
}

// ─────────────────────────────────────────────────────────────────────────────
// Session Lifecycle (Login, Heartbeat, Explicit Logout, Expiry Sweep)
// ─────────────────────────────────────────────────────────────────────────────

export async function startAdminSession(params: {
  admin: Profile;
  token: string;
  ttlMs: number;
  request?: Request;
}): Promise<AdminSession> {
  const nowMs = Date.now();
  const loginAt = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + params.ttlMs).toISOString();
  const sessionId = generateUuid();
  const tokenHash = hashSessionToken(params.token);
  const { device, browser } = parseUserAgentInfo(params.request?.headers.get('user-agent'));
  const ip = extractSafeIp(params.request);
  const adminName = params.admin.full_name.replace(' (Administrator)', '');

  const session: AdminSession = {
    id: sessionId,
    admin_id: params.admin.id,
    admin_name: adminName,
    admin_email: params.admin.email,
    login_at: loginAt,
    last_activity_at: loginAt,
    expires_at: expiresAt,
    session_status: 'active',
    device_information: device,
    browser_information: browser,
    ip_address: ip,
    created_at: loginAt,
  };

  globalAdminSessions.unshift(session);
  if (globalAdminSessions.length > 500) globalAdminSessions.length = 500;
  globalSessionTokenMap.set(tokenHash, sessionId);

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      await client.from('admin_sessions').insert({
        id: session.id,
        admin_id: session.admin_id,
        admin_name: session.admin_name,
        admin_email: session.admin_email,
        session_token_hash: tokenHash,
        login_at: session.login_at,
        last_activity_at: session.last_activity_at,
        expires_at: session.expires_at,
        session_status: 'active',
        device_information: session.device_information,
        browser_information: session.browser_information,
        ip_address: session.ip_address || null,
      });
    } catch (err) {
      console.warn('[Audit] Failed to store admin_sessions in Supabase:', err);
    }
  }

  await recordAdminAuditEvent({
    admin: params.admin,
    sessionId: session.id,
    activityType: 'ADMIN_LOGIN',
    description: `${adminName} signed in to the administrator dashboard (${browser} on ${device}).`,
    entityType: 'session',
    entityId: session.id,
    entityName: `${adminName} Session`,
    newValues: { status: 'active', login_at: loginAt },
    metadata: {
      login_at: loginAt,
      device,
      browser,
    },
    eventKey: `login:${session.id}`,
    status: 'success',
    ipAddress: ip,
  });

  return session;
}

export async function resolveSessionByToken(token: string): Promise<AdminSession | null> {
  const tokenHash = hashSessionToken(token);
  const mappedId = globalSessionTokenMap.get(tokenHash);
  if (mappedId) {
    const found = globalAdminSessions.find((s) => s.id === mappedId);
    if (found) return found;
  }

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const { data, error } = await client
        .from('admin_sessions')
        .select('*')
        .eq('session_token_hash', tokenHash)
        .maybeSingle();
      if (!error && data) {
        const s = mapDbSessionToType(data);
        globalSessionTokenMap.set(tokenHash, s.id);
        if (!globalAdminSessions.some((x) => x.id === s.id)) {
          globalAdminSessions.unshift(s);
        }
        return s;
      }
    } catch {
      // Ignore
    }
  }
  return null;
}

export async function touchAdminSession(token: string, force = false): Promise<AdminSession | null> {
  const session = await resolveSessionByToken(token);
  if (!session || session.session_status !== 'active') return session;

  const nowMs = Date.now();
  if (new Date(session.expires_at).getTime() <= nowMs) {
    await endAdminSession({ token, logoutType: 'session_expiry' });
    return null;
  }

  const lastThrottle = globalHeartbeatThrottle.get(session.id) || 0;
  if (!force && nowMs - lastThrottle < 60_000) {
    return session;
  }

  globalHeartbeatThrottle.set(session.id, nowMs);
  const nowIso = new Date(nowMs).toISOString();
  session.last_activity_at = nowIso;

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      await client
        .from('admin_sessions')
        .update({ last_activity_at: nowIso })
        .eq('id', session.id)
        .eq('session_status', 'active');
    } catch {
      // Ignore transient DB update failure on heartbeat
    }
  }

  return session;
}

export async function endAdminSession(params: {
  token?: string;
  sessionId?: string;
  logoutType: AdminLogoutType;
}): Promise<AdminSession | null> {
  let session: AdminSession | null = null;
  if (params.token) {
    session = await resolveSessionByToken(params.token);
  } else if (params.sessionId) {
    session = globalAdminSessions.find((s) => s.id === params.sessionId) || null;
  }

  if (!session) return null;
  if (session.session_status !== 'active') return session; // Already closed — prevent duplicate alerts

  const endMs =
    params.logoutType === 'session_expiry'
      ? Math.min(Date.now(), new Date(session.expires_at).getTime())
      : Date.now();
  const logoutAt = new Date(endMs).toISOString();
  const loginMs = new Date(session.login_at).getTime();
  const durationSeconds = Math.max(0, Math.round((endMs - loginMs) / 1000));
  const nextStatus = params.logoutType === 'session_expiry' ? 'expired' : 'ended';

  session.logout_at = logoutAt;
  session.session_duration_seconds = durationSeconds;
  session.logout_type = params.logoutType;
  session.session_status = nextStatus;

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      await client
        .from('admin_sessions')
        .update({
          logout_at: logoutAt,
          session_duration_seconds: durationSeconds,
          logout_type: params.logoutType,
          session_status: nextStatus,
        })
        .eq('id', session.id)
        .eq('session_status', 'active');
    } catch (err) {
      console.warn('[Audit] Failed to close session in Supabase:', err);
    }
  }

  const isExpiry = params.logoutType === 'session_expiry';
  const sessionEndTypeLabel =
    params.logoutType === 'explicit_logout'
      ? 'Explicit logout'
      : params.logoutType === 'session_expiry'
      ? 'Session expiry (Estimated using last detected activity)'
      : 'Forced logout';

  await recordAdminAuditEvent({
    admin: {
      id: session.admin_id,
      email: session.admin_email,
      full_name: session.admin_name,
    },
    sessionId: session.id,
    activityType: isExpiry ? 'ADMIN_SESSION_EXPIRED' : 'ADMIN_LOGOUT',
    description: isExpiry
      ? `${session.admin_name}'s session expired (last activity recorded before expiry).`
      : `${session.admin_name} explicitly signed out of the admin dashboard.`,
    entityType: 'session',
    entityId: session.id,
    entityName: `${session.admin_name} Session`,
    oldValues: { status: 'active' },
    newValues: { status: nextStatus, logout_type: params.logoutType },
    metadata: {
      login_at: session.login_at,
      logout_at: logoutAt,
      last_activity_at: session.last_activity_at,
      session_duration_seconds: durationSeconds,
      session_end_type_label: sessionEndTypeLabel,
    },
    eventKey: `session-end:${session.id}`,
    status: 'success',
  });

  return session;
}

export async function sweepExpiredAdminSessions(): Promise<number> {
  const nowMs = Date.now();
  let swept = 0;

  // Sweep in-memory active sessions
  for (const s of [...globalAdminSessions]) {
    if (s.session_status === 'active' && new Date(s.expires_at).getTime() <= nowMs) {
      await endAdminSession({ sessionId: s.id, logoutType: 'session_expiry' });
      swept++;
    }
  }

  // Sweep Supabase active sessions
  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const { data } = await client
        .from('admin_sessions')
        .select('*')
        .eq('session_status', 'active')
        .lte('expires_at', new Date(nowMs).toISOString())
        .limit(50);

      if (data && data.length > 0) {
        for (const row of data) {
          const s = mapDbSessionToType(row);
          if (!globalAdminSessions.some((x) => x.id === s.id)) {
            globalAdminSessions.unshift(s);
          }
          await endAdminSession({ sessionId: s.id, logoutType: 'session_expiry' });
          swept++;
        }
      }
    } catch {
      // Ignore DB sweep errors
    }
  }

  return swept;
}

// ─────────────────────────────────────────────────────────────────────────────
// Query APIs for Owner-Only Dashboard
// ─────────────────────────────────────────────────────────────────────────────

export async function listAuditLogs(filters?: {
  adminId?: string;
  activityType?: string;
  notificationStatus?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  limit?: number;
}): Promise<AdminActivityLog[]> {
  let logs: AdminActivityLog[] = [];

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      let query = client
        .from('admin_activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(filters?.limit || 300);

      if (filters?.adminId && filters.adminId !== 'all') {
        query = query.eq('actor_admin_id', filters.adminId);
      }
      if (filters?.activityType && filters.activityType !== 'all') {
        query = query.eq('activity_type', filters.activityType);
      }
      if (filters?.notificationStatus && filters.notificationStatus !== 'all') {
        query = query.eq('notification_status', filters.notificationStatus);
      }
      if (filters?.fromDate) {
        query = query.gte('created_at', new Date(filters.fromDate).toISOString());
      }
      if (filters?.toDate) {
        const end = new Date(filters.toDate);
        end.setHours(23, 59, 59, 999);
        query = query.lte('created_at', end.toISOString());
      }

      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        logs = data.map(mapDbLogToType);
      }
    } catch (err) {
      console.warn('[Audit] Supabase listAuditLogs fallback:', err);
    }
  }

  if (logs.length === 0 && globalAuditLogs.length > 0) {
    logs = [...globalAuditLogs];
  }

  // Apply consistent client-safe filters for in-memory fallback + search query
  if (filters?.adminId && filters.adminId !== 'all') {
    logs = logs.filter((l) => l.admin_id === filters.adminId);
  }
  if (filters?.activityType && filters.activityType !== 'all') {
    logs = logs.filter((l) => l.action_type === filters.activityType);
  }
  if (filters?.notificationStatus && filters.notificationStatus !== 'all') {
    logs = logs.filter((l) => (l.notification_status || 'pending') === filters.notificationStatus);
  }
  if (filters?.fromDate) {
    const startMs = new Date(filters.fromDate).getTime();
    logs = logs.filter((l) => new Date(l.created_at).getTime() >= startMs);
  }
  if (filters?.toDate) {
    const end = new Date(filters.toDate);
    end.setHours(23, 59, 59, 999);
    logs = logs.filter((l) => new Date(l.created_at).getTime() <= end.getTime());
  }
  if (filters?.search) {
    const q = filters.search.trim().toLowerCase();
    logs = logs.filter((l) => {
      const hay = [
        l.admin_name,
        l.admin_email,
        l.action_type,
        l.activity_description,
        l.entity_id,
        l.entity_name,
        l.target_resource,
        JSON.stringify(l.metadata || {}),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  return logs.slice(0, filters?.limit || 300);
}

export async function listAdminSessions(limit = 100): Promise<AdminSession[]> {
  await sweepExpiredAdminSessions();

  if (isSupabaseConfigured()) {
    try {
      const client = getServiceSupabase();
      const { data, error } = await client
        .from('admin_sessions')
        .select('*')
        .order('login_at', { ascending: false })
        .limit(limit);
      if (!error && Array.isArray(data)) {
        return data.map(mapDbSessionToType);
      }
    } catch (err) {
      console.warn('[Audit] Supabase listAdminSessions fallback:', err);
    }
  }

  return [...globalAdminSessions]
    .sort((a, b) => new Date(b.login_at).getTime() - new Date(a.login_at).getTime())
    .slice(0, limit);
}

// ─────────────────────────────────────────────────────────────────────────────
// Field Diff Helper (Product Editing)
// ─────────────────────────────────────────────────────────────────────────────

function normalizeUniqueVariantValues(product: Partial<Product>, key: 'size' | 'color_name'): string {
  const vals = Array.from(
    new Set((product.variants || []).map((v) => v[key]?.trim()).filter(Boolean))
  ) as string[];
  return vals.join(', ');
}

function summarizeImages(product: Partial<Product>): string {
  const imgs = product.images || [];
  if (imgs.length === 0) return '0 images';
  return `${imgs.length} image(s) [Primary: ${imgs[0]?.image_url || 'N/A'}]`;
}

export function computeProductChanges(prev: Product, next: Product): FieldChangeDiff[] {
  const changes: FieldChangeDiff[] = [];

  const compare = (field: string, label: string, oldVal: unknown, newVal: unknown) => {
    const a = oldVal === null || oldVal === undefined ? '' : String(oldVal).trim();
    const b = newVal === null || newVal === undefined ? '' : String(newVal).trim();
    if (a !== b) {
      changes.push({
        field,
        label,
        previousValue: a || '—',
        updatedValue: b || '—',
      });
    }
  };

  compare('title', 'Product Title', prev.title, next.title);
  compare('sku', 'SKU Code', prev.sku, next.sku);
  compare('category', 'Category', prev.category, next.category);
  compare('subcategory', 'Subcategory', prev.subcategory, next.subcategory);
  compare('description', 'Description', prev.description, next.description);
  compare('fabric', 'Fabric', prev.fabric, next.fabric);
  compare('pattern', 'Pattern', prev.pattern, next.pattern);
  compare('neckline', 'Neckline', prev.neckline, next.neckline);
  compare('sleeve_type', 'Sleeve Type', prev.sleeve_type, next.sleeve_type);
  compare('sleeve_length', 'Sleeve Length', prev.sleeve_length, next.sleeve_length);
  compare('garment_length', 'Garment Length', prev.garment_length, next.garment_length);
  compare('fit_type', 'Fit Type', prev.fit_type, next.fit_type);
  compare('wholesale_price', 'Wholesale Price', prev.wholesale_price, next.wholesale_price);
  compare('price_currency', 'Price Currency', prev.price_currency, next.price_currency);
  compare('show_price', 'Show Price on Product', prev.show_price ? 'ON' : 'OFF', next.show_price ? 'ON' : 'OFF');
  compare('status', 'Availability / Status', prev.status, next.status);
  compare('is_featured', 'Featured Visibility', prev.is_featured ? 'Yes' : 'No', next.is_featured ? 'Yes' : 'No');
  compare('sizes', 'Available Sizes', normalizeUniqueVariantValues(prev, 'size'), normalizeUniqueVariantValues(next, 'size'));
  compare('colours', 'Available Colours', normalizeUniqueVariantValues(prev, 'color_name'), normalizeUniqueVariantValues(next, 'color_name'));
  compare('images', 'Product Images', summarizeImages(prev), summarizeImages(next));

  return changes;
}

// ─────────────────────────────────────────────────────────────────────────────
// Row Mappers
// ─────────────────────────────────────────────────────────────────────────────

function mapDbLogToType(row: any): AdminActivityLog {
  const type = row.activity_type || row.action || row.action_type || 'EVENT';
  return {
    id: row.id,
    admin_id: row.actor_admin_id || row.admin_id || 'system',
    admin_name: row.admin_name || row.details?.admin_name || 'Administrator',
    admin_email: row.admin_email || '',
    session_id: row.session_id || undefined,
    action_type: type,
    activity_description: row.activity_description || row.details?.description || '',
    entity_type: row.entity_type || 'system',
    entity_id: row.entity_id || '',
    entity_name: row.entity_name || undefined,
    target_resource: `${row.entity_type || 'system'}:${row.entity_name || row.entity_id || ''}`,
    old_values: row.old_values || row.details?.old_values || {},
    new_values: row.new_values || row.details?.new_values || {},
    metadata: row.metadata || row.details || {},
    details: row.details || {},
    event_key: row.event_key || undefined,
    status: row.status === 'failed' ? 'failed' : 'success',
    notification_status: row.notification_status || 'pending',
    notification_provider: row.notification_provider || undefined,
    notification_message_id: row.notification_message_id || undefined,
    notification_error: row.notification_error || undefined,
    notification_attempts: Number(row.notification_attempts || 0),
    notification_sent_at: row.notification_sent_at || undefined,
    created_at: row.created_at,
  };
}

function mapDbSessionToType(row: any): AdminSession {
  return {
    id: row.id,
    admin_id: row.admin_id,
    admin_name: row.admin_name,
    admin_email: row.admin_email,
    login_at: row.login_at,
    logout_at: row.logout_at || undefined,
    last_activity_at: row.last_activity_at,
    expires_at: row.expires_at,
    session_duration_seconds:
      row.session_duration_seconds !== null && row.session_duration_seconds !== undefined
        ? Number(row.session_duration_seconds)
        : undefined,
    logout_type: row.logout_type || undefined,
    session_status: row.session_status || 'active',
    device_information: row.device_information || undefined,
    browser_information: row.browser_information || undefined,
    ip_address: row.ip_address || undefined,
    created_at: row.created_at,
  };
}
