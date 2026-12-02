import { chromium } from "playwright";
import fs from "node:fs/promises";

const output = "docs/screenshots";
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle", timeout: 120000 });
await page.getByRole("heading", { name: "PriviaChat" }).waitFor({ state: "visible", timeout: 30000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: `${output}/01-priviachat-auth-screen.png`, fullPage: true });

await browser.close();
if (errors.length) {
  console.error("Browser page errors:", errors);
  process.exitCode = 1;
}
console.log(JSON.stringify({ screenshots: 1, pageErrors: errors }));
