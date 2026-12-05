'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AdminNav } from '@/components/layout/AdminNav';
import { useAuth } from '@/lib/auth-context';
import {
  AdminActivityLog,
  AdminNotificationSettings,
  AdminSession,
  FieldChangeDiff,
} from '@/types/database';
import {
  Activity,
  ShieldAlert,
  Mail,
  CheckCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
  Search,
  Lock,
  UserCheck,
  ShoppingBag,
  Layers,
  Users,
  FileText,
  ChevronDown,
  ChevronUp,
  Send,
  Settings,
} from 'lucide-react';

interface OverviewStats {
  totalActivities: number;
  adminLogins: number;
  activeSessions: number;
  productAdditions: number;
  productEdits: number;
  productDeletions: number;
  catalogueUpdates: number;
  buyerActivities: number;
  orderActivities: number;
  failedNotifications: number;
}

function formatIST(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
      .format(d)
      .toUpperCase() + ' IST'
  );
}

function formatDuration(seconds?: number): string {
  if (seconds === undefined || seconds === null || seconds < 0) return 'Active';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

export default function AdminActivityLogsPage() {
  const { isOwnerAdmin, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<'history' | 'sessions' | 'settings'>('history');
  const [logs, setLogs] = useState<AdminActivityLog[]>([]);
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [overview, setOverview] = useState<OverviewStats>({
    totalActivities: 0,
    adminLogins: 0,
    activeSessions: 0,
    productAdditions: 0,
    productEdits: 0,
    productDeletions: 0,
    catalogueUpdates: 0,
    buyerActivities: 0,
    orderActivities: 0,
    failedNotifications: 0,
  });
  const [admins, setAdmins] = useState<{ id: string; name: string; email: string }[]>([]);
  const [notifSettings, setNotifSettings] = useState<AdminNotificationSettings | null>(null);
  const [emailConfigured, setEmailConfigured] = useState<boolean>(false);

  // Filters
  const [adminFilter, setAdminFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [notifFilter, setNotifFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const fetchAuditData = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (adminFilter !== 'all') params.set('adminId', adminFilter);
      if (typeFilter !== 'all') params.set('activityType', typeFilter);
      if (notifFilter !== 'all') params.set('notificationStatus', notifFilter);
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await fetch(`/api/admin/activity-logs?${params.toString()}`);
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setForbidden(false);
        setLogs(data.logs || []);
        setSessions(data.sessions || []);
        if (data.overview) setOverview(data.overview);
        if (data.admins) setAdmins(data.admins);
        if (data.notificationSettings) setNotifSettings(data.notificationSettings);
        setEmailConfigured(Boolean(data.emailConfigured));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [adminFilter, typeFilter, notifFilter, fromDate, toDate, searchQuery]);

  useEffect(() => {
    if (!authLoading && isOwnerAdmin) {
      fetchAuditData();
    } else if (!authLoading && !isOwnerAdmin) {
      setForbidden(true);
      setLoading(false);
    }
  }, [authLoading, isOwnerAdmin, fetchAuditData]);

  const handleRetryEmail = async (logId: string) => {
    try {
      setRetryingId(logId);
      setToast(null);
      const res = await fetch('/api/admin/activity-logs/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setToast({ type: 'success', msg: 'Notification email delivered successfully.' });
      } else {
        setToast({ type: 'error', msg: data.error || 'Email delivery failed.' });
      }
      await fetchAuditData();
    } catch (err: any) {
      setToast({ type: 'error', msg: err.message });
    } finally {
      setRetryingId(null);
    }
  };

  const handleSaveNotifSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifSettings) return;
    try {
      setSavingSettings(true);
      const res = await fetch('/api/admin/activity-logs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notifSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotifSettings(data.notificationSettings);
        setToast({ type: 'success', msg: 'Notification settings saved successfully.' });
        await fetchAuditData();
      } else {
        setToast({ type: 'error', msg: data.error || 'Failed to update settings.' });
      }
    } catch (err: any) {
      setToast({ type: 'error', msg: err.message });
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authLoading && forbidden) {
    return (
      <div className="space-y-6 pb-20">
        <AdminNav />
        <div className="max-w-xl mx-auto px-4 pt-16">
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-charcoal-900">
              Owner-Level Access Required
            </h1>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Activity Logs and Admin Session Audits are strictly restricted to the authorized website owner. Ordinary administrators cannot view, edit, or delete audit history.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest3 text-gold-700">
              Owner Security &amp; Compliance
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal-900 flex items-center gap-2">
              <Activity className="w-7 h-7 text-gold-600" />
              <span>Activity Logs</span>
            </h1>
            <p className="text-xs text-charcoal-600 mt-1">
              Immutable server-side audit trail, admin session history, and instant email delivery tracking (Asia/Kolkata IST).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-semibold px-3 py-1.5 rounded-full border flex items-center gap-1.5 ${
                emailConfigured
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>
                {emailConfigured
                  ? `Email Active → ${notifSettings?.notification_email || 'trendle196@gmail.com'}`
                  : 'Email Provider Key Missing (RESEND_API_KEY)'}
              </span>
            </span>

            <button
              type="button"
              onClick={fetchAuditData}
              className="px-3 py-1.5 bg-charcoal-900 hover:bg-gold-600 text-white text-xs font-semibold rounded transition flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Provider warning when RESEND_API_KEY is missing */}
        {!loading && !emailConfigured && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Transactional Email Key Not Configured:</strong> Audit logs and admin sessions are being recorded in full, but emails cannot be sent until{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">RESEND_API_KEY</code> is added to your server environment variables. Failed deliveries can be retried safely below once configured.
            </div>
          </div>
        )}

        {toast && (
          <div
            className={`p-3 rounded-lg border text-xs font-semibold flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-red-50 border-red-300 text-red-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Activity Overview Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Total Activities', val: overview.totalActivities, color: 'text-charcoal-900' },
            { label: 'Admin Logins', val: overview.adminLogins, color: 'text-charcoal-900' },
            { label: 'Active Sessions', val: overview.activeSessions, color: 'text-emerald-700' },
            { label: 'Products Added', val: overview.productAdditions, color: 'text-gold-700' },
            { label: 'Product Edits', val: overview.productEdits, color: 'text-blue-700' },
            { label: 'Deletions', val: overview.productDeletions, color: 'text-red-600' },
            { label: 'Catalogues', val: overview.catalogueUpdates, color: 'text-purple-700' },
            { label: 'Buyers & Orders', val: overview.buyerActivities + overview.orderActivities, color: 'text-emerald-700' },
          ].map((card) => (
            <div key={card.label} className="p-3.5 rounded-lg bg-white border border-charcoal-200 shadow-xs">
              <div className="text-[10px] font-bold uppercase text-charcoal-400 truncate">
                {card.label}
              </div>
              <div className={`font-serif text-2xl font-bold mt-1 ${card.color}`}>
                {card.val}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-charcoal-200 pb-2 overflow-x-auto">
          {[
            { id: 'history', label: `Activity History (${logs.length})`, icon: Activity },
            { id: 'sessions', label: `Admin Sessions (${sessions.length})`, icon: Clock },
            { id: 'settings', label: 'Notification Settings', icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-charcoal-900 text-white'
                    : 'bg-white text-charcoal-700 border border-charcoal-200 hover:bg-champagne-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: ACTIVITY HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-charcoal-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                  Administrator
                </label>
                <select
                  value={adminFilter}
                  onChange={(e) => setAdminFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-charcoal-300 rounded bg-white"
                >
                  <option value="all">All Administrators</option>
                  {admins.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                  Activity Type
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-charcoal-300 rounded bg-white"
                >
                  <option value="all">All Activity Types</option>
                  <option value="ADMIN_LOGIN">Admin Login</option>
                  <option value="ADMIN_LOGOUT">Explicit Logout</option>
                  <option value="ADMIN_SESSION_EXPIRED">Session Expired</option>
                  <option value="PRODUCT_CREATED">Product Added (Single)</option>
                  <option value="PRODUCT_BULK_CREATED">Product Added (Bulk)</option>
                  <option value="CATALOGUE_PRODUCTS_CREATED">Product Added (Catalogue)</option>
                  <option value="PRODUCT_UPDATED">Product Edited</option>
                  <option value="PRODUCT_BULK_UPDATED">Product Bulk Status Update</option>
                  <option value="PRODUCT_DELETED">Product Deleted</option>
                  <option value="PRODUCT_BULK_DELETED">Product Bulk Deleted</option>
                  <option value="CATALOGUE_UPLOADED">Catalogue Uploaded</option>
                  <option value="CATALOGUE_REPLACED">Catalogue Replaced</option>
                  <option value="BUYER_APPROVED">Buyer Approved</option>
                  <option value="BUYER_REJECTED">Buyer Rejected</option>
                  <option value="BUYER_SUSPENDED">Buyer Suspended</option>
                  <option value="ORDER_STATUS_CHANGED">Order Status Changed</option>
                  <option value="ADMIN_PASSWORD_CHANGED">Admin Password Changed</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                  Email Delivery Status
                </label>
                <select
                  value={notifFilter}
                  onChange={(e) => setNotifFilter(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-charcoal-300 rounded bg-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="sent">Sent</option>
                  <option value="failed">Failed</option>
                  <option value="pending">Pending</option>
                  <option value="skipped">Skipped</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                    From
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-2 py-1.5 border border-charcoal-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                    To
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full px-2 py-1.5 border border-charcoal-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                  Search Entity / ID
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Product, buyer, SKU, RFQ..."
                    className="w-full pl-8 pr-2.5 py-1.5 border border-charcoal-300 rounded"
                  />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
              {loading ? (
                <div className="py-16 text-center text-xs text-charcoal-500">
                  Loading audit logs...
                </div>
              ) : logs.length === 0 ? (
                <div className="py-16 text-center text-xs text-charcoal-500">
                  No recorded admin activity matches the selected filters yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs divide-y divide-charcoal-200">
                    <thead className="bg-charcoal-50 text-charcoal-600 font-semibold uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Date &amp; Time (IST)</th>
                        <th className="px-4 py-3">Admin</th>
                        <th className="px-4 py-3">Activity &amp; Description</th>
                        <th className="px-4 py-3">Related Entity</th>
                        <th className="px-4 py-3">Email Notification</th>
                        <th className="px-4 py-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-charcoal-100">
                      {logs.map((log) => {
                        const isExpanded = expandedLogId === log.id;
                        const changes = Array.isArray(log.metadata?.changes)
                          ? (log.metadata.changes as FieldChangeDiff[])
                          : [];

                        return (
                          <React.Fragment key={log.id}>
                            <tr className="hover:bg-champagne-50/20">
                              <td className="px-4 py-3 font-mono text-[11px] text-charcoal-600 whitespace-nowrap">
                                {formatIST(log.created_at)}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-bold text-charcoal-900">
                                  {log.admin_name || 'Administrator'}
                                </div>
                                <div className="text-[10px] text-charcoal-500 font-mono">
                                  {log.admin_email}
                                </div>
                              </td>
                              <td className="px-4 py-3 max-w-md">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                      log.status === 'failed'
                                        ? 'bg-red-100 text-red-800'
                                        : log.action_type.includes('DELETE')
                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                        : log.action_type.includes('LOGIN') || log.action_type.includes('LOGOUT')
                                        ? 'bg-charcoal-900 text-gold-300'
                                        : 'bg-gold-50 text-gold-900 border border-gold-200'
                                    }`}
                                  >
                                    {log.action_type.replace(/_/g, ' ')}
                                  </span>
                                </div>
                                <div className="text-charcoal-700">
                                  {log.activity_description || log.target_resource}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-semibold text-charcoal-900">
                                  {log.entity_name || '—'}
                                </div>
                                <div className="text-[10px] text-charcoal-500 font-mono truncate max-w-[160px]">
                                  {log.entity_type}: {log.entity_id}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                      log.notification_status === 'sent'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : log.notification_status === 'failed'
                                        ? 'bg-red-100 text-red-800'
                                        : log.notification_status === 'skipped'
                                        ? 'bg-charcoal-100 text-charcoal-600'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {log.notification_status || 'pending'}
                                  </span>
                                  {log.notification_status === 'failed' && (
                                    <button
                                      type="button"
                                      disabled={retryingId === log.id}
                                      onClick={() => handleRetryEmail(log.id)}
                                      className="px-2 py-0.5 text-[10px] font-bold bg-charcoal-900 hover:bg-gold-600 text-white rounded flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                      title="Retry email delivery without repeating action"
                                    >
                                      <Send className="w-2.5 h-2.5" />
                                      <span>{retryingId === log.id ? 'Sending...' : 'Retry'}</span>
                                    </button>
                                  )}
                                </div>
                                {log.notification_error && (
                                  <div className="text-[10px] text-red-600 mt-0.5 max-w-[200px] truncate" title={log.notification_error}>
                                    {log.notification_error}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                  className="px-2 py-1 text-[11px] font-semibold text-gold-700 hover:bg-gold-50 rounded inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Hide' : 'Inspect'}</span>
                                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                </button>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-charcoal-50/50">
                                <td colSpan={6} className="px-6 py-4 space-y-3 text-xs">
                                  {changes.length > 0 && (
                                    <div>
                                      <div className="text-[10px] font-bold uppercase text-charcoal-500 mb-1.5">
                                        Field Changes
                                      </div>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {changes.map((c, idx) => (
                                          <div key={idx} className="p-2.5 bg-white border border-charcoal-200 rounded">
                                            <div className="font-bold text-charcoal-900">{c.label}</div>
                                            <div className="text-[11px] text-charcoal-500">
                                              From: <span className="line-through">{c.previousValue}</span>
                                            </div>
                                            <div className="text-[11px] text-emerald-800 font-semibold">
                                              To: {c.updatedValue}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="p-2.5 bg-white border border-charcoal-200 rounded">
                                      <div className="text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                                        Audit Metadata
                                      </div>
                                      <pre className="text-[11px] font-mono text-charcoal-700 whitespace-pre-wrap break-all">
                                        {JSON.stringify(
                                          {
                                            event_id: log.id,
                                            session_id: log.session_id || null,
                                            notification_attempts: log.notification_attempts || 0,
                                            notification_message_id: log.notification_message_id || null,
                                            old_values: log.old_values,
                                            new_values: log.new_values,
                                          },
                                          null,
                                          2
                                        )}
                                      </pre>
                                    </div>
                                    {Array.isArray(log.metadata?.products) && (
                                      <div className="p-2.5 bg-white border border-charcoal-200 rounded">
                                        <div className="text-[10px] font-bold uppercase text-charcoal-500 mb-1">
                                          Affected Products ({log.metadata.products.length})
                                        </div>
                                        <ul className="space-y-1 max-h-40 overflow-y-auto text-[11px]">
                                          {log.metadata.products.map((p: any, i: number) => (
                                            <li key={i} className="flex justify-between gap-2 border-b border-charcoal-100 pb-0.5">
                                              <span className="font-semibold text-charcoal-800">{p.name}</span>
                                              <span className="font-mono text-charcoal-500">{p.id}</span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ADMIN SESSIONS */}
        {activeTab === 'sessions' && (
          <div className="bg-white rounded-xl border border-charcoal-200 overflow-hidden shadow-xs">
            {sessions.length === 0 ? (
              <div className="py-16 text-center text-xs text-charcoal-500">
                No admin sessions recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-charcoal-200">
                  <thead className="bg-charcoal-50 text-charcoal-600 font-semibold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Administrator</th>
                      <th className="px-4 py-3">Login Time (IST)</th>
                      <th className="px-4 py-3">Last Activity (IST)</th>
                      <th className="px-4 py-3">Logout / End Time (IST)</th>
                      <th className="px-4 py-3">Duration</th>
                      <th className="px-4 py-3">Status &amp; End Type</th>
                      <th className="px-4 py-3">Device &amp; Browser</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-100">
                    {sessions.map((s) => (
                      <tr key={s.id} className="hover:bg-champagne-50/20">
                        <td className="px-4 py-3">
                          <div className="font-bold text-charcoal-900">{s.admin_name}</div>
                          <div className="text-[10px] text-charcoal-500 font-mono">{s.admin_email}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">{formatIST(s.login_at)}</td>
                        <td className="px-4 py-3 font-mono text-[11px]">{formatIST(s.last_activity_at)}</td>
                        <td className="px-4 py-3 font-mono text-[11px]">{formatIST(s.logout_at)}</td>
                        <td className="px-4 py-3 font-mono font-semibold">
                          {formatDuration(s.session_duration_seconds)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              s.session_status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : s.session_status === 'expired'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-charcoal-100 text-charcoal-700'
                            }`}
                          >
                            {s.logout_type
                              ? s.logout_type.replace(/_/g, ' ')
                              : s.session_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-charcoal-700">
                          {s.browser_information} on {s.device_information}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: NOTIFICATION SETTINGS */}
        {activeTab === 'settings' && notifSettings && (
          <form
            onSubmit={handleSaveNotifSettings}
            className="bg-white p-6 rounded-xl border border-charcoal-200 shadow-xs space-y-5 max-w-2xl text-xs"
          >
            <div>
              <h2 className="font-serif text-xl font-bold text-charcoal-900">
                Instant Email Alert Configuration
              </h2>
              <p className="text-charcoal-500 mt-0.5">
                Controlled strictly by the website owner. Notifications trigger immediately after successful admin operations.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-charcoal-800 mb-1">
                Owner Notification Email *
              </label>
              <input
                type="email"
                required
                value={notifSettings.notification_email}
                onChange={(e) =>
                  setNotifSettings({ ...notifSettings, notification_email: e.target.value })
                }
                className="w-full px-3 py-2 border border-charcoal-300 rounded focus:border-gold-500 font-mono"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="font-semibold text-charcoal-800">Monitored Event Categories</div>
              {[
                { key: 'notify_on_login', label: 'Admin Login Alerts' },
                { key: 'notify_on_logout', label: 'Admin Logout & Session Expiry Alerts' },
                { key: 'notify_on_product_changes', label: 'Product Added, Edited, Deleted & Bulk Operations' },
                { key: 'notify_on_catalogue_changes', label: 'Catalogue Uploads, Replacements & Collections' },
                { key: 'notify_on_buyer_changes', label: 'Buyer Approvals, Rejections & Suspensions' },
                { key: 'notify_on_order_changes', label: 'Wholesale Order / RFQ Status Updates' },
                { key: 'notify_on_security_changes', label: 'Security, Password & Settings Changes' },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((notifSettings as any)[item.key])}
                    onChange={(e) =>
                      setNotifSettings({
                        ...notifSettings,
                        [item.key]: e.target.checked,
                      })
                    }
                    className="rounded border-charcoal-300 text-gold-600 focus:ring-gold-500"
                  />
                  <span className="text-charcoal-800">{item.label}</span>
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2.5 bg-charcoal-900 hover:bg-gold-600 text-white font-bold uppercase tracking-wider rounded transition cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? 'Saving...' : 'Save Notification Settings'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
