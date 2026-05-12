const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const outDir = path.join(process.cwd(), "outputs", "apex-ui");
fs.mkdirSync(outDir, { recursive: true });

const runUrl = "https://ARJ21CWBHL1ZQNF-OCIDHAPEX.adb.us-ashburn-1.oraclecloudapps.com/ords/r/oci_discovery_hub/oci-discovery-hub/home";
const gatewayUser = process.env.APEX_GATEWAY_USER || "OCI_DH";
const gatewayPassword = process.env.APEX_GATEWAY_PASSWORD;
const appUser = process.env.APEX_APP_USER || "CESAR";
const appPassword = process.env.APEX_APP_PASSWORD;

async function maybeFill(page, selector, value) {
  if (await page.locator(selector).count()) {
    await page.locator(selector).fill(value);
    return true;
  }
  return false;
}

async function main() {
  if (!gatewayPassword || !appPassword) {
    throw new Error("Set APEX_GATEWAY_PASSWORD and APEX_APP_PASSWORD before running this script.");
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto(runUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1500);

  if (await page.locator("#username-field").count()) {
    await page.locator("#username-field").fill(gatewayUser);
    await page.locator("#password-field").fill(gatewayPassword);
    await page.locator("#sign-in-submit").click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }

  if (await page.locator('input[name="P9999_USERNAME"], #P9999_USERNAME').count()) {
    await maybeFill(page, 'input[name="P9999_USERNAME"], #P9999_USERNAME', appUser);
    await maybeFill(page, 'input[name="P9999_PASSWORD"], #P9999_PASSWORD', appPassword);
    const signIn = page.getByRole("button", { name: /sign in|iniciar|login/i });
    if (await signIn.count()) {
      await signIn.first().click();
    } else {
      await page.keyboard.press("Enter");
    }
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2000);
  }

  const text = await page.locator("body").innerText({ timeout: 30000 });
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-runtime-smoke.png`);
  await page.screenshot({ path: file, fullPage: true });

  const required = ["OCI Discovery Hub"];
  for (const phrase of required) {
    if (!text.includes(phrase)) throw new Error(`Runtime page did not include: ${phrase}`);
  }

  fs.writeFileSync(file.replace(/\.png$/, ".txt"), `${page.url()}\n\n${text.slice(0, 5000)}`, "utf8");
  console.log(`SMOKE_OK ${page.url()}`);
  console.log(`SCREENSHOT ${file}`);
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
