export const ADMIN_EMAILS = new Set([
  "hurkinds@gmail.com",
  "littlecodr@gmail.com",
  "admin@shophyphen.in",
]);

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.has(email.trim().toLowerCase());
}
