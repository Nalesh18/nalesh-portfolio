/* oxlint-disable no-await-in-loop -- Each sequence exercises the same page and must run in order. */
import { expect, test as base, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { navItems } from "../src/data/navigation.ts";
import { personal } from "../src/data/personal.ts";
import { projects } from "../src/data/projects.ts";
import { skillCategories } from "../src/data/skills.ts";
import { certificates } from "../src/data/certificates.ts";

const test = base.extend<{ monitor: void }>({
  monitor: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("response", (response) => {
        if (response.status() >= 400) errors.push(response.url());
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

async function reduced(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toContainText(personal.name);
}

async function checkAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes[0]?.target, v.nodes[0]?.failureSummary])).toEqual([]);
}

test("keyboard, anchors, PDF and contact links with reduced motion", async ({ page }) => {
  await reduced(page);
  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to content")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  for (const { id } of navItems) {
    const link = page.locator(`nav a[href="#${id}"]`);
    await link.click();
    await expect(page).toHaveURL(new RegExp("#" + id + "$"));
    await expect(link).toHaveAttribute("aria-current", "location");
    await expect(page.locator("#" + id)).toBeInViewport();
  }
  await page.getByRole("link", { name: "Back to top", exact: true }).click();
  await expect(page.locator("h1")).toBeInViewport();
  const resume = page.locator("nav").getByRole("link", { name: "Resume" });
  await expect(page.locator("#hero").getByRole("link", { name: "Resume" })).toHaveAttribute(
    "href",
    personal.resumeUrl,
  );
  await expect(resume).toHaveAttribute("href", personal.resumeUrl);
  const pdf = await page.request.get(personal.resumeUrl);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 4).toString()).toBe("%PDF");
  for (const { url } of [personal.contact.github, personal.contact.linkedin]) {
    await expect(page.locator(`#contact a[href="${url}"]`)).toHaveCount(1);
  }
  expect(await page.locator("#certificate a").count()).toBe(certificates.filter((c) => c.url).length);
  expect(await page.locator("canvas").count()).toBe(0);
  expect(
    await page.evaluate(() =>
      performance.getEntriesByType("resource").some((r) => /Scene-/.test(r.name)),
    ),
  ).toBe(false);
});

test("menu closes on Escape and follows a selected destination", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await reduced(page);
  const toggle = page.locator('[aria-controls="nav-list"]');
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator("#nav-list a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(page.locator("#nav-list")).toBeHidden();
  await toggle.click();
  await page.getByRole("link", { name: "Skills" }).click();
  await expect(page.locator("#nav-list")).toBeHidden();
  await expect(page.locator("#skills")).toBeInViewport();
  for (const category of skillCategories) {
    await page.getByRole("button", { name: category.label }).click();
    await expect(page.locator("#skills li")).toHaveText(category.items);
  }
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(page.locator("#skills li")).toHaveCount(skillCategories.flatMap((c) => c.items).length);
});

