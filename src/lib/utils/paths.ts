const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function assetPath(src: string): string {
  if (!src) return src;
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src;
  }
  if (!BASE_PATH) return src;
  if (src.startsWith(BASE_PATH + "/")) return src;
  return `${BASE_PATH}${src.startsWith("/") ? src : `/${src}`}`;
}
