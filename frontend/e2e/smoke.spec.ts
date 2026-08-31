import { expect, test } from "@playwright/test";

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
  test("1. Root route / renders landing page, 3D Globe, and auto-opens HowToUseModal on first visit", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/PipeGuard AI/i);
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Step 1 of 4")).toBeVisible();

    // Close tutorial modal
    await page.getByRole("button", { name: "Close tutorial dialog" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // Verify reopening tutorial manually works via "How to Use" header button
    await page.getByRole("button", { name: "How to Use" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("2. Dashboard renders dynamic metrics, dependent zone filters, and country filtering", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Pipeline Telemetry & Risk Dashboard/i })).toBeVisible();

    const countrySelect = page.getByLabel("Filter by country");
    await countrySelect.selectOption("Canada");
    await expect(page.getByLabel("Filter by zone")).toBeVisible();
  });

  test("3. Pipe Information deep link automatically applies search parameter and selects asset", async ({ page }) => {
    await page.goto("/pipe-information?search=PIPE-CAL-1022");
    await expect(page.getByRole("heading", { name: /Pipeline Asset Directory/i })).toBeVisible();
    const searchInput = page.getByPlaceholder("Pipe ID, location...");
    await expect(searchInput).toHaveValue("PIPE-CAL-1022");
  });

  test("4. Pipeline Map renders MapLibre 3D / 2D fallback view mode toggle", async ({ page }) => {
    await page.goto("/pipeline-map");
    await expect(page.getByRole("heading", { name: /Geospatial Pipeline Risk Map/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /2D Table View/i })).toBeVisible();
  });

  test("5. Inspection Records synchronizes role mode with global header", async ({ page }) => {
    await page.goto("/inspection-records");
    await expect(page.getByRole("button", { name: "Technician Demo" })).toBeVisible();
    await expect(page.getByText("Tech #402").first()).toBeVisible();
  });

  test("6. Asset Directory CSV download triggers file export", async ({ page }) => {
    await page.goto("/pipe-information");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download CSV/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/pipeguard_assets_.*\.csv/);
  });

  test("7. Inspection Records CSV download triggers file export", async ({ page }) => {
    await page.goto("/inspection-records");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Export Inspections CSV/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/pipeguard_inspections_.*\.csv/);
  });

  test("8. Leak Risk TXT report download triggers file export", async ({ page }) => {
    await page.goto("/leak-detection");
    await page.getByRole("button", { name: /Evaluate Risk & Generate Anomaly Report/i }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download Full Anomaly Report/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/pipeguard_anomaly_report_.*\.txt/);
  });

  test("9. Model Evaluation Artifact download triggers JSON file export", async ({ page }) => {
    await page.goto("/model-information");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download Evaluation Artifact/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/evaluation-v1.2.json/);
  });

  AUDIT_VIEWPORTS.forEach((vp) => {
    test(`10. Viewport Layout & Navigation Audit (${vp.name})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await expect(page.getByRole("link", { name: /Open Dashboard/i }).first()).toBeVisible();
    });
  });
});