test("all case studies, conditional links, diagrams and keyboard focus", async ({ page }) => {
  await reduced(page);
  await page.getByText("View Projects").click();
  for (const project of projects) {
    const trigger = page.getByRole("button", { name: new RegExp(project.name) });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const modal = page.getByRole("dialog", { name: project.name });
    await expect(modal).toBeVisible();
    await expect(modal.getByText(project.detail.problem)).toBeVisible();
    await expect(modal.locator("ol li")).toHaveCount(project.architecture?.length ?? 0);
    expect(
      await modal.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
    ).toEqual([project.github, project.live].filter(Boolean));
    await expect(modal.getByRole("button", { name: "Close project details" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(modal.getByRole("region", { name: "Project breakdown" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("invalid form focus and mailto handoff without invoking an external mail app", async ({ page }) => {
  await reduced(page);
  await page.evaluate(() => {
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.protocol === "mailto:") document.body.dataset.mailto = this.href;
      else click.call(this);
    };
  });
  await page.getByText("Contact Me").click();
  const submit = page.getByRole("button", { name: "Open email app" });
  await submit.click();
  await expect(page.locator("form [aria-invalid=true]")).toHaveCount(3);
  await expect(page.locator('[name="name"]')).toBeFocused();
  const message = "Hello & welcome!\nLet's discuss 3D + APIs.";
  await page.locator('[name="name"]').fill("Sam & Lee");
  await page.locator('[name="email"]').fill("sam+lee@example.com");
  await page.locator("textarea").fill(message);
  await submit.click();
  const href = await page.locator("body").getAttribute("data-mailto");
  const url = new URL(href!);
  expect(url.protocol + url.pathname).toBe("mailto:" + personal.contact.email);
  expect(url.searchParams.get("subject")).toBe("Portfolio enquiry from Sam & Lee");
  expect(url.searchParams.get("body")).toBe(message + "\n\n—\nSam & Lee\nsam+lee@example.com");
  await expect(page.locator("form a")).toHaveJSProperty("href", href!);
});

test("responsive content and navigation fit at all target widths", async ({ page }) => {
  await reduced(page);
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
      String(width),
    ).toBe(0);
    const clipped = await page
      .locator("nav, h1, h2, h3, p, a, button, dl, form, li")
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => {
            const rect = node.getBoundingClientRect();
            return (
              rect.width > 1 &&
              (rect.left < -1 || rect.right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 2)
            );
          })
          .map((node) => node.textContent?.slice(0, 50)),
      );
    expect(clipped, String(width)).toEqual([]);
    // WebKit on Windows excludes its scrollbar from media query widths.
    const desktop = await page.evaluate(() => matchMedia("(min-width: 64rem)").matches);
    await expect(page.locator("#nav-list")).toBeVisible({ visible: desktop });
    await expect(page.locator('[aria-controls="nav-list"]')).toBeVisible({ visible: !desktop });
  }
});

test("automated accessibility checks on main, dialog and mobile menu", async ({ page }) => {
  await reduced(page);
  await checkAxe(page);
  await page.locator(".project button").first().click();
  await checkAxe(page);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[aria-controls="nav-list"]').click();
  await checkAxe(page);
});

test("theme preference survives reload and light mode passes accessibility checks", async ({ page }) => {
  await reduced(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await checkAxe(page);
  await page.getByRole("button", { name: "Open email app" }).click();
  await checkAxe(page);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

async function openCore(page: Page) {
  const button = page.getByRole("button", { name: "Explore the 3D engineering core" });
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const stage = page.locator(".core-stage");
  await stage.scrollIntoViewIfNeeded();
  return stage;
}

for (const mode of ["absent", "null", "exception"]) {
  test("usable without WebGL — " + mode, async ({ page }) => {
    await page.addInitScript((failure) => {
      if (failure === "absent") {
        Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined });
        return;
      }
      const get = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        value(this: HTMLCanvasElement, name: string, options: unknown) {
          if (name === "webgl2") {
            if (failure === "exception") throw new Error("Simulated initialization failure");
            return null;
          }
          return Reflect.apply(get, this, [name, options]);
        },
      });
    }, mode);
    await page.goto("/");
    await openCore(page);
    await expect(page.locator(".core-poster")).toBeVisible();
    if (mode !== "absent") await expect(page.getByRole("status")).toContainText("unavailable");
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.getByText("View Projects").click();
    await expect(page.locator("#projects")).toBeInViewport();
  });
}

test("demand rendering, interaction, reduced-motion cleanup and context loss", async ({ page }) => {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    const draw = gl.drawArraysInstanced;
    gl.drawArraysInstanced = function (...args) {
      document.body.dataset.draws = String(Number(document.body.dataset.draws || 0) + 1);
      return draw.apply(this, args);
    };
    const remove = gl.deleteBuffer;
    gl.deleteBuffer = function (buffer) {
      document.body.dataset.disposed = "yes";
      return remove.call(this, buffer);
    };
  });
  await page.goto("/");
  const stage = await openCore(page);
  const canvas = page.locator(".live canvas");
  await expect(canvas).toHaveCount(1);
  const draws = () => page.locator("body").getAttribute("data-draws").then(Number);
  await page.mouse.move(2, 2);
  await expect.poll(draws).toBeGreaterThan(0);
  await expect.poll(async () => {
    const before = await draws();
    await page.waitForTimeout(250);
    return (await draws()) - before;
  }).toBe(0);
  const idle = await draws();
  await page.getByText("Explode view").click();
  await expect.poll(draws).toBeGreaterThan(idle);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => canvas.evaluate((el) => el.clientWidth - el.parentElement!.clientWidth))
    .toBe(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect
    .poll(() => canvas.evaluate((el) => el.clientWidth - el.parentElement!.clientWidth))
    .toBe(0);
  await page.getByText("Assemble", { exact: true }).click();
  await page.evaluate(() => document.querySelector("#skills")?.scrollIntoView({ behavior: "instant" }));
  await page.waitForTimeout(200);
  const paused = await draws();
  await page.waitForTimeout(250);
  expect(await draws()).toBe(paused);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("body")).toHaveAttribute("data-disposed", "yes");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await stage.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveCount(1);
  await canvas.evaluate((element: HTMLCanvasElement) =>
    element.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(),
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator(".core-poster")).toHaveCSS("opacity", "1");
  await expect(page.getByText("Contact Me")).toBeEnabled();
});

