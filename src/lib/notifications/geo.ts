export interface ClientGeoInfo {
  ip: string;
  city: string;
  region: string;
  country: string;
  zip: string;
  isp: string;
  deviceSummary: string;
}

export function formatIST(date = new Date()): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

export function summarizeUserAgent(ua: string): string {
  if (!ua) return "Unknown Device";
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua);
  const os = /iPhone|iPad|iOS/i.test(ua)
    ? "iOS"
    : /Android/i.test(ua)
    ? "Android"
    : /Mac OS X/i.test(ua)
    ? "macOS"
    : /Windows/i.test(ua)
    ? "Windows"
    : /Linux/i.test(ua)
    ? "Linux"
    : "OS";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
    ? "Chrome"
    : /Safari\//i.test(ua)
    ? "Safari"
    : /Firefox\//i.test(ua)
    ? "Firefox"
    : "Browser";
  return `${isMobile ? "Mobile" : "Desktop"} • ${os} • ${browser}`;
}

export async function resolveClientGeo(req: Request): Promise<ClientGeoInfo> {
  const headers = req.headers;
  const forwarded = headers.get("x-forwarded-for") || "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    headers.get("cf-connecting-ip") ||
    headers.get("x-real-ip") ||
    "unknown";

  const ua = headers.get("user-agent") || "";
  const deviceSummary = summarizeUserAgent(ua);

  let city = headers.get("x-vercel-ip-city") || headers.get("cf-ipcity") || "Unknown";
  let region = headers.get("x-vercel-ip-country-region") || headers.get("cf-region") || "IN";
  let country = headers.get("x-vercel-ip-country") || headers.get("cf-ipcountry") || "India";
  let zip = headers.get("x-vercel-ip-postal-code") || headers.get("cf-postal-code") || "N/A";
  let isp = "Direct / Cloud";

  const isLocalIp =
    ip === "unknown" ||
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.");

  if (!isLocalIp && city === "Unknown") {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 750);
      const res = await fetch(
        `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,zip,isp`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const geo = (await res.json()) as {
          status?: string;
          country?: string;
          regionName?: string;
          city?: string;
          zip?: string;
          isp?: string;
        };
        if (geo.status === "success") {
          city = geo.city || city;
          region = geo.regionName || region;
          country = geo.country || country;
          zip = geo.zip || zip;
          isp = geo.isp || isp;
        }
      }
    } catch {
      // Non-blocking best-effort lookup
    }
  }

  return { ip, city, region, country, zip, isp, deviceSummary };
}
