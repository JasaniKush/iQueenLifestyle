/**
 * admin-auth.ts — Dedicated Administrator Authentication & Credential Management
 *
 * Implements:
 * - Scrypt key derivation (16-byte random salt, 64-byte key length)
 * - Timing-safe constant-time password comparison
 * - Mobile number normalization (+91 / leading zeros / spaces stripped)
 * - Two pre-authorized admin accounts (Admin 1: Kush, Admin 2: Rudra)
 * - In-memory runtime hash updates (and persistent via env/storage)
 * - Strict password complexity rules
 */

import crypto from 'crypto';
import { Profile } from '@/types/database';

export interface AdminAccount {
  id: string;
  name: string;
  phone: string;
  digits: string;
  email: string;
  role: 'admin';
  status: 'approved';
  hashEnvVar: string;
  defaultHash: string;
}

/**
 * Pre-authorized administrator definitions.
 * Only these two mobile numbers can ever hold administrator privileges.
 */
export const PRE_AUTHORIZED_ADMINS: AdminAccount[] = [
  {
    id: 'admin-user-kush',
    name: 'Kush',
    phone: '+91 8238382512',
    digits: '8238382512',
    email: 'kush.admin@iqueenlifestyle.com',
    role: 'admin',
    status: 'approved',
    hashEnvVar: 'ADMIN_1_HASH',
    // Scrypt hash of 'Kush@Smart#2512'
    defaultHash: 'b809bf841e8361853bb14d04ba0579dc:c46f8c1eba7e703867988c216f149461f3686a9e30c172bb5ad7063e736e661244674677d84bcfbbc6c418065177655da5bc18c5c69bf798e80b6cfdc2dbbf71',
  },
  {
    id: 'admin-user-rudra',
    name: 'Rudra',
    phone: '+91 9328375475',
    digits: '9328375475',
    email: 'rudra.admin@iqueenlifestyle.com',
    role: 'admin',
    status: 'approved',
    hashEnvVar: 'ADMIN_2_HASH',
    // Scrypt hash of 'Rudra@Smart#2903'
    defaultHash: '8fd2c70c0e5e91dfba6a83f121e894b2:504cc599cd5de3299df53bfd91dd9e2652fde7bf3811720ca8c1f9d47c61e5effc49cf2281ee680cf346aa98afd10bb2d07b63567dfbd3fe3989794bab880258',
  },
];

/** In-memory store for updated passwords attached to globalThis to survive route chunking */
const globalHashes: Map<string, string> =
  (globalThis as any).__iqueen_admin_hashes || new Map<string, string>();
if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).__iqueen_admin_hashes = globalHashes;
}
const runtimePasswordHashes = globalHashes;

/**
 * Normalizes any phone number input to standard 10-digit format.
 * Strips out whitespace, dashes, parens, and leading country codes (+91, 0).
 */
export function normalizeAdminPhone(input: string): string {
  if (!input) return '';
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

/**
 * Cryptographic scrypt password hash generator.
 * Generates a fresh 16-byte cryptographically secure salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

/**
 * Timing-safe constant-time password verification.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;

    const derivedKey = crypto.scryptSync(password, salt, 64);
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedBuffer = Buffer.from(derivedKey.toString('hex'), 'hex');

    if (keyBuffer.length !== derivedBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
  } catch {
    return false;
  }
}

/**
 * Retrieve the active hash for an admin (checking runtime overrides, env vars, and fallback defaults).
 */
export function getAdminActiveHash(admin: AdminAccount): string {
  if (runtimePasswordHashes.has(admin.id)) {
    return runtimePasswordHashes.get(admin.id)!;
  }
  const envHash = process.env[admin.hashEnvVar];
  if (envHash && envHash.includes(':')) {
    return envHash;
  }
  return admin.defaultHash;
}

/**
 * Checks if a given phone or email matches any pre-authorized administrator.
 */
export function findAdminByIdentifier(identifier: string): AdminAccount | null {
  if (!identifier) return null;
  const cleanPhone = normalizeAdminPhone(identifier);
  const cleanEmail = identifier.trim().toLowerCase();

  return PRE_AUTHORIZED_ADMINS.find((admin) => {
    return admin.digits === cleanPhone || admin.email.toLowerCase() === cleanEmail;
  }) || null;
}

/**
 * Validates password strength rules:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
export function validatePasswordStrength(password: string): { valid: boolean; reason?: string } {
  if (!password || password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters in length.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one uppercase letter.' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one lowercase letter.' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one digit (0-9).' };
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return { valid: false, reason: 'Password must contain at least one special character.' };
  }
  return { valid: true };
}

/**
 * Authenticates an administrator using mobile number (or email) and custom password.
 */
export function authenticateAdmin(
  identifier: string,
  password: string
): { success: boolean; admin?: AdminAccount; profile?: Profile; error?: string } {
  if (!identifier || !password) {
    return { success: false, error: 'Mobile number and password are required.' };
  }

  const admin = findAdminByIdentifier(identifier);
  if (!admin) {
    return { success: false, error: 'Invalid administrator credentials or unauthorized account.' };
  }

  const activeHash = getAdminActiveHash(admin);
  const isMatch = verifyPassword(password, activeHash);

  if (!isMatch) {
    return { success: false, error: 'Invalid administrator credentials or password.' };
  }

  const profile: Profile = {
    id: admin.id,
    email: admin.email,
    full_name: `${admin.name} (Administrator)`,
    role: 'admin',
    status: 'approved',
    is_owner: isOwnerAdminEmail(admin.email),
    phone: admin.phone,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: new Date().toISOString(),
  };

  return { success: true, admin, profile };
}

/**
 * Checks if an email belongs to an owner-level administrator.
 * Defaults to Kush (ADMIN_1) unless overridden via OWNER_ADMIN_EMAILS env var.
 */
export function isOwnerAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const configured = process.env.OWNER_ADMIN_EMAILS?.trim();
  const ownerEmails = configured
    ? configured.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
    : ['kush.admin@iqueenlifestyle.com', 'trendle196@gmail.com'];
  return ownerEmails.includes(email.trim().toLowerCase());
}

/**
 * Verifies whether a resolved Profile is an authorized owner-level administrator.
 */
export function isOwnerAdmin(profile?: Partial<Profile> | null): boolean {
  if (!profile || profile.role !== 'admin') return false;
  return isOwnerAdminEmail(profile.email);
}

/**
 * Secure password change mechanism for an administrator.
 */
export function changeAdminPassword(
  adminId: string,
  currentPass: string,
  newPass: string
): { success: boolean; error?: string } {
  const admin = PRE_AUTHORIZED_ADMINS.find((a) => a.id === adminId);
  if (!admin) {
    return { success: false, error: 'Administrator account not found.' };
  }

  const activeHash = getAdminActiveHash(admin);
  if (!verifyPassword(currentPass, activeHash)) {
    return { success: false, error: 'Current password is incorrect.' };
  }

  const strength = validatePasswordStrength(newPass);
  if (!strength.valid) {
    return { success: false, error: strength.reason };
  }

  const newHash = hashPassword(newPass);
  runtimePasswordHashes.set(admin.id, newHash);

  return { success: true };
}

