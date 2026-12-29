import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const origin = "http://127.0.0.1:4174";
const server = spawn("npm", ["run", "preview", "--", "--host", "127.0.0.1", "--port", "4174", "--strictPort"], {
  stdio: "pipe",
  detached: true,
});
let serverError = "";
server.stderr.on("data", (data) => { serverError += data; });

function matchesTotal(status, n) {
  assert.match(status, new RegExp(`Session total: ${n} attempts?`));
}
async function statusText(page) {
  return page.locator(".va-status").first().innerText();
}
async function checkLayout(page, label) {
  const overflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
  assert.ok(overflow <= 4, `${label}: horizontal overflow of ${overflow}px`);
}

try {
  let ready = false;
  for (let i = 0; i < 50; i++) {
    if (server.exitCode !== null) throw new Error(`Preview server exited: ${serverError}`);
    try { if ((await fetch(origin)).ok) { ready = true; break; } } catch { /* starting */ }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready, `Preview never became ready: ${serverError}`);

  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
    headless: true,
    args: ["--no-sandbox"],
  });
  try {
    for (const viewport of [{ name: "Chromebook", width: 1366, height: 768 }, { name: "mobile", width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      try {
        await page.addInitScript(() => {
          Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { window.__lastCopiedPractice = text; } } });
        });
        const response = await page.goto(origin, { waitUntil: "networkidle" });
        assert.equal(response?.status(), 200);
        assert.equal(await page.locator("a[href='/vocabulary']").count() > 0, true, "Homepage must link to public vocabulary");
        const cta = page.getByRole("link", { name: "Play Vocabulary Arcade" });
        assert.ok(await cta.isVisible(), "Vocabulary Arcade needs a prominent public homepage entry point");
        await cta.click();
        assert.match(page.url(), /\/vocabulary\/arcade/);

        // Vocabulary hub must show the Arcade as a primary action without scrolling past content.
        await page.goto(`${origin}/vocabulary`, { waitUntil: "networkidle" });
        const topArcade = page.locator(".vocab-hero-main .vocab-arcade-cta");
        assert.equal(await topArcade.count(), 1, "Exactly one prominent Vocabulary Arcade action belongs in the hub hero");
        assert.ok(await topArcade.isVisible(), "Vocabulary Arcade action should be visible in the top section");
        const ctaBox = await topArcade.boundingBox();
        assert.ok(ctaBox && ctaBox.y < viewport.height, `${viewport.name}: Arcade button must begin within the initial viewport`);
        await checkLayout(page, viewport.name + " vocabulary hub");
        await topArcade.click();
        assert.equal(new URL(page.url()).pathname, "/vocabulary/arcade", "Hub Arcade action must open the game");
        matchesTotal(await statusText(page), 0);
        await page.getByRole("button", { name: /^Quick Quiz/ }).click();
        await page.getByRole("button", { name: "Q2" }).click();
        assert.equal(await page.locator(".va-card h2[tabindex='-1']").count(), 1, "Quiz question must be keyboard focusable");
        await page.locator(".va-option").first().click();
        assert.equal(await page.locator(".va-option").first().getAttribute("aria-pressed"), "true", "Answer selection must be announced");
        await page.getByRole("button", { name: "Check answer" }).click();
        assert.equal(await page.locator(".va-feedback").getAttribute("role"), "status");
        await page.waitForFunction(() => document.activeElement?.classList.contains("va-feedback"));
        matchesTotal(await statusText(page), 1);

        await page.getByRole("button", { name: /Choose another game \(keep session total\)/ }).click();
        matchesTotal(await statusText(page), 1);
        await page.getByRole("button", { name: /^Match Pairs/ }).click();
        await page.getByRole("button", { name: "Q2" }).click();
        matchesTotal(await statusText(page), 1);
        await page.locator(".va-pair-column").first().locator("button").first().click();
        await page.locator(".va-pair-column").nth(1).locator("button").first().click();
        matchesTotal(await statusText(page), 2);

        await page.getByRole("button", { name: /Choose another game \(keep session total\)/ }).click();
        await page.getByRole("button", { name: /^Mystery Word/ }).click();
        await page.getByRole("button", { name: "Q2" }).click();
        matchesTotal(await statusText(page), 2);
        await page.getByLabel("Your word or phrase").fill("a-nonexistent-answer-98765");
        await page.getByRole("button", { name: "Check guess" }).click();
        matchesTotal(await statusText(page), 3);

        await page.getByRole("button", { name: "Finish & show proof" }).click();
        const receipt = await page.locator(".va-proof").innerText();
        assert.match(receipt, /Session attempts:\s*3/);
        assert.match(receipt, /Quick Quiz 1/);
        assert.match(receipt, /Match Pairs 1/);
        assert.match(receipt, /Mystery Word 1/);
        await page.getByRole("button", { name: "Copy practice summary" }).click();
        assert.match(await page.locator(".va-proof [role='status']").innerText(), /copied/i);
        assert.match(await page.evaluate(() => window.__lastCopiedPractice), /Session attempts: 3/);
        await checkLayout(page, viewport.name + " receipt");

        await page.getByRole("button", { name: /Choose another game \(keep session total\)/ }).click();
        matchesTotal(await statusText(page), 3);
        await page.getByRole("button", { name: "View combined practice receipt" }).click();
        assert.match(await page.locator(".va-proof").innerText(), /Session attempts:\s*3/);
        await page.getByRole("button", { name: /^Quick Quiz/ }).click();
        await page.getByRole("button", { name: "Q2" }).click();
        matchesTotal(await statusText(page), 3);
        await page.getByRole("button", { name: "Start a new session" }).click();
        matchesTotal(await statusText(page), 0);
        await checkLayout(page, viewport.name + " new session");
        console.log(`${viewport.name}: homepage link, three-game cumulative count, combined receipt, reset and overflow passed`);

        // With a fixed shuffle, Q2 starts on "Interquartile range". Verify that
        // multiword answers show distinct blocks and hints retain phrase offsets.
        await page.addInitScript(() => { Math.random = () => 0.4; });
        await page.goto(`${origin}/vocabulary/arcade`, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: /^Mystery Word/ }).click();
        await page.getByRole("button", { name: "Q2" }).click();
        const mysteryWords = page.locator(".va-mystery-word");
        assert.equal(await mysteryWords.count(), 2, "Multiword mystery answer should have one block per word");
        assert.deepEqual(await mysteryWords.allTextContents(), ["_".repeat("Interquartile".length), "_".repeat("range".length)], "Word blocks must preserve each word's length");
        await page.evaluate(() => { Math.random = () => 0.9999; });
        await page.getByRole("button", { name: /Reveal a letter/ }).click();
        assert.deepEqual(await mysteryWords.allTextContents(), ["_".repeat("Interquartile".length), "____e"], "Hint should reveal a letter in the correct word block");
        await checkLayout(page, viewport.name + " multiword mystery");
        console.log(`${viewport.name}: separate mystery word blocks, letter hint offsets and responsive layout passed`);

        // Verify real student routes, including legacy hash-based quarter links.
        await page.goto(origin, { waitUntil: "networkidle" });
        await page.getByRole("link", { name: "Find AQR Resources" }).click();
        assert.equal(new URL(page.url()).pathname, "/resources", "Homepage resource link should open the finder");
        assert.ok(await page.getByRole("heading", { name: "AQR Resources", exact: true }).isVisible());
        assert.equal(await page.locator("main .aqr-resource-row").count(), 13, "Default resource directory has 13 useful entries");
        assert.equal(await page.locator("main a[href^='/classroom-posters']").count(), 1, "One poster collection entry only");
        assert.equal(await page.locator("main a[href='/data-detective']").count(), 0, "Retired lab is not discoverable");
        await page.getByRole("textbox", { name: "Search AQR resources" }).fill("Data Detective");
        assert.equal(await page.locator("main .aqr-resource-row").count(), 0, "Retired lab is absent from search");
        await page.getByRole("textbox", { name: "Search AQR resources" }).fill("posters");
        assert.equal(await page.locator("main .aqr-resource-row").count(), 1, "Poster search returns just the collection");
        assert.equal(await page.locator("main .aqr-resource-row").getAttribute("href"), "/classroom-posters");
        await page.getByRole("textbox", { name: "Search AQR resources" }).fill("");
        await page.getByRole("combobox", { name: "Filter resource type" }).selectOption("Poster collection");
        assert.equal(await page.locator("main .aqr-resource-row").count(), 1, "Poster type filter returns just the collection");
        await page.getByRole("combobox", { name: "Filter resource type" }).selectOption("all");
        await page.getByRole("textbox", { name: "Search AQR resources" }).fill("nothing-will-match-99999");
        assert.ok(await page.getByText("No resources match your search. Try different words or choose All resource types.").isVisible());
        await page.getByRole("textbox", { name: "Search AQR resources" }).fill("Student Guide");
        await page.getByRole("link", { name: /Student Guide.*Open resource/s }).click();
        assert.equal(new URL(page.url()).pathname, "/student-guide");
        assert.ok(await page.getByRole("link", { name: "Find it in the AQR Resource Finder" }).isVisible());
        await page.getByRole("link", { name: "Find it in the AQR Resource Finder" }).click();
        assert.equal(new URL(page.url()).pathname, "/resources");
        await page.goto(`${origin}/quarter-2`, { waitUntil: "networkidle" });
        await page.getByRole("link", { name: "Find AQR resources" }).click();
        assert.equal(new URL(page.url()).pathname, "/resources");
        await page.goto(`${origin}/quarter-2`, { waitUntil: "networkidle" });
        if (await page.getByRole("navigation", { name: "Quarter page navigation" }).getByRole("button", { name: /Menu/ }).isVisible()) await page.getByRole("navigation", { name: "Quarter page navigation" }).getByRole("button", { name: /Menu/ }).click();
        await page.getByRole("navigation", { name: "Quarter page navigation" }).getByRole("link", { name: "Course Overview" }).click();
        await page.waitForURL(/\/course-overview$/);
        assert.ok(await page.getByRole("heading", { name: "A clear look at how AQR is built." }).isVisible(), "Legacy quarter navigation must update actual page content");
        await page.goto(`${origin}/quarter-2`, { waitUntil: "networkidle" });
        // The brand is the single primary Home link on quarter pages.
        await page.locator(".quarter-brand").click();
        await page.waitForURL(new RegExp(origin.replaceAll(".", "\\.") + "/?$"));
        assert.ok(await page.getByRole("heading", { name: /Applied Quantitative Reasoning/i }).count() > 0);
        await checkLayout(page, viewport.name + " student navigation");
        assert.equal(await page.locator("main a[href='/data-detective']").count(), 0, "Homepage does not advertise retired lab");
        await page.goto(`${origin}/#/data-detective`, { waitUntil: "networkidle" });
        await page.waitForURL(`${origin}/resources`);
        assert.ok(await page.getByRole("heading", { name: "AQR Resources", exact: true }).isVisible());
        console.log(`${viewport.name}: student resource discovery, hidden lab, search empty state, and quarter navigation passed`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  try { process.kill(-server.pid); } catch { /* preview exited */ }
}
