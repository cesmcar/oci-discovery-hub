const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const outDir = path.join(process.cwd(), "outputs", "apex-ui");
fs.mkdirSync(outDir, { recursive: true });

const apexUrl = "https://ARJ21CWBHL1ZQNF-OCIDHAPEX.adb.us-ashburn-1.oraclecloudapps.com/ords/apex";
const gatewayUser = process.env.APEX_GATEWAY_USER || "OCI_DH";
const gatewayPassword = process.env.APEX_GATEWAY_PASSWORD;
const appId = "109";

async function dumpFrame(frame, label) {
  const text = await frame.locator("body").innerText({ timeout: 10000 }).catch(() => "");
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-${label}.txt`);
  fs.writeFileSync(file, `${frame.url()}\n\n${text}`);
  const controls = await frame.locator("a,button,input,select,textarea").evaluateAll((els) =>
    els.slice(0, 300).map((el) => ({
      tag: el.tagName,
      type: el.getAttribute("type"),
      id: el.id,
      name: el.getAttribute("name"),
      text: (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "").trim(),
      href: el.getAttribute("href"),
      placeholder: el.getAttribute("placeholder"),
    }))
  ).catch(() => []);
  fs.writeFileSync(file.replace(".txt", "-controls.json"), JSON.stringify(controls, null, 2));
  console.log(`DUMP ${label}: ${file}`);
  console.log(text.slice(0, 1200).replace(/\s+/g, " "));
}

async function login(page) {
  await page.goto(apexUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  if (await page.locator("#username-field").count()) {
    await page.locator("#username-field").fill(gatewayUser);
    await page.locator("#password-field").fill(gatewayPassword);
    await page.locator("#sign-in-submit").click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2000);
  }
  if ((await page.getByText("OCI_DISCOVERY_HUB", { exact: false }).count()) > 0) {
    await page.getByText("OCI_DISCOVERY_HUB", { exact: false }).first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }
}

async function main() {
  if (!gatewayPassword) {
    throw new Error("Set APEX_GATEWAY_PASSWORD before running this script.");
  }

  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await login(page);
  const appBuilder = page.locator('a[href*="app-builder/apps"]');
  if ((await appBuilder.count()) > 0) {
    await appBuilder.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1200);
  }
  const appLink = page.getByText("OCI Discovery Hub", { exact: false });
  if ((await appLink.count()) > 0) {
    await appLink.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
  }
  await page.waitForTimeout(2000);
  await dumpFrame(page.mainFrame(), "create-page-01-app-home");

  const createPage = page.getByText("Create Page", { exact: true });
  if ((await createPage.count()) > 0) {
    await createPage.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(3000);
    await dumpFrame(page.mainFrame(), "create-page-02-wizard");
    for (const [idx, frame] of page.frames().entries()) {
      if (idx > 0) await dumpFrame(frame, `create-page-02-frame-${idx}`);
    }
  }

  const pageFrame = page.frames().find((frame) => /create-page/.test(frame.url()) && frame !== page.mainFrame()) || page.mainFrame();
  const ir = pageFrame.getByText("Interactive Report", { exact: true });
  if ((await ir.count()) > 0) {
    await ir.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2500);
    await dumpFrame(pageFrame, "create-page-03-ir");
  }

  await page.waitForTimeout(10000);
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
