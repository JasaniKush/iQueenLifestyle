/**
 * Branded HTML + plain-text email templates for iQueen Lifestyle Admin Monitoring.
 * Palette:
 *   - Primary bg:   #FFFFFF
 *   - Dark ink:     #171717
 *   - Metallic gold:#C5A059
 *   - Secondary:    #666666
 *   - Light bg:     #F7F7F7
 *   - Border:       #EAEAEA
 * Timezone: Asia/Kolkata (IST)
 */

import { FieldChangeDiff } from '@/types/database';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(input: unknown): string {
  const str = input === null || input === undefined ? '' : String(input);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatIstDateParts(isoOrDate?: string | Date): {
  date: string;
  time: string;
  full: string;
} {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  const safeDate = Number.isNaN(d.getTime()) ? new Date() : d;

  const date = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(safeDate);

  const time =
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
      .format(safeDate)
      .toUpperCase() + ' IST';

  return {
    date,
    time,
    full: `${date}, ${time}`,
  };
}

export function formatDuration(seconds?: number | null): string {
  if (seconds === undefined || seconds === null || seconds < 0) return '0 seconds';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const parts: string[] = [];
  if (hrs > 0) parts.push(`${hrs} hr${hrs === 1 ? '' : 's'}`);
  if (mins > 0) parts.push(`${mins} min${mins === 1 ? '' : 's'}`);
  if (secs > 0 || parts.length === 0) parts.push(`${secs} sec${secs === 1 ? '' : 's'}`);
  return parts.join(' ');
}

function getLogoUrl(): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://iqueenlifestyle.com').replace(/\/$/, '');
  return `${base}/iqueen-header-logo-light-removebg-preview.png`;
}

