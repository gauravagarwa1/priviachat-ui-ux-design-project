import { chromium } from "playwright";
import fs from "node:fs/promises";

const output = "docs/screenshots";
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const base = "http://127.0.0.1:5173";

await page.goto(base, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: `${output}/01-priviachat-auth-screen.png`, fullPage: true });

const phoneInput = page.locator("form input").first();
await phoneInput.waitFor({ state: "visible", timeout: 30000 });
await phoneInput.fill("4155550100");
await page.locator("form button[type=submit]").first().click();
const otpInput = page.locator('input[placeholder="000000"]');
await otpInput.waitFor({ state: "visible", timeout: 30000 });
await page.waitForTimeout(300);
await page.screenshot({ path: `${output}/02-demo-otp-screen.png`, fullPage: true });

await otpInput.fill("123456");
await page.locator("form button[type=submit]").last().click();
await page.waitForURL("**/chats", { timeout: 30000 });
await page.waitForTimeout(800);
await page.screenshot({ path: `${output}/03-chat-list-demo.png`, fullPage: true });

await browser.close();
console.log(JSON.stringify({ screenshots: 3, pageErrors: errors }));
