import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { writeLlmsTxtFiles } from "./generate-llms-txt";

/**
 * Produces a static export in ./out for GitHub Pages while preserving
 * all server-only API routes and dynamic order-detail pages in the repo.
 */
function moveIfExists(from: string, to: string) {
  if (fs.existsSync(from)) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
}

function main() {
  const root = process.cwd();
  const tmpDir = path.join(root, ".gh-pages-tmp");
  const apiSrc = path.join(root, "src", "app", "api");
  const apiBak = path.join(tmpDir, "api");
  const orderIdSrc = path.join(root, "src", "app", "orders", "[id]");
  const orderIdBak = path.join(tmpDir, "orders_id");

  try {
    writeLlmsTxtFiles(path.join(root, "public"));
    fs.rmSync(path.join(root, "out"), { recursive: true, force: true });
    fs.rmSync(path.join(root, ".next-pages"), { recursive: true, force: true });
    moveIfExists(apiSrc, apiBak);
    moveIfExists(orderIdSrc, orderIdBak);

    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    execSync("npx next build", {
      stdio: "inherit",
      env: {
        ...process.env,
        GITHUB_PAGES: "true",
        NEXT_PUBLIC_BASE_PATH: basePath,
      },
    });

    // Next 15 places static export output directly in distDir (.next-pages) when configured
    const pagesDistDir = path.join(root, ".next-pages");
    const outDir = path.join(root, "out");
    if (!fs.existsSync(outDir) && fs.existsSync(pagesDistDir)) {
      fs.renameSync(pagesDistDir, outDir);
    }

    // Ensure GitHub Pages serves _next/ static files properly
    fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");
    console.log("Static GitHub Pages export built cleanly into ./out");
  } finally {
    moveIfExists(apiBak, apiSrc);
    moveIfExists(orderIdBak, orderIdSrc);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
