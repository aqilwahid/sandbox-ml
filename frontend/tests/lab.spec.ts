import { test, expect } from "@playwright/test";
test.use({
  baseURL: "http://localhost:5173",
  channel: process.env.CI ? undefined : "chrome",
  viewport: { width: 1440, height: 900 },
});
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("/");
  await expect(page.locator(".graph circle")).toHaveCount(180);
});
test("chart edits recompute and persist with the original", async ({
  page,
}) => {
  const first = page.locator(".metrics h2").first();
  const before = await first.innerText();
  const box = (await page.locator(".graph circle").first().boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(box.x + 50, box.y + 36, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator(".source")).toContainText("v2");
  await expect(first).not.toHaveText(before);
  const after = await first.innerText();
  await page.getByText("Simpan", { exact: true }).click();
  await expect(page.getByText("Tersimpan")).toBeVisible();
  await page.reload();
  await page.getByText("Riwayat Eksperimen").click();
  await page.getByRole("button", { name: "Pulihkan", exact: true }).click();
  await expect(first).toHaveText(after);
  await page.locator(".tabs").getByText("Data").click();
  await page.getByText("Data asli").click();
  await page.getByText("Visualisasi", { exact: true }).click();
  await expect(first).toHaveText(before);
});
test("ten labs and localization", async ({ page }) => {
  await page.getByText("Ensiklopedia", { exact: true }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByText("Buka lab").nth(i).click();
    await expect(page.locator("section:not(.bank) > .metrics")).toBeVisible();
    if (i === 6) await expect(page.locator(".graph circle")).toHaveCount(48);
    if (i === 7)
      await expect(page.locator(".gridworld button")).toHaveCount(25);
    const sections = page.locator(".outcome h3");
    await expect(sections).toHaveText(["Kesimpulan", "Rekomendasi"]);
    const conclusion = await page.locator(".outcome p").first().innerText();
    expect(conclusion).toMatch(/\d/);
    await page.locator(".tabs").getByText("Kesimpulan").click();
    await expect(page.locator(".outcome p").first()).toHaveText(conclusion);
    await expect(sections).toHaveText(["Kesimpulan", "Rekomendasi"]);
    await page.getByText("Teori", { exact: true }).click();
    await expect(page.locator(".theory-diagram svg")).toBeVisible();
    await page.locator("nav").getByText("Ensiklopedia").click();
  }
  await page.getByText("ID", { exact: true }).click();
  await page.reload();
  await expect(page.getByText("Model settings", { exact: true })).toBeVisible();
});
test("summary reflects new parameters and hides stale conclusions", async ({
  page,
}) => {
  await page.locator(".tabs").getByText("Kesimpulan").click();
  const summary = page.locator(".outcome");
  await expect(summary).toContainText("3 kelompok");
  const k = page.locator('input[type="number"]').first();
  await k.fill("4");
  await expect(summary).toContainText("4 kelompok");
  await k.fill("15");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(summary).toHaveCount(0);
  await k.fill("3");
  await page.getByText("ID", { exact: true }).click();
  await expect(summary.locator("h3")).toHaveText([
    "Conclusion",
    "Recommendations",
  ]);
  await expect(summary).toContainText("3 groups");
});
test("upload, profile, edit, undo, train and reset", async ({ page }) => {
  await page.getByText("Studio Dataset", { exact: true }).click();
  const input = page.locator("input[type=file]");
  await input.setInputFiles({
    name: "sample.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "x,y\n1,2\n2,4\n3,6\n4,8\n5,10\n6,12\n7,14\n8,16\n9,18\n10,20",
    ),
  });
  await expect(page.locator(".dataset-story")).toHaveCount(0);
  await expect(page.getByText("10 baris · 2 kolom · 0 duplikat")).toBeVisible();
  const cell = page.getByLabel("x 1", { exact: true });
  await cell.fill("15");
  await cell.press("Enter");
  await page.getByTitle("Urungkan").click();
  await expect(cell).toHaveValue("1");
  await page.getByText("Linear Regression", { exact: true }).click();
  await expect(page.locator(".metrics h2").first()).toHaveText("0");
  await page.getByTitle("Kembalikan pengaturan awal").click();
  await expect(page.locator("section:not(.bank) > .metrics")).toBeVisible();
});
test("simulation playback and validation", async ({ page }) => {
  await page.getByTitle("Ulangi", { exact: true }).click();
  await expect(page.locator(".transport")).toContainText("Iterasi 0");
  await page.getByTitle("Langkah berikutnya").click();
  await expect(page.locator(".transport")).toContainText("Iterasi 1");
  await page.locator("input[type=number]").first().fill("12");
  await expect(page.getByRole("alert")).toContainText("Pengaturan tidak valid");
  await page.getByTitle("Kembalikan pengaturan awal").click();
  await expect(page.locator("section:not(.bank) > .metrics")).toBeVisible();
});

test("time range and a changed historical point", async ({ page }) => {
  await page.getByText("Time Series", { exact: true }).click();
  await page.getByText("Moving Average", { exact: true }).click();
  await expect(page.locator(".graph circle")).toHaveCount(48);
  await page.getByLabel(/Awal rentang/).press("ArrowRight");
  await expect(page.locator(".graph circle")).toHaveCount(47);
  const box = (await page.locator(".graph circle").last().boundingBox())!;
  const future = page.getByText(/Ramalan setelah/);
  const before = await future.innerText();
  await page.mouse.move(box.x + 4, box.y + 4);
  await page.mouse.down();
  await page.mouse.move(box.x + 4, box.y + 50, { steps: 4 });
  await page.mouse.up();
  await expect(future).not.toHaveText(before);
  await expect(page.locator(".source")).toContainText("v2");
});

