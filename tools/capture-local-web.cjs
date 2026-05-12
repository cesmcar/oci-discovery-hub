const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");

const outDir = path.join(process.cwd(), "outputs", "video-material");
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto("http://localhost:4173/", { waitUntil: "networkidle", timeout: 60000 });
  await page.screenshot({ path: path.join(outDir, "local-web-app.png"), fullPage: true });
  await browser.close();
})();