test("mobile defers WebGL until requested", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".core-stage")).toHaveCount(0);
  await openCore(page);
  await expect(page.getByText("Rotate", { exact: true })).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByText("Rotate", { exact: true }).click();
  await expect(page.locator(".live canvas")).toHaveCount(1);
  await page.getByRole("button", { name: "Explore the 3D engineering core" }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("direct fragment arrival, dialog scrolling and backdrop dismissal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#projects");
  await expect(page.locator("#projects-heading")).toBeInViewport();
  await page.locator(".project button").first().click();
  const scrollRegion = page.getByRole("region", { name: "Project breakdown" });
  await scrollRegion.focus();
  await page.keyboard.press("End");
  await expect.poll(() => scrollRegion.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("active navigation tracks rapid jumps, reflow and motion changes", async ({ page }) => {
  await page.goto("/#projects");
  const current = page.locator("nav [aria-current]");
  await expect(current).toHaveAttribute("href", "#projects");
  const jump = (id: string) =>
    page.evaluate(
      (target) => document.getElementById(target)!.scrollIntoView({ behavior: "instant" }),
      id,
    );
  await jump("hero");
  await expect(current).toHaveCount(0);
  await page.evaluate(() => {
    for (const id of ["contact", "hero", "projects", "about", "skills"]) {
      document.getElementById(id)!.scrollIntoView({ behavior: "instant" });
    }
  });
  await expect(current).toHaveAttribute("href", "#skills");
  await page.locator("#skills button").nth(1).click();
  await expect(current).toHaveAttribute("href", "#skills");
  await page.setViewportSize({ width: 1140, height: 780 });
  await jump("contact");
  await expect(current).toHaveAttribute("href", "#contact");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await jump("hero");
  await expect(current).toHaveCount(0);
});

test("native back and forward restore the reading position and current link", async ({ page }) => {
  await page.goto("/#about");
  const position = () => page.evaluate(() => Math.round(scrollY));
  await expect(page.locator("nav [aria-current]")).toHaveAttribute("href", "#about");
  const initial = await position();
  await page.locator('nav a[href="#projects"]').click();
  await expect
    .poll(() => page.locator("#projects").evaluate((el) => Math.round(el.getBoundingClientRect().top)))
    .toBeCloseTo(80, -1);
  await page.goBack();
  await expect.poll(position).toBeCloseTo(initial, -1);
  await expect(page.locator("nav [aria-current]")).toHaveAttribute("href", "#about");
  await page.goForward();
  await expect(page.locator("nav [aria-current]")).toHaveAttribute("href", "#projects");
});

test("phone menu can reverse mid-transition and survive orientation changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator('[aria-controls="nav-list"]');
  await toggle.click();
  await page.keyboard.press("Escape");
  await toggle.click();
  await expect(page.locator("#nav-list")).toHaveCSS("opacity", "1");
  await page.locator('#nav-list a[href="#skills"]').click();
  await expect(page.locator("#nav-list")).toBeHidden();
  await expect(page.locator("nav [aria-current]")).toHaveAttribute("href", "#skills");
  await page.setViewportSize({ width: 844, height: 390 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".project-gallery")).toHaveCSS("grid-template-columns", /^\d+(\.\d+)?px$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
