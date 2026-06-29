export const SUPER_ADMIN_ROLE_NAME = 'super-admin';

export function isProtectedRole(name: string): boolean {
  return name === SUPER_ADMIN_ROLE_NAME;
}
