const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const outDir = path.join(process.cwd(), "outputs", "apex-ui");
fs.mkdirSync(outDir, { recursive: true });

const apexUrl = "https://ARJ21CWBHL1ZQNF-OCIDHAPEX.adb.us-ashburn-1.oraclecloudapps.com/ords/apex";
const gatewayUser = process.env.APEX_GATEWAY_USER || "OCI_DH";
const gatewayPassword = process.env.APEX_GATEWAY_PASSWORD;
const appName = "OCI Discovery Hub";

const pages = [
  { name: "Inicio", source: "OCI_DH_DASHBOARD_METRICS_V", type: "Interactive Report" },
  { name: "Clientes", source: "OCI_DH_CLIENTS", type: "Report with Form" },
  { name: "Proyectos", source: "OCI_DH_PROJECTS", type: "Report with Form" },
  { name: "Resumen de Proyectos", source: "OCI_DH_PROJECT_SUMMARY_V", type: "Interactive Report" },
  { name: "Aplicaciones", source: "OCI_DH_APPLICATIONS", type: "Interactive Report" },
  { name: "Servicios y Sizing", source: "OCI_DH_SERVICES", type: "Interactive Report" },
  { name: "Criterios de Exito", source: "OCI_DH_SUCCESS_CRITERIA", type: "Interactive Report" },
  { name: "Casos de Prueba", source: "OCI_DH_TEST_CASES", type: "Interactive Report" },
  { name: "Riesgos y Supuestos", source: "OCI_DH_RISKS", type: "Interactive Report" },
];

async function snapshot(page, name) {
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  const text = (await page.locator("body").innerText({ timeout: 10000 }).catch(() => "")).slice(0, 4000);
  fs.writeFileSync(file.replace(/\\.png$/, ".txt"), `${page.url()}\n\n${text}`);
  console.log(`SNAPSHOT ${name}: ${file}`);
  console.log(text.slice(0, 1200).replace(/\s+/g, " "));
}

async function dumpControls(page, name) {
  const controls = await page.locator("a,button,input,select").evaluateAll((els) =>
    els.slice(0, 250).map((el) => ({
      tag: el.tagName,
      type: el.getAttribute("type"),
      id: el.id,
      name: el.getAttribute("name"),
      text: (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "").trim(),
      href: el.getAttribute("href"),
      placeholder: el.getAttribute("placeholder"),
    }))
  );
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-${name}-controls.json`);
  fs.writeFileSync(file, JSON.stringify(controls, null, 2));
  console.log(`CONTROLS ${name}: ${file}`);
}

async function clickByText(page, text, exact = true) {
  const locator = page.getByText(text, { exact });
  const count = await locator.count();
  if (count === 0) throw new Error(`No element text=${text}`);
  await locator.first().click();
}

async function main() {
  if (!gatewayPassword) {
    throw new Error("Set APEX_GATEWAY_PASSWORD before running this script.");
  }

  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  await page.goto(apexUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  await snapshot(page, "01-open");

  if (await page.locator("#username-field").count()) {
    await page.locator("#username-field").fill(gatewayUser);
    await page.locator("#password-field").fill(gatewayPassword);
    await Promise.all([
      page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null),
      page.locator("#sign-in-submit").click(),
    ]);
    await page.waitForTimeout(3000);
    await snapshot(page, "02-after-gateway-login");
  }

  // If APEX shows a workspace tile/list, open it. If it is already in builder, continue.
  const bodyText = await page.locator("body").innerText({ timeout: 15000 }).catch(() => "");
  if (/OCI_DISCOVERY_HUB/i.test(bodyText)) {
    const ws = page.getByText("OCI_DISCOVERY_HUB", { exact: false });
    if ((await ws.count()) > 0) {
      await ws.first().click();
      await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(2000);
      await snapshot(page, "03-after-workspace");
    }
  }

  // Navigate to App Builder if we land elsewhere in the workspace.
  if (!/App Builder/i.test(await page.locator("body").innerText({ timeout: 15000 }).catch(() => ""))) {
    const appBuilder = page.getByText("App Builder", { exact: false });
    if ((await appBuilder.count()) > 0) {
      await appBuilder.first().click();
      await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(2000);
    }
  } else {
    const appBuilder = page.getByText("App Builder", { exact: false });
    if ((await appBuilder.count()) > 0) {
      await appBuilder.first().click();
      await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
      await page.waitForTimeout(2000);
    }
  }
  await snapshot(page, "04-app-builder");
  await dumpControls(page, "04-app-builder");

  const createLink = page.getByRole("link", { name: "Create" });
  if ((await createLink.count()) > 0) {
    await createLink.first().click();
  } else {
    await clickByText(page, "Create");
  }
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2000);
  await snapshot(page, "05-create");
  await dumpControls(page, "05-create");

  const wizard = page.getByText("Use Create App Wizard", { exact: true });
  if ((await wizard.count()) > 0) {
    await wizard.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(2000);
    await snapshot(page, "06-full-wizard");
    await dumpControls(page, "06-full-wizard");
  }

  const addPage = page.locator('a[href*="create-page-wizard"]');
  if ((await addPage.count()) > 0) {
    await addPage.first().click();
    await page.waitForTimeout(5000);
    console.log("FRAMES", page.frames().map((frame) => frame.url()).join("\\n"));
    await snapshot(page, "07-add-page-dialog");
    await dumpControls(page, "07-add-page-dialog");
    for (const [index, frame] of page.frames().entries()) {
      if (index === 0) continue;
      const text = await frame.locator("body").innerText({ timeout: 5000 }).catch(() => "");
      const file = path.join(outDir, `${String(Date.now()).slice(-8)}-07-frame-${index}.txt`);
      fs.writeFileSync(file, `${frame.url()}\\n\\n${text}`);
      console.log(`FRAME ${index}: ${file}`);
      const controls = await frame.locator("a,button,input,select").evaluateAll((els) =>
        els.slice(0, 250).map((el) => ({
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
    }
    const dialogFrame = page.frames().find((frame) => /create-page-wizard/.test(frame.url()));
    if (dialogFrame) {
      await dialogFrame.getByText("Interactive Report", { exact: true }).click();
      await page.waitForTimeout(2500);
      const text = await dialogFrame.locator("body").innerText({ timeout: 5000 }).catch(() => "");
      const file = path.join(outDir, `${String(Date.now()).slice(-8)}-08-ir-step.txt`);
      fs.writeFileSync(file, `${dialogFrame.url()}\\n\\n${text}`);
      console.log(`IR STEP: ${file}`);
      const controls = await dialogFrame.locator("a,button,input,select,textarea").evaluateAll((els) =>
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
    }
  }

  console.log("Reached add page dialog exploration step.");
  await page.waitForTimeout(15000);
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