function renderDetailRows(rows: { label: string; value: string }[]): string {
  return rows
    .map(
      (r, idx) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:${idx === rows.length - 1 ? 'none' : '1px solid #EAEAEA'};color:#666666;font-size:13px;font-weight:600;width:38%;vertical-align:top;">
          ${escapeHtml(r.label)}
        </td>
        <td style="padding:10px 14px;border-bottom:${idx === rows.length - 1 ? 'none' : '1px solid #EAEAEA'};color:#171717;font-size:13px;font-weight:500;vertical-align:top;word-break:break-word;">
          ${escapeHtml(r.value)}
        </td>
      </tr>`
    )
    .join('');
}

function wrapLayout(params: {
  eyebrow: string;
  heading: string;
  intro: string;
  bodyHtml: string;
  notice?: string;
  footerLabel: string;
}): string {
  const logoUrl = getLogoUrl();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>iQueen Lifestyle</title>
</head>
<body style="margin:0;padding:0;background-color:#F7F7F7;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#171717;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background-color:#FFFFFF;border:1px solid #EAEAEA;border-radius:10px;overflow:hidden;">
          <!-- Gold top bar -->
          <tr>
            <td style="height:4px;background-color:#C5A059;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Header -->
          <tr>
            <td style="padding:24px 28px 18px 28px;border-bottom:1px solid #EAEAEA;background-color:#FFFFFF;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <img src="${escapeHtml(logoUrl)}" alt="iQueen Lifestyle" height="34" style="display:block;height:34px;width:auto;max-width:180px;border:0;" />
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;padding:4px 10px;border:1px solid #C5A059;border-radius:4px;color:#171717;font-size:10px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;background-color:#FFFFFF;">
                      ${escapeHtml(params.eyebrow)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:26px 28px 22px 28px;">
              <h1 style="margin:0 0 8px 0;font-size:20px;line-height:1.3;font-weight:700;color:#171717;letter-spacing:0.3px;">
                ${escapeHtml(params.heading)}
              </h1>
              <p style="margin:0 0 20px 0;font-size:14px;line-height:1.55;color:#666666;">
                ${escapeHtml(params.intro)}
              </p>
              ${params.bodyHtml}
              ${
                params.notice
                  ? `<div style="margin-top:20px;padding:12px 14px;background-color:#F7F7F7;border-left:3px solid #C5A059;border-radius:4px;font-size:12.5px;line-height:1.5;color:#171717;">
                      ${escapeHtml(params.notice)}
                    </div>`
                  : ''
              }
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:16px 28px;background-color:#F7F7F7;border-top:1px solid #EAEAEA;text-align:center;">
              <p style="margin:0;font-size:11.5px;color:#666666;letter-spacing:0.4px;">
                ${escapeHtml(params.footerLabel)} &bull; Timezone: Asia/Kolkata (IST)
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Template 1 — Admin Login Alert
// ─────────────────────────────────────────────────────────────────────────────
export function buildAdminLoginEmail(input: {
  adminName: string;
  adminEmail: string;
  loginAt: string;
  device: string;
  browser: string;
  sessionId: string;
}): RenderedEmail {
  const { date, time } = formatIstDateParts(input.loginAt);
  const rows = [
    { label: 'Admin Name', value: input.adminName },
    { label: 'Admin Email', value: input.adminEmail },
    { label: 'Login Date', value: date },
    { label: 'Login Time', value: time },
    { label: 'Device', value: input.device || 'Unknown Device' },
    { label: 'Browser', value: input.browser || 'Unknown Browser' },
    { label: 'Session Reference', value: input.sessionId },
  ];

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Admin Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      ${renderDetailRows(rows)}
    </table>
  `;

  return {
    subject: 'iQueen Lifestyle | Admin Login Alert',
    html: wrapLayout({
      eyebrow: 'Security Alert',
      heading: 'ADMIN LOGIN ALERT',
      intro: 'An administrator has successfully logged in to the iQueen Lifestyle admin dashboard.',
      bodyHtml,
      notice: 'Security Notice: A new administrator login has been recorded.',
      footerLabel: 'iQueen Lifestyle | Automated Security Notification',
    }),
    text: [
      'iQueen Lifestyle — ADMIN LOGIN ALERT',
      '',
      'An administrator has successfully logged in to the iQueen Lifestyle admin dashboard.',
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      '',
      'Security Notice: A new administrator login has been recorded.',
      'iQueen Lifestyle | Automated Security Notification',
    ].join('\n'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Template 2 — Admin Logout / Session Ended Alert
// ─────────────────────────────────────────────────────────────────────────────
export function buildAdminLogoutEmail(input: {
  adminName: string;
  adminEmail: string;
  loginAt: string;
  logoutAt: string;
  lastActivityAt?: string;
  durationSeconds: number;
  sessionEndTypeLabel: string;
  sessionId: string;
}): RenderedEmail {
  const loginParts = formatIstDateParts(input.loginAt);
  const endParts = formatIstDateParts(input.logoutAt);
  const durationLabel = formatDuration(input.durationSeconds);

  const rows = [
    { label: 'Admin Name', value: input.adminName },
    { label: 'Admin Email', value: input.adminEmail },
    { label: 'Login Time', value: loginParts.full },
    { label: 'Logout / End Time', value: endParts.full },
    ...(input.lastActivityAt
      ? [{ label: 'Last Detected Activity', value: formatIstDateParts(input.lastActivityAt).full }]
      : []),
    { label: 'Session Duration', value: durationLabel },
    { label: 'Session End Type', value: input.sessionEndTypeLabel },
    { label: 'Session Reference', value: input.sessionId },
  ];

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Session Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      ${renderDetailRows(rows)}
    </table>
  `;

  return {
    subject: 'iQueen Lifestyle | Admin Logout Alert',
    html: wrapLayout({
      eyebrow: 'Session Ended',
      heading: 'ADMIN SESSION ENDED',
      intro: 'An administrator session has ended.',
      bodyHtml,
      footerLabel: 'iQueen Lifestyle | Automated Activity Notification',
    }),
    text: [
      'iQueen Lifestyle — ADMIN SESSION ENDED',
      '',
      'An administrator session has ended.',
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      '',
      'iQueen Lifestyle | Automated Activity Notification',
    ].join('\n'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Template 3 — Products Added
// ─────────────────────────────────────────────────────────────────────────────
export function buildProductsAddedEmail(input: {
  adminName: string;
  creationMethod: 'Manual' | 'Bulk' | 'Catalogue';
  createdAt: string;
  products: { id: string; name: string; sku?: string }[];
}): RenderedEmail {
  const { date, time } = formatIstDateParts(input.createdAt);
  const count = input.products.length;
  const rows = [
    { label: 'Added By', value: input.adminName },
    { label: 'Number of Products', value: String(count) },
    { label: 'Creation Method', value: input.creationMethod },
    { label: 'Date', value: date },
    { label: 'Time', value: time },
  ];

  const productRowsHtml = input.products
    .map(
      (p, idx) => `
      <tr style="background-color:${idx % 2 === 0 ? '#FFFFFF' : '#F7F7F7'};">
        <td style="padding:9px 12px;border-top:1px solid #EAEAEA;font-size:13px;color:#171717;font-weight:600;">
          ${escapeHtml(p.name)}${p.sku ? ` <span style="color:#666666;font-weight:400;font-size:11.5px;">(${escapeHtml(p.sku)})</span>` : ''}
        </td>
        <td style="padding:9px 12px;border-top:1px solid #EAEAEA;font-size:12px;color:#666666;font-family:monospace;word-break:break-all;">
          ${escapeHtml(p.id)}
        </td>
      </tr>`
    )
    .join('');

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Activity Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;margin-bottom:20px;">
      ${renderDetailRows(rows)}
    </table>
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Product Details (${count})
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      <thead>
        <tr style="background-color:#171717;">
          <th align="left" style="padding:10px 12px;font-size:11.5px;font-weight:700;color:#FFFFFF;text-transform:uppercase;letter-spacing:0.8px;">Product Name</th>
          <th align="left" style="padding:10px 12px;font-size:11.5px;font-weight:700;color:#C5A059;text-transform:uppercase;letter-spacing:0.8px;">Product ID</th>
        </tr>
      </thead>
      <tbody>
        ${productRowsHtml}
      </tbody>
    </table>
  `;

  return {
    subject: `iQueen Lifestyle | ${count} New Product(s) Added`,
    html: wrapLayout({
      eyebrow: 'Products Added',
      heading: 'NEW PRODUCTS ADDED',
      intro: 'New product entries have been successfully created.',
      bodyHtml,
      footerLabel: 'iQueen Lifestyle | Product Management Notification',
    }),
    text: [
      'iQueen Lifestyle — NEW PRODUCTS ADDED',
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      '',
      'Products:',
      ...input.products.map((p) => `- ${p.name}${p.sku ? ` (${p.sku})` : ''} [ID: ${p.id}]`),
      '',
      'iQueen Lifestyle | Product Management Notification',
    ].join('\n'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Template 4 — Product Edited
// ─────────────────────────────────────────────────────────────────────────────
export function buildProductEditedEmail(input: {
  adminName: string;
  productName: string;
  productId: string;
  updatedAt: string;
  changes: FieldChangeDiff[];
}): RenderedEmail {
  const { date, time } = formatIstDateParts(input.updatedAt);
  const rows = [
    { label: 'Updated By', value: input.adminName },
    { label: 'Product Name', value: input.productName },
    { label: 'Product ID', value: input.productId },
    { label: 'Date', value: date },
    { label: 'Time', value: time },
  ];

  const changeRowsHtml = input.changes
    .map(
      (c, idx) => `
      <tr style="background-color:${idx % 2 === 0 ? '#FFFFFF' : '#F7F7F7'};">
        <td style="padding:9px 12px;border-top:1px solid #EAEAEA;font-size:12.5px;font-weight:700;color:#171717;vertical-align:top;">
          ${escapeHtml(c.label)}
        </td>
        <td style="padding:9px 12px;border-top:1px solid #EAEAEA;font-size:12.5px;color:#666666;vertical-align:top;word-break:break-word;">
          ${escapeHtml(c.previousValue || '—')}
        </td>
        <td style="padding:9px 12px;border-top:1px solid #EAEAEA;font-size:12.5px;color:#171717;font-weight:600;vertical-align:top;word-break:break-word;">
          ${escapeHtml(c.updatedValue || '—')}
        </td>
      </tr>`
    )
    .join('');

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Activity Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;margin-bottom:20px;">
      ${renderDetailRows(rows)}
    </table>
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Changes Made (${input.changes.length})
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      <thead>
        <tr style="background-color:#171717;">
          <th align="left" style="padding:10px 12px;font-size:11px;font-weight:700;color:#FFFFFF;text-transform:uppercase;">Field</th>
          <th align="left" style="padding:10px 12px;font-size:11px;font-weight:700;color:#EAEAEA;text-transform:uppercase;">Previous Value</th>
          <th align="left" style="padding:10px 12px;font-size:11px;font-weight:700;color:#C5A059;text-transform:uppercase;">Updated Value</th>
        </tr>
      </thead>
      <tbody>
        ${changeRowsHtml}
      </tbody>
    </table>
  `;

  return {
    subject: `iQueen Lifestyle | Product Updated — ${input.productName}`,
    html: wrapLayout({
      eyebrow: 'Product Updated',
      heading: 'PRODUCT INFORMATION UPDATED',
      intro: 'An existing product has been modified.',
      bodyHtml,
      footerLabel: 'iQueen Lifestyle | Product Management Notification',
    }),
    text: [
      'iQueen Lifestyle — PRODUCT INFORMATION UPDATED',
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      '',
      'Changes Made:',
      ...input.changes.map((c) => `- ${c.label}: "${c.previousValue || '—'}" -> "${c.updatedValue || '—'}"`),
      '',
      'iQueen Lifestyle | Product Management Notification',
    ].join('\n'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Template 5 — Product Deleted (Single or Bulk)
// ─────────────────────────────────────────────────────────────────────────────
export function buildProductDeletedEmail(input: {
  adminName: string;
  deletedAt: string;
  products: { id: string; name: string; sku?: string }[];
}): RenderedEmail {
  const { date, time } = formatIstDateParts(input.deletedAt);
  const isBulk = input.products.length > 1;
  const primaryName = isBulk
    ? `${input.products.length} Products (Bulk Deletion)`
    : input.products[0]?.name || 'Unnamed Product';
  const primaryId = isBulk
    ? `${input.products.length} IDs`
    : input.products[0]?.id || 'N/A';

  const rows = [
    { label: 'Deleted By', value: input.adminName },
    { label: isBulk ? 'Products Affected' : 'Product Name', value: primaryName },
    { label: isBulk ? 'Total Deleted' : 'Product ID', value: isBulk ? String(input.products.length) : primaryId },
    { label: 'Date', value: date },
    { label: 'Time', value: time },
    { label: 'Status', value: 'Successfully Deleted' },
  ];

  const listHtml = isBulk
    ? `
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-top:20px;margin-bottom:8px;">
        Deleted Products (${input.products.length})
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background-color:#171717;">
            <th align="left" style="padding:9px 12px;font-size:11px;font-weight:700;color:#FFFFFF;text-transform:uppercase;">Product Name</th>
            <th align="left" style="padding:9px 12px;font-size:11px;font-weight:700;color:#C5A059;text-transform:uppercase;">Product ID</th>
          </tr>
        </thead>
        <tbody>
          ${input.products
            .map(
              (p, idx) => `
              <tr style="background-color:${idx % 2 === 0 ? '#FFFFFF' : '#F7F7F7'};">
                <td style="padding:8px 12px;border-top:1px solid #EAEAEA;font-size:12.5px;color:#171717;font-weight:600;">
                  ${escapeHtml(p.name)}${p.sku ? ` (${escapeHtml(p.sku)})` : ''}
                </td>
                <td style="padding:8px 12px;border-top:1px solid #EAEAEA;font-size:11.5px;color:#666666;font-family:monospace;word-break:break-all;">
                  ${escapeHtml(p.id)}
                </td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>`
    : '';

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Activity Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      ${renderDetailRows(rows)}
    </table>
    ${listHtml}
  `;

  return {
    subject: isBulk
      ? `iQueen Lifestyle | ${input.products.length} Products Deleted`
      : `iQueen Lifestyle | Product Deleted — ${primaryName}`,
    html: wrapLayout({
      eyebrow: 'Product Deleted',
      heading: 'PRODUCT DELETED',
      intro: isBulk
        ? `${input.products.length} products have been permanently deleted from the catalogue.`
        : 'A product has been deleted from the catalogue.',
      bodyHtml,
      notice: 'Historical audit information remains preserved.',
      footerLabel: 'iQueen Lifestyle | Product Management Notification',
    }),
    text: [
      'iQueen Lifestyle — PRODUCT DELETED',
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      ...(isBulk ? ['', 'Deleted Products:', ...input.products.map((p) => `- ${p.name} [ID: ${p.id}]`)] : []),
      '',
      'Historical audit information remains preserved.',
      'iQueen Lifestyle | Product Management Notification',
    ].join('\n'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Template 6 — Catalogue Uploaded or Replaced
// ─────────────────────────────────────────────────────────────────────────────
export function buildCatalogueUpdateEmail(input: {
  action: 'New Upload' | 'Replacement';
  fileName: string;
  fileType: string;
  fileSizeDisplay: string;
  uploadedBy: string;
  uploadedAt: string;
  itemsDetected?: number;
}): RenderedEmail {
  const { date, time } = formatIstDateParts(input.uploadedAt);
  const subjectAction = input.action === 'Replacement' ? 'Replaced' : 'Uploaded';

  const rows = [
    { label: 'Action', value: input.action },
    { label: 'File Name', value: input.fileName },
    { label: 'File Type', value: input.fileType },
    { label: 'File Size', value: input.fileSizeDisplay },
    { label: 'Uploaded By', value: input.uploadedBy },
    ...(input.itemsDetected !== undefined
      ? [{ label: 'Products Extracted', value: String(input.itemsDetected) }]
      : []),
    { label: 'Date', value: date },
    { label: 'Time', value: time },
    { label: 'Status', value: 'Successful' },
  ];

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Activity Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      ${renderDetailRows(rows)}
    </table>
  `;

  return {
    subject: `iQueen Lifestyle | Catalogue ${subjectAction}`,
    html: wrapLayout({
      eyebrow: 'Catalogue Update',
      heading: 'CATALOGUE UPDATE',
      intro: 'A catalogue operation has been completed successfully.',
      bodyHtml,
      footerLabel: 'iQueen Lifestyle | Catalogue Management Notification',
    }),
    text: [
      'iQueen Lifestyle — CATALOGUE UPDATE',
      '',
      'A catalogue operation has been completed successfully.',
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      '',
      'iQueen Lifestyle | Catalogue Management Notification',
    ].join('\n'),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// General Admin Activity Email (Buyer, Order, Collection, Security/Settings)
// ─────────────────────────────────────────────────────────────────────────────
export function buildGeneralAdminEventEmail(input: {
  subject: string;
  eyebrow: string;
  heading: string;
  intro: string;
  adminName: string;
  timestamp: string;
  details: { label: string; value: string }[];
  notice?: string;
  footerLabel: string;
}): RenderedEmail {
  const { date, time } = formatIstDateParts(input.timestamp);
  const rows = [
    { label: 'Admin Responsible', value: input.adminName },
    ...input.details,
    { label: 'Date', value: date },
    { label: 'Time', value: time },
  ];

  const bodyHtml = `
    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#C5A059;margin-bottom:8px;">
      Activity Details
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;overflow:hidden;">
      ${renderDetailRows(rows)}
    </table>
  `;

  return {
    subject: input.subject,
    html: wrapLayout({
      eyebrow: input.eyebrow,
      heading: input.heading,
      intro: input.intro,
      bodyHtml,
      notice: input.notice,
      footerLabel: input.footerLabel,
    }),
    text: [
      `iQueen Lifestyle — ${input.heading}`,
      '',
      input.intro,
      '',
      ...rows.map((r) => `- ${r.label}: ${r.value}`),
      ...(input.notice ? ['', input.notice] : []),
      '',
      input.footerLabel,
    ].join('\n'),
  };
}

export function buildBuyerPasswordResetEmail(input: {
  fullName: string;
  resetUrl: string;
  expiresMinutes: number;
}): RenderedEmail {
  const safeName = escapeHtml(input.fullName || 'Wholesale Partner');
  const safeUrl = escapeHtml(input.resetUrl);
  const { full } = formatIstDateParts();

  const bodyHtml = `
    <div style="background-color:#F7F7F7;border:1px solid #EAEAEA;border-radius:8px;padding:20px;margin-bottom:16px;">
      <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#171717;">
        Hello <strong>${safeName}</strong>,
      </p>
      <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#666666;">
        We received a request to reset the password for your iQueen Lifestyle Wholesale Buyer account. Click the button below to choose a new password. This link expires in <strong>${input.expiresMinutes} minutes</strong>.
      </p>
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto;">
        <tr>
          <td style="border-radius:6px;background-color:#171717;">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 26px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#C5A059;text-decoration:none;">
              Reset Account Password
            </a>
          </td>
        </tr>
      </table>
      <p style="margin:18px 0 0 0;font-size:11px;line-height:1.5;color:#666666;word-break:break-all;">
        If the button does not open, copy and paste this URL into your browser:<br />
        <a href="${safeUrl}" style="color:#84652A;">${safeUrl}</a>
      </p>
    </div>
  `;

  return {
    subject: 'iQueen Lifestyle | Reset Your Wholesale Buyer Password',
    html: wrapLayout({
      eyebrow: 'Wholesale Buyer Portal',
      heading: 'PASSWORD RECOVERY',
      intro: `Requested on ${full}.`,
      bodyHtml,
      notice:
        'If you did not request a password reset, you can safely ignore this email. Your existing password and account status remain unchanged.',
      footerLabel: 'iQueen Lifestyle | Wholesale Buyer Security',
    }),
    text: [
      'iQueen Lifestyle — Wholesale Buyer Password Recovery',
      '',
      `Hello ${input.fullName || 'Wholesale Partner'},`,
      '',
      `We received a request to reset your iQueen Lifestyle Wholesale Buyer password. Open the link below within ${input.expiresMinutes} minutes:`,
      input.resetUrl,
      '',
      'If you did not request this reset, you can safely ignore this email.',
      '',
      'iQueen Lifestyle | Wholesale Buyer Security',
    ].join('\n'),
  };
}