test("classification, bank case and training accuracy", async ({ page }) => {
  await page.getByText("Supervised Learning", { exact: true }).click();
  await page.getByText("Klasifikasi", { exact: true }).click();
  await expect(page.locator(".compare h3")).toHaveCount(4);
  await page.getByText("Coba kasus Bank SulutGo").click();
  await expect(page.locator(".importance")).toHaveCount(6);
  await expect(page.locator(".bank")).toContainText("Simulasi pendidikan");
  await page.getByLabel("Wilayah pendampingan").selectOption("Gorontalo");
  await page.getByLabel(/Kuota pendampingan/).press("End");
  await expect(page.locator(".bank .metrics h2").nth(1)).toHaveText("0");
  await page.getByLabel("Wilayah pendampingan").selectOption("Sulawesi Utara");
  await expect(page.locator(".bank")).toContainText("Cakupan");
  await page.locator("nav").getByText("Logistic Regression").click();
  await expect(page.locator("h1")).toHaveText("Logistic Regression");
  await expect(page.locator(".bank")).toContainText("Ketepatan");
  await page.locator("nav").getByText("Deep Learning").click();
  await page.locator("nav").getByText("Multilayer Perceptron").click();
  await expect(page.getByTestId("accuracy-summary")).toContainText("Validasi");
  await expect(page.locator(".graph polyline")).toHaveCount(2);
  await page.getByRole("button", { name: "Loss", exact: true }).click();
  await expect(page.locator(".graph polyline")).toHaveCount(1);
  await page.getByRole("button", { name: "Akurasi", exact: true }).click();
  await expect(page.locator(".graph polyline")).toHaveCount(2);
  await expect(page.getByTestId("accuracy-summary")).toContainText(
    "Uji akhir (240)",
  );
});

test("dataset illustrations and Random Forest theory on a phone", async ({
  page,
}) => {
  await page.getByText("Studio Dataset", { exact: true }).click();
  const picker = page.getByLabel("Dataset", { exact: true });
  for (const name of [
    "iris",
    "wine",
    "bank",
    "diabetes",
    "digits",
    "houses",
    "sales",
    "breast_cancer",
    "blobs",
    "sulutgo",
  ]) {
    const previous = await page.locator(".dataset-story h3").innerText();
    await picker.selectOption(name);
    await expect(page.locator(".dataset-story h3")).not.toHaveText(previous);
    await expect(page.locator(".case-art figcaption strong")).toHaveText(
      /.{20,}/,
    );
    await page
      .locator(".case-art img")
      .evaluate((img: HTMLImageElement) => img.decode());
    if (name === "diabetes")
      await expect(page.locator(".case-art")).toContainText("satu tahun");
    if (name === "breast_cancer")
      await expect(page.locator(".case-art")).toContainText("jinak dan ganas");
  }
  await expect(page.locator(".dataset-story img")).toHaveJSProperty(
    "complete",
    true,
  );
  expect(
    await page
      .locator(".dataset-story img")
      .evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0);
  await page
    .locator("article")
    .getByText("Random Forest", { exact: true })
    .click();
  await page.getByText("Teori", { exact: true }).click();
  await expect(page.locator(".theory-diagram")).toContainText("Pohon 1");
  await page.getByText("ID", { exact: true }).click();
  await expect(page.locator(".theory-diagram")).toContainText("Tree 1");
  await page.setViewportSize({ width: 390, height: 850 });
  await page.locator(".shade").click({ position: { x: 360, y: 200 } });
  await expect(page.locator(".theory-diagram svg")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
test("Logistic Regression C in the controls, theory and glossary", async ({
  page,
}) => {
  await page
    .locator("nav")
    .getByText("Supervised Learning", { exact: true })
    .click();
  await page
    .locator("nav")
    .getByText("Logistic Regression", { exact: true })
    .click();
  const feedback = page.locator(".c-feedback");
  await expect(feedback).toContainText("Nilai bawaan");
  const slider = page.getByRole("slider", { name: "C (regularisasi)" });
  await slider.press("Home");
  await expect(feedback).toContainText("lebih kuat");
  await slider.press("End");
  await expect(feedback).toContainText("lebih lemah");
  await expect(page.locator(".metrics")).toBeVisible();
  await page.getByText("Teori", { exact: true }).click();
  await expect(page.locator("article")).toContainText(
    "kebalikan dari kekuatan regularisasi",
  );
  await page.locator("nav").getByText("Glosarium").click();
  const search = page.getByPlaceholder("Cari…");
  await search.fill("C");
  await expect(page.locator("article section").first()).toContainText(
    "C · Logistic Regression",
  );
  await search.fill("regularisasi");
  await expect(page.locator("article")).toContainText("C = 0,1");
  await page.getByText("ID", { exact: true }).click();
  await search.or(page.getByPlaceholder("Search…")).fill("Logistic Regression");
  await expect(page.locator("article")).toContainText(
    "inverse of regularization strength",
  );
});
