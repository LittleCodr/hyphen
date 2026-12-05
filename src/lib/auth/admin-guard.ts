import { getAdminAuth } from "@/lib/firebase/admin";
import { ADMIN_EMAILS, isAuthorizedAdminEmail } from "@/lib/auth/admin-allowlist";
import { FIREBASE_API_KEY } from "@/lib/firebase/client";

export { ADMIN_EMAILS, isAuthorizedAdminEmail };

export interface AdminActor {
  uid: string;
  email: string;
}

export async function verifyAdminRequest(req: Request): Promise<AdminActor | null> {
  const authHeader = req.headers.get("authorization");
  const adminAuth = getAdminAuth();

  if (adminAuth && authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      if (decoded.admin === true || isAuthorizedAdminEmail(decoded.email)) {
        return { uid: decoded.uid, email: decoded.email ?? "admin@shophyphen.in" };
      }
      return null;
    } catch {
      return null;
    }
  }

  // Fallback: verify Firebase client ID token via Google Identity Toolkit REST lookup
  if (authHeader?.startsWith("Bearer ") && FIREBASE_API_KEY) {
    const idToken = authHeader.slice(7);
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          users?: Array<{ localId?: string; email?: string }>;
        };
        const fbUser = json.users?.[0];
        if (fbUser?.email && isAuthorizedAdminEmail(fbUser.email)) {
          return { uid: fbUser.localId || "admin", email: fbUser.email };
        }
      }
    } catch {
      // Ignore lookup failures
    }
  }

  // Local dev header fallback when running unauthenticated dev session
  const devEmail = req.headers.get("x-admin-email");
  if (devEmail && isAuthorizedAdminEmail(devEmail)) {
    return { uid: "dev_admin", email: devEmail };
  }

  return null;
}
