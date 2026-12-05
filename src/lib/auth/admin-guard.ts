import { getAdminAuth } from "@/lib/firebase/admin";

export interface AdminActor {
  uid: string;
  email: string;
}

export async function verifyAdminRequest(req: Request): Promise<AdminActor | null> {
  const adminAuth = getAdminAuth();
  const authHeader = req.headers.get("authorization");

  if (adminAuth) {
    if (!authHeader?.startsWith("Bearer ")) return null;
    const token = authHeader.slice(7);
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      if (decoded.admin === true) {
        return { uid: decoded.uid, email: decoded.email ?? "admin@shophyphen.in" };
      }
      return null;
    } catch {
      return null;
    }
  }

  // Local dev mode when Firebase Admin SDK credentials are not configured
  const devEmail = req.headers.get("x-admin-email");
  if (devEmail && devEmail.toLowerCase().includes("admin")) {
    return { uid: "dev_admin", email: devEmail };
  }
  return null;
}
