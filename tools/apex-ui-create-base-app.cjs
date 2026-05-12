const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const outDir = path.join(process.cwd(), "outputs", "apex-ui");
fs.mkdirSync(outDir, { recursive: true });

const apexUrl = "https://ARJ21CWBHL1ZQNF-OCIDHAPEX.adb.us-ashburn-1.oraclecloudapps.com/ords/apex";
const gatewayUser = process.env.APEX_GATEWAY_USER || "OCI_DH";
const gatewayPassword = process.env.APEX_GATEWAY_PASSWORD;
const appName = "OCI Discovery Hub";

async function snapshot(page, name) {
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  const text = (await page.locator("body").innerText({ timeout: 15000 }).catch(() => "")).slice(0, 4000);
  fs.writeFileSync(file.replace(/\.png$/, ".txt"), `${page.url()}\n\n${text}`);
  console.log(`SNAPSHOT ${name}: ${file}`);
  console.log(text.slice(0, 1000).replace(/\s+/g, " "));
}

async function loginToAppBuilder(page) {
  await page.goto(apexUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  if (await page.locator("#username-field").count()) {
    await page.locator("#username-field").fill(gatewayUser);
    await page.locator("#password-field").fill(gatewayPassword);
    await page.locator("#sign-in-submit").click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2500);
  }

  if ((await page.getByText("OCI_DISCOVERY_HUB", { exact: false }).count()) > 0) {
    await page.getByText("OCI_DISCOVERY_HUB", { exact: false }).first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }

  const appBuilder = page.locator('a[href*="app-builder/apps"]');
  if ((await appBuilder.count()) > 0) {
    await appBuilder.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }
}

async function main() {
  if (!gatewayPassword) {
    throw new Error("Set APEX_GATEWAY_PASSWORD before running this script.");
  }

  const browser = await chromium.launch({ headless: false, slowMo: 60 });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  await loginToAppBuilder(page);
  await snapshot(page, "base-01-app-builder");

  const create = page.locator('a[href*="create-application"]').filter({ hasText: "Create" });
  await create.first().click();
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1200);

  await page.getByText("Use Create App Wizard", { exact: true }).click();
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1500);
  await snapshot(page, "base-02-wizard");

  await page.locator("#P1_APP_NAME").click();
  await page.locator("#P1_APP_NAME").press(process.platform === "darwin" ? "Meta+A" : "Control+A");
  await page.locator("#P1_APP_NAME").type(appName, { delay: 35 });
  await page.locator("#P1_APP_NAME").press("Tab");
  await page.locator("#P1_AUTHENTICATION").selectOption({ label: "Oracle APEX Accounts" });
  await page.locator("#P1_SCHEMA").selectOption("OCI_DH");
  await page.waitForTimeout(2500);
  const appId = await page.locator("#P1_APP_ID").inputValue();
  console.log(`APP_ID_CANDIDATE=${appId}`);

  const createButton = page.locator("#CREATE_APP");
  await createButton.waitFor({ state: "visible", timeout: 30000 });
  await page.waitForFunction(() => {
    const el = document.querySelector("#CREATE_APP");
    return el && !el.disabled && !el.classList.contains("is-disabled") && !el.classList.contains("apex_disabled");
  }, null, { timeout: 45000 }).catch(async () => {
    await snapshot(page, "base-create-disabled");
    throw new Error("Create Application button did not enable");
  });
  await createButton.click();
  await page.waitForLoadState("networkidle", { timeout: 120000 }).catch(() => null);
  await page.waitForTimeout(10000);
  await snapshot(page, "base-03-after-create");

  console.log(`APP_ID=${appId}`);
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
