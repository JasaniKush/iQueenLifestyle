/**
 * Server-side transactional email delivery using Resend REST API.
 * Never imports into browser bundles. Never throws uncaught exceptions so audit
 * records remain preserved even when delivery fails.
 */

import { RenderedEmail } from './templates';

export interface EmailSendResult {
  ok: boolean;
  provider: 'resend' | 'none';
  messageId?: string;
  error?: string;
  attempts: number;
}

const DEFAULT_NOTIFICATION_EMAIL = 'trendle196@gmail.com';

export function getDefaultNotificationEmail(): string {
  return (
    process.env.ADMIN_ACTIVITY_NOTIFICATION_EMAIL?.trim() ||
    DEFAULT_NOTIFICATION_EMAIL
  );
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/**
 * Send an HTML + plain-text email server-side via Resend with retry + idempotency.
 */
export async function sendTransactionalEmail(params: {
  to?: string;
  email: RenderedEmail;
  idempotencyKey?: string;
  maxAttempts?: number;
}): Promise<EmailSendResult> {
  if (typeof window !== 'undefined') {
    throw new Error('SECURITY VIOLATION: sendTransactionalEmail must only execute on the server.');
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = (params.to || getDefaultNotificationEmail()).trim();
  const from =
    process.env.EMAIL_FROM?.trim() ||
    'iQueen Lifestyle <onboarding@resend.dev>';

  if (!apiKey) {
    return {
      ok: false,
      provider: 'none',
      attempts: 0,
      error: 'RESEND_API_KEY is not configured in server environment variables.',
    };
  }

  if (!recipient) {
    return {
      ok: false,
      provider: 'resend',
      attempts: 0,
      error: 'Recipient notification email address is empty.',
    };
  }

  const maxAttempts = params.maxAttempts ?? 3;
  let lastError = 'Unknown delivery failure';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      };
      if (params.idempotencyKey) {
        headers['Idempotency-Key'] = params.idempotencyKey.slice(0, 255);
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          from,
          to: [recipient],
          subject: params.email.subject,
          html: params.email.html,
          text: params.email.text,
        }),
      });

      const data = await res.json().catch(() => ({} as Record<string, any>));

      if (res.ok && data?.id) {
        return {
          ok: true,
          provider: 'resend',
          messageId: String(data.id),
          attempts: attempt,
        };
      }

      lastError =
        data?.message ||
        data?.error?.message ||
        `Resend API responded with HTTP ${res.status}`;

      // Do not retry 4xx validation/auth errors (except 429 rate limit)
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        return {
          ok: false,
          provider: 'resend',
          attempts: attempt,
          error: lastError,
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }

    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }

  return {
    ok: false,
    provider: 'resend',
    attempts: maxAttempts,
    error: lastError,
  };
}
