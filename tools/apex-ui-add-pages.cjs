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
  { name: "Clientes", source: "OCI_DH_CLIENTS", includeForm: true, pk: "CLIENT_ID", icon: "fa-building-o" },
  { name: "Proyectos", source: "OCI_DH_PROJECTS", includeForm: true, pk: "PROJECT_ID", icon: "fa-folder-open-o" },
  { name: "Resumen de Proyectos", source: "OCI_DH_PROJECT_SUMMARY_V", includeForm: false, icon: "fa-bar-chart" },
  { name: "Aplicaciones", source: "OCI_DH_APPLICATIONS", includeForm: true, pk: "APPLICATION_ID", icon: "fa-window-alt" },
  { name: "Servicios y Sizing", source: "OCI_DH_SERVICES", includeForm: true, pk: "SERVICE_ID", icon: "fa-cloud" },
  { name: "Criterios de Exito", source: "OCI_DH_SUCCESS_CRITERIA", includeForm: true, pk: "CRITERION_ID", icon: "fa-check-square-o" },
  { name: "Casos de Prueba", source: "OCI_DH_TEST_CASES", includeForm: true, pk: "TEST_CASE_ID", icon: "fa-flask" },
  { name: "Riesgos y Supuestos", source: "OCI_DH_RISKS", includeForm: true, pk: "RISK_ID", icon: "fa-warning" },
];

async function snapshot(page, name) {
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true }).catch(() => null);
  const text = (await page.locator("body").innerText({ timeout: 15000 }).catch(() => "")).slice(0, 5000);
  fs.writeFileSync(file.replace(/\.png$/, ".txt"), `${page.url()}\n\n${text}`);
  console.log(`SNAPSHOT ${name}: ${file}`);
  console.log(text.slice(0, 1000).replace(/\s+/g, " "));
}

async function dumpFrame(frame, name) {
  const file = path.join(outDir, `${String(Date.now()).slice(-8)}-${name}.json`);
  const controls = await frame.locator("a,button,input,select,textarea").evaluateAll((els) =>
    els.slice(0, 400).map((el) => ({
      tag: el.tagName,
      type: el.getAttribute("type"),
      id: el.id,
      name: el.getAttribute("name"),
      text: (el.innerText || el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "").trim(),
      href: el.getAttribute("href"),
    }))
  );
  fs.writeFileSync(file, JSON.stringify({ url: frame.url(), controls }, null, 2));
  console.log(`DUMP ${name}: ${file}`);
}

async function clickFirst(locator, label, timeout = 30000) {
  await locator.first().waitFor({ state: "visible", timeout });
  await locator.first().click();
}

async function login(page) {
  await page.goto(apexUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1200);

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
    await page.waitForTimeout(1800);
  }
}

async function openApp(page) {
  const appBuilder = page.locator('a[href*="app-builder/apps"]');
  if ((await appBuilder.count()) > 0) {
    await appBuilder.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }

  const link = page.getByText(appName, { exact: false });
  if ((await link.count()) > 0) {
    await link.first().click();
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }

  await page.getByText("Application 109", { exact: false }).waitFor({ timeout: 30000 }).catch(async () => {
    await snapshot(page, "open-app-failed");
    throw new Error("Could not open Application 109");
  });
}

async function createPage(page, spec) {
  console.log(`CREATE_PAGE ${spec.name} (${spec.source}) form=${spec.includeForm}`);
  await clickFirst(page.getByText("Create Page", { exact: true }), "Create Page");
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2200);

  let frame = page.frames().find((candidate) => /create-page/.test(candidate.url()) && candidate !== page.mainFrame());
  if (!frame) frame = page.mainFrame();

  await clickFirst(frame.getByText("Interactive Report", { exact: true }), "Interactive Report");
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1800);

  frame = page.frames().find((candidate) => /create-page/.test(candidate.url()) && candidate !== page.mainFrame()) || frame;
  await frame.locator("#P2501_PAGE_NAME").fill(spec.name);

  const includeForm = frame.locator("#P2501_INCLUDE_FORM");
  if ((await includeForm.count()) > 0) {
    await includeForm.setChecked(Boolean(spec.includeForm));
  }
  if (spec.includeForm && (await frame.locator("#P2501_FORM_PAGE_NAME").count()) > 0) {
    await frame.locator("#P2501_FORM_PAGE_NAME").fill(`Form ${spec.name}`);
  }

  if ((await frame.locator("#P2501_TABLE_OWNER").count()) > 0) {
    await frame.locator("#P2501_TABLE_OWNER").selectOption("OCI_DH").catch(() => null);
  }

  await frame.locator("#P2501_TABLE_NAME").fill(spec.source);
  await frame.locator("#P2501_TABLE_NAME").press("Tab").catch(() => null);
  await page.waitForTimeout(800);

  if ((await frame.locator("#P2501_PAGE_ICON").count()) > 0) {
    await frame.locator("#P2501_PAGE_ICON").fill(spec.icon);
  }

  const createButton = frame.locator("#CREATE");
  if (!(await createButton.isVisible().catch(() => false))) {
    await frame.locator("#NEXT").waitFor({ state: "visible", timeout: 30000 });
    await frame.locator("#NEXT").click();
    await page.waitForLoadState("networkidle", { timeout: 90000 }).catch(() => null);
    await page.waitForTimeout(2500);
    frame = page.frames().find((candidate) => /create-page/.test(candidate.url()) && candidate !== page.mainFrame()) || frame;
    if (spec.pk && (await frame.locator("#P2502_PK_COLUMN_1").count()) > 0) {
      await frame.locator("#P2502_PK_COLUMN_1").evaluate((select, pk) => {
        const option = Array.from(select.options).find((candidate) => candidate.textContent.trim().startsWith(`${pk} `));
        if (option) {
          select.value = option.value;
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }, spec.pk);
    }
  }

  if (!(await frame.locator("#CREATE").isVisible().catch(() => false))) {
    await dumpFrame(frame, `no-create-${spec.name.replace(/\W+/g, "-")}`);
  }
  const finalCreate = (await frame.locator("#CREATE").count()) > 0
    ? frame.locator("#CREATE")
    : frame.getByRole("button", { name: "Create Page" });
  await finalCreate.first().waitFor({ state: "visible", timeout: 30000 });
  await finalCreate.first().click();
  await page.waitForLoadState("networkidle", { timeout: 90000 }).catch(() => null);
  await page.waitForTimeout(5000);

  if ((await page.getByText("Error", { exact: false }).count()) > 0) {
    await snapshot(page, `create-error-${spec.name.replace(/\W+/g, "-")}`);
  }
}

async function main() {
  if (!gatewayPassword) {
    throw new Error("Set APEX_GATEWAY_PASSWORD before running this script.");
  }

  const browser = await chromium.launch({ headless: false, slowMo: 35 });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  await login(page);
  await openApp(page);

  for (const spec of pages) {
    await createPage(page, spec);
    await openApp(page);
  }

  await snapshot(page, "after-add-pages");
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
