/** User roles and the coarse permission map shared by API guards and frontend route guards. */
export const ROLES = /** @type {const} */ (['student', 'trainer', 'admin']);
/** @typedef {(typeof ROLES)[number]} Role */

export const USER_STATUSES = /** @type {const} */ (['active', 'deactivated', 'pending']);
/** @typedef {(typeof USER_STATUSES)[number]} UserStatus */

/** Landing page after login for each role. @type {Record<Role, string>} */
export const ROLE_HOME = {
  student: '/dashboard',
  trainer: '/trainer',
  admin: '/admin',
};

/** @satisfies {Record<string, readonly Role[]>} */
export const PERMISSIONS = /** @type {const} */ ({
  'catalog:read': ['student', 'trainer', 'admin'],
  'course:enroll': ['student'],
  'course:content': ['student', 'trainer', 'admin'],
  'course:manage-own': ['trainer', 'admin'],
  'blog:write': ['trainer', 'admin'],
  'blog:publish': ['admin'],
  'payments:verify': ['admin'],
  'admin:all': ['admin'],
});
/** @typedef {keyof typeof PERMISSIONS} Permission */

/**
 * @param {Role | null | undefined} role
 * @param {Permission} permission
 * @returns {boolean}
 */
export function can(role, permission) {
  return !!role && /** @type {readonly Role[]} */ (PERMISSIONS[permission]).includes(role);
}
