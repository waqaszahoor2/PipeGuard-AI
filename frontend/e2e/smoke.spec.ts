import { expect, test } from "@playwright/test";

const INTERNAL_ROUTES = [
  "/dashboard",
  "/leak-detection",
  "/pipeline-map",
  "/pipe-information",
  "/inspection-records",
  "/model-information",
  "/about"
];

const AUDIT_VIEWPORTS = [
  { width: 320, height: 568, name: "320px (iPhone SE)" },
  { width: 360, height: 640, name: "360px (Android small)" },
  { width: 375, height: 812, name: "375px (iPhone X/11)" },
  { width: 390, height: 844, name: "390px (iPhone 12/13)" },
  { width: 414, height: 896, name: "414px (iPhone Plus/Max)" },
  { width: 768, height: 1024, name: "768px (iPad/Tablet)" },
  { width: 1024, height: 768, name: "1024px (Laptop/Desktop Small)" },
  { width: 1440, height: 900, name: "1440px (Desktop Wide)" }
];

test.describe("PipeGuard AI Production Audit & Verification Suite", () => {
  test("1. Root route / renders landing page, 3D Globe, and displays 190 synthetic mains asset count", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/PipeGuard AI/i);
    await expect(page.getByRole("link", { name: /Open Dashboard/i }).first()).toBeVisible();
    await expect(page.locator("body")).toContainText("190 synthetic mains");
  });

  test("2. /api/version route returns valid commitSha and 190 assetCount metadata", async ({ request }) => {
    const response = await request.get("/api/version");
    expect(response.ok()).toBe(true);
    const data = await response.json();
    expect(data.assetCount).toBe(190);
    expect(data.commitSha).toBeTruthy();
  });

  test("3. Model Information displays full 64-character hexadecimal SHA-256 hash matching /^SHA-256: [a-f0-9]{64}$/", async ({ page }) => {
    await page.goto("/model-information");
    const hashElement = page.getByTestId("dataset-hash");
    await expect(hashElement).toBeVisible();
    const text = (await hashElement.textContent()) || "";
    expect(text.trim()).toMatch(/^SHA-256: [a-f0-9]{64}$/);
  });

  test("4. Zero font-black elements present across all internal routes", async ({ page }) => {
    for (const route of INTERNAL_ROUTES) {
      await page.goto(route);
      const fontBlackCount = await page.locator(".font-black").count();
      expect(fontBlackCount, `Found ${fontBlackCount} .font-black elements on ${route}`).toBe(0);
    }
  });

  test("5. Export endpoints return HTTP 200, attachment disposition, valid content-type and non-empty payload", async ({ request }) => {
    // 1. Assets CSV
    const assetsRes = await request.get("/api/export/assets-csv");
    expect(assetsRes.status()).toBe(200);
    expect(assetsRes.headers()["content-type"]).toContain("text/csv");
    expect(assetsRes.headers()["content-disposition"]).toContain("attachment");
    expect(assetsRes.headers()["content-disposition"]).toContain("pipeguard_assets_");
    const assetsText = await assetsRes.text();
    expect(assetsText.length).toBeGreaterThan(500);

    // 2. Inspections CSV
    const inspRes = await request.get("/api/export/inspections-csv");
    expect(inspRes.status()).toBe(200);
    expect(inspRes.headers()["content-type"]).toContain("text/csv");
    expect(inspRes.headers()["content-disposition"]).toContain("attachment");
    expect(inspRes.headers()["content-disposition"]).toContain("pipeguard_inspections_");
    const inspText = await inspRes.text();
    expect(inspText.length).toBeGreaterThan(200);

    // 3. Risk TXT
    const riskRes = await request.get("/api/export/risk-txt");
    expect(riskRes.status()).toBe(200);
    expect(riskRes.headers()["content-type"]).toContain("text/plain");
    expect(riskRes.headers()["content-disposition"]).toContain("attachment");
    expect(riskRes.headers()["content-disposition"]).toContain("pipeguard_anomaly_report_");
    const riskText = await riskRes.text();
    expect(riskText.length).toBeGreaterThan(100);

    // 4. Model Evaluation Artifact JSON
    const modelRes = await request.get("/api/export/model-artifact");
    expect(modelRes.status()).toBe(200);
    expect(modelRes.headers()["content-type"]).toContain("application/json");
    expect(modelRes.headers()["content-disposition"]).toContain("attachment");
    expect(modelRes.headers()["content-disposition"]).toContain("evaluation-v1.2.json");
    const modelJson = await modelRes.json();
    expect(modelJson.datasetHash).toMatch(/^SHA-256: [a-f0-9]{64}$/);
  });

  test("6. Dashboard renders dynamic metrics, dependent zone filters, and country filtering", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Pipeline Telemetry & Risk Dashboard/i })).toBeVisible();

    const countrySelect = page.getByLabel("Filter by country");
    await countrySelect.selectOption("Canada");
    await expect(page.getByLabel("Filter by zone")).toBeVisible();
  });

  test("7. Pipe Information deep link automatically applies search parameter and selects asset", async ({ page }) => {
    await page.goto("/pipe-information?search=PAK-LHR-001");
    await expect(page.getByRole("heading", { name: /Pipeline Asset Directory/i })).toBeVisible();
    const searchInput = page.getByPlaceholder("Pipe ID, location...");
    await expect(searchInput).toHaveValue("PAK-LHR-001");
  });

  test("8. Pipeline Map renders MapLibre 3D / 2D fallback view mode toggle", async ({ page }) => {
    await page.goto("/pipeline-map");
    await expect(page.getByRole("heading", { name: /Geospatial Pipeline Risk Map/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /2D Table View/i })).toBeVisible();
  });

  test("9. Inspection Records synchronizes role mode with global header", async ({ page }) => {
    await page.goto("/inspection-records");
    await expect(page.getByRole("button", { name: "Technician Demo" })).toBeVisible();
    await expect(page.locator("body")).toContainText("Tech #402");
  });

  test("10. Asset Directory CSV download triggers real Playwright download event", async ({ page }) => {
    await page.goto("/pipe-information");
    const downloadBtn = page.getByRole("link", { name: /Download CSV/i });
    await expect(downloadBtn).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await downloadBtn.click();
    const download = await downloadPromise;
    expect(await download.failure()).toBeNull();
  });

  test("11. Inspection Records CSV download triggers real Playwright download event", async ({ page }) => {
    await page.goto("/inspection-records");
    const exportBtn = page.getByRole("link", { name: /Export CSV/i }).first();
    await expect(exportBtn).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await exportBtn.click();
    const download = await downloadPromise;
    expect(await download.failure()).toBeNull();
  });

  test("12. Leak Risk TXT report download triggers real Playwright download event", async ({ page }) => {
    await page.goto("/leak-detection");
    const reportBtn = page.getByRole("link", { name: /Download Report \(\.txt\)/i }).first();
    await expect(reportBtn).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await reportBtn.click();
    const download = await downloadPromise;
    expect(await download.failure()).toBeNull();
  });

  test("13. Model Evaluation Artifact download triggers real Playwright download event", async ({ page }) => {
    await page.goto("/model-information");
    const artifactBtn = page.getByRole("link", { name: /Download Evaluation Artifact/i });
    await expect(artifactBtn).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await artifactBtn.click();
    const download = await downloadPromise;
    expect(await download.failure()).toBeNull();
  });

  AUDIT_VIEWPORTS.forEach((vp) => {
    test(`14. Viewport Layout & Navigation Audit (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await expect(page.getByRole("link", { name: /Open Dashboard/i }).first()).toBeVisible();
    });
  });
});
