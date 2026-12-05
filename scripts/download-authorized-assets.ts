import fs from "node:fs";
import path from "node:path";

interface AuthorizationConfig {
  assetLicenseGranted: boolean;
  notes: string;
}

interface DownloadTask {
  sourceUrl: string;
  destPath: string;
}

async function downloadWorker(queue: DownloadTask[], stats: { ok: number; skipped: number; failed: number }) {
  while (queue.length > 0) {
    const task = queue.shift();
    if (!task) break;

    fs.mkdirSync(path.dirname(task.destPath), { recursive: true });
    if (fs.existsSync(task.destPath) && fs.statSync(task.destPath).size > 100) {
      stats.skipped++;
      continue;
    }

    try {
      const res = await fetch(task.sourceUrl, {
        headers: { "User-Agent": "HYPHEN-Asset-Pipeline/1.0" },
      });
      if (!res.ok) {
        stats.failed++;
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(task.destPath, buf);
      stats.ok++;
    } catch {
      stats.failed++;
    }
  }
}

async function main() {
  const root = process.cwd();
  const researchDir = path.join(root, "research");

  const auth: AuthorizationConfig = JSON.parse(
    fs.readFileSync(path.join(researchDir, "authorization.json"), "utf8")
  );
  const assetManifest: Array<{ sourceUrl: string; localTargetPath: string }> = JSON.parse(
    fs.readFileSync(path.join(researchDir, "asset-manifest.json"), "utf8")
  );
  const brandAssets: {
    assets: Array<{ id: string; sourceUrl: string; localTargetPath: string }>;
  } = JSON.parse(
    fs.readFileSync(path.join(researchDir, "brand-assets.json"), "utf8")
  );

  if (!auth.assetLicenseGranted) {
    console.log("Authorization gate active: assetLicenseGranted is false.");
    return;
  }

  const queue: DownloadTask[] = [];
  for (const b of brandAssets.assets) {
    queue.push({
      sourceUrl: b.sourceUrl,
      destPath: path.join(root, "public", b.localTargetPath.replace(/^\/+/, "")),
    });
  }
  for (const item of assetManifest) {
    queue.push({
      sourceUrl: item.sourceUrl,
      destPath: path.join(root, "public", item.localTargetPath.replace(/^\/+/, "")),
    });
  }

  console.log(`Downloading ${queue.length} real brand & product assets locally...`);
  const stats = { ok: 0, skipped: 0, failed: 0 };
  const workers = Array.from({ length: 12 }, () => downloadWorker(queue, stats));
  await Promise.all(workers);

  // Sync downloaded official favicon SVG to src/app/icon.svg
  const officialFavicon = path.join(root, "public", "assets", "brand", "favicon", "favicon.svg");
  if (fs.existsSync(officialFavicon) && fs.statSync(officialFavicon).size > 50) {
    fs.copyFileSync(officialFavicon, path.join(root, "src", "app", "icon.svg"));
  }

  const status = {
    checkedAt: new Date().toISOString(),
    assetLicenseGranted: true,
    downloaded: stats.ok,
    alreadyPresent: stats.skipped,
    failed: stats.failed,
  };
  fs.writeFileSync(
    path.join(researchDir, "asset-acquisition-status.json"),
    JSON.stringify(status, null, 2),
    "utf8"
  );
  console.log("Asset sync complete:", status);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
