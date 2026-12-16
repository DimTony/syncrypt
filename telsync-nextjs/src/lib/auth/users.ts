import "server-only";

export type AdminUser = { name: string; email: string; passwordHash: string };

/**
 * The single admin account comes from environment variables.
 * To support several admins, replace the body with a database lookup.
 */
export async function findUserByEmail(email: string): Promise<AdminUser | null> {
  const { ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD_HASH } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD_HASH) {
    throw new Error("No admin account is configured. Run `pnpm create-admin`.");
  }
  if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) return null;
  return { name: ADMIN_NAME || "Admin", email: ADMIN_EMAIL, passwordHash: ADMIN_PASSWORD_HASH };
}
