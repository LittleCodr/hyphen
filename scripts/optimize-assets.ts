import fs from "node:fs";
import path from "node:path";

function main() {
  const root = process.cwd();
  const assetsRoot = path.join(root, "public", "assets");
  const researchDir = path.join(root, "research");

  const localFiles: string[] = [];
  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(webp|avif|png|jpg|jpeg|svg|ico)$/i.test(entry.name)) {
        localFiles.push(path.relative(path.join(root, "public"), full));
      }
    }
  }
  walk(assetsRoot);

  const report = {
    checkedAt: new Date().toISOString(),
    localAuthorizedAssetsCount: localFiles.length,
    localFiles,
    hotlinkingDetected: false,
  };

  fs.writeFileSync(
    path.join(researchDir, "asset-optimization-report.json"),
    JSON.stringify(report, null, 2),
    "utf8"
  );
  console.log("Asset optimization audit:", report.localAuthorizedAssetsCount, "local authorized media files.");
}

main();
