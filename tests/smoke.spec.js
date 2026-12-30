const { test, expect } = require("@playwright/test");

async function flyAndLand(page) {
  await page.evaluate(() => window.__LUNAR__.launch(1));
  await expect.poll(async () => page.evaluate(() => window.__LUNAR__.getState().phase)).toBe("flight");

  const result = await page.evaluate(async () => {
    const api = window.__LUNAR__;
    const start = performance.now();
    let airborne = false;
    let ranged = false;
    while (performance.now() - start < 28000) {
      const state = api.getState();
      if (state.phase !== "flight" || !state.flight) {
        return { phase: state.phase, location: state.locationName, hull: state.hull };
      }
      const f = state.flight;
      if (!f.landed) airborne = true;
      if (f.x > 280) ranged = true;
      const origin = f.pads[0];
      const input = { up: false, down: false, left: false, right: false, fire: false };
      if (!ranged) {
        if (f.landed) input.up = true;
        else {
          input.right = f.vx < 55;
          if (f.vy > 16 || f.groundDist < 30) input.up = true;
          if (f.x > 220) input.fire = true;
        }
      } else {
        const dx = origin.cx - f.x;
        if (f.landed) {
          api.clearInput();
          return { phase: state.phase, location: state.locationName, hull: state.hull, airborne, ranged };
        }
        if (dx < -18) input.left = f.vx > -42;
        else if (dx > 18) input.right = f.vx < 42;
        else if (Math.abs(f.vx) > 18) {
          if (f.vx > 0) input.left = true;
          else input.right = true;
        }
        if (Math.abs(dx) > 50) {
          if (f.vy > 18 || f.groundDist < 28) input.up = true;
        } else if (f.vy > 26) input.up = true;
        else if (f.vy < 6 && f.groundDist > 16) input.down = true;
        if (f.x > 180) input.fire = true;
      }
      for (const h of f.hazards || []) {
        if (Math.abs(h.x - f.x) < 46 && Math.abs(h.y - f.y) < 34) input.up = true;
      }
      api.setInput(input);
      await new Promise((r) => setTimeout(r, 40));
    }
    api.clearInput();
    const end = api.getState();
    return {
      timeout: true,
      phase: end.phase,
      location: end.locationName,
      flight: end.flight && { x: end.flight.x, landed: end.flight.landed, dying: end.flight.dying },
      airborne,
      ranged
    };
  });

  expect(result.timeout, JSON.stringify(result)).toBeFalsy();
  expect(result.airborne || result.phase === "hub").toBeTruthy();
  await expect.poll(async () => page.evaluate(() => window.__LUNAR__.getState().phase), { timeout: 8000 }).toBe("hub");
  const docked = await page.evaluate(() => window.__LUNAR__.getState());
  expect(docked.locationName).toBe("Tranquility");
}

test("starts, flies, and lands with no console errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /LUNAR/i })).toBeVisible();
  await expect(page.locator("#btn-start")).toBeVisible();
  await expect(page.locator("#btn-howto-open")).toBeVisible();

  await page.locator("#btn-start").click();
  const howto = page.locator("#howto");
  if (await howto.isVisible()) {
    await page.locator("#btn-howto-skip").click();
  }
  await expect(page.locator("#view-hub")).toBeVisible();
  await expect(page.locator("[data-launch]").first()).toBeVisible();

  const launchBox = await page.locator("[data-launch]").first().boundingBox();
  expect(launchBox.height).toBeGreaterThanOrEqual(44);

  await flyAndLand(page);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("flies into the altitude danger band, sees the warning, and survives", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/");
  await page.locator("#btn-start").click();
  if (await page.locator("#howto").isVisible()) await page.locator("#btn-howto-skip").click();
  await page.evaluate(() => {
    window.__LUNAR__.setDiff("easy");
    window.__LUNAR__.launch(1);
  });
  await expect(page.locator("#view-flight")).toBeVisible();

  const warned = await page.evaluate(async () => {
    const api = window.__LUNAR__;
    const start = performance.now();
    let sawDanger = false;
    let sawWarn = false;
    while (performance.now() - start < 8000) {
      const state = api.getState();
      if (state.phase !== "flight" || !state.flight) break;
      const f = state.flight;
      if (f.landed) api.setInput({ up: true });
      else api.setInput({ up: true, right: f.vx < 20 });
      if (f.inDanger) sawDanger = true;
      const hud = document.getElementById("h-alt");
      const banner = document.getElementById("h-banner");
      if ((hud && /ALT /.test(hud.textContent) && hud.textContent !== "ALT OK") || (banner && !banner.hidden && /ALTITUDE DANGER/.test(banner.textContent))) {
        sawWarn = true;
      }
      if (sawDanger && sawWarn && f.altT > 0.4) {
        api.setInput({ down: true });
        await new Promise((r) => setTimeout(r, 700));
        api.clearInput();
        const after = api.getState();
        return {
          sawDanger,
          sawWarn,
          hull: after.hull,
          dying: after.flight ? after.flight.dying : 0,
          phase: after.phase,
          inDanger: after.flight ? after.flight.inDanger : false
        };
      }
      await new Promise((r) => setTimeout(r, 40));
    }
    api.clearInput();
    const end = api.getState();
    return { timeout: true, sawDanger, sawWarn, hull: end.hull, phase: end.phase };
  });

  expect(warned.timeout, JSON.stringify(warned)).toBeFalsy();
  expect(warned.sawDanger).toBeTruthy();
  expect(warned.sawWarn).toBeTruthy();
  expect(warned.hull).toBeGreaterThan(0);
  expect(warned.dying || 0).toBe(0);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("pause, resume, and phone-sized header buttons", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/");
  await page.locator("#btn-start").click();
  if (await page.locator("#howto").isVisible()) await page.locator("#btn-howto-skip").click();
  await page.evaluate(() => window.__LUNAR__.launch(1));
  await expect(page.locator("#view-flight")).toBeVisible();

  for (const id of ["#btn-visual", "#btn-quality", "#btn-diff", "#btn-mute", "#btn-pause", "#btn-new"]) {
    const box = await page.locator(id).boundingBox();
    expect(box.height, id).toBeGreaterThanOrEqual(44);
    expect(box.width, id).toBeGreaterThanOrEqual(44);
  }

  await page.locator("#btn-pause").click();
  await expect(page.locator("#pause-layer")).toBeVisible();
  await expect(page.locator("#btn-resume")).toBeVisible();
  const resume = await page.locator("#btn-resume").boundingBox();
  expect(resume.height).toBeGreaterThanOrEqual(44);
  await page.locator("#btn-resume").click();
  await expect(page.locator("#pause-layer")).toBeHidden();
  expect(errors, errors.join("\n")).toEqual([]);
});
