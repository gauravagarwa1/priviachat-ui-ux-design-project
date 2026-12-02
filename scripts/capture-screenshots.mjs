import { chromium } from "playwright";
import fs from "node:fs/promises";

const output = "docs/screenshots";
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("#root > *", { state: "attached", timeout: 30000 });
await page.waitForTimeout(800);
const bodyText = await page.locator("body").innerText();
if (!bodyText.includes("PriviaChat")) {
  throw new Error(`PriviaChat UI did not render. Body text: ${bodyText.slice(0, 500)}. Browser errors: ${errors.join("; ")}`);
}
await page.screenshot({ path: `${output}/01-priviachat-auth-screen.png`, fullPage: true });

await browser.close();
console.log(JSON.stringify({ screenshots: 1, pageErrors: errors }));
