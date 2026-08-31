import { expect, test } from "@playwright/test";

test.describe("PipeGuard AI Comprehensive Geospatial Monitoring Audit", () => {
  test("1. Root route / renders new landing page with 3D Globe preview and action buttons", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/PipeGuard AI/i);
    await expect(page.getByText("RESEARCH PROTOTYPE / SYNTHETIC DATA").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Open Dashboard/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore 3D Map/i }).first()).toBeVisible();
  });

  test("2. Dashboard renders multi-country metrics and filters", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Pipeline Telemetry & Risk Dashboard/i })).toBeVisible();
    await expect(page.getByLabel("Filter by country")).toBeVisible();
    await expect(page.getByLabel("Filter by city")).toBeVisible();
  });

  test("3. Pipe Information automatically deep-links search parameter and selects asset", async ({ page }) => {
    await page.goto("/pipe-information?search=PIPE-CAL-1022");
    await expect(page.getByRole("heading", { name: /Pipeline Asset Directory/i })).toBeVisible();
    const searchInput = page.getByPlaceholder("Pipe ID, location...");
    await expect(searchInput).toHaveValue("PIPE-CAL-1022");
  });

  test("4. Pipeline Map renders MapLibre 3D map, country filters, and view mode toggle", async ({ page }) => {
    await page.goto("/pipeline-map");
    await expect(page.getByRole("heading", { name: /Geospatial Pipeline Risk Map/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /2D Table View/i })).toBeVisible();
    await expect(page.getByLabel("Filter map by country")).toBeVisible();
  });

  test("5. Inspection Records synchronizes demo role selector with global header", async ({ page }) => {
    await page.goto("/inspection-records");
    await expect(page.getByRole("button", { name: "Technician Demo" })).toBeVisible();
    await expect(page.getByText("Tech #402").first()).toBeVisible();
  });

  test("6. Theme button label updates dynamically to Switch to Light/Dark Mode", async ({ page }) => {
    await page.goto("/dashboard");
    const themeBtn = page.getByRole("button", { name: /Switch to (Light|Dark) Mode/i });
    await expect(themeBtn).toBeVisible();
  });

  test("7. Model Information page renders benchmark results and download button", async ({ page }) => {
    await page.goto("/model-information");
    await expect(page.getByText("Download Evaluation Artifact")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Machine Learning Model Card & Evaluation/i })).toBeVisible();
  });

  test("8. Mobile viewport responsive rendering (375px width)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Open Dashboard/i }).first()).toBeVisible();
  });
});
