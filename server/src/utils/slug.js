import crypto from 'crypto';

/**
 * Generate a clean, secure public slug for a frame
 * Example output: goa-7k29x4
 */
export function generateSlug(prefix = 'goa') {
  const randomChars = crypto.randomBytes(3).toString('hex'); // 6 hex characters
  return `${prefix}-${randomChars}`;
}

/**
 * Validate unique ID format or sanitize user input
 */
export function sanitizeUniqueId(uniqueId) {
  if (!uniqueId) return '';
  return uniqueId.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}
