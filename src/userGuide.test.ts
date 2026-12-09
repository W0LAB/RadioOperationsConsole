import { describe, expect, it } from "vitest";
import { TABS } from "./types";
import { ACTIVITY_TYPES } from "./activityTypes";

/**
 * Keeps the user guide (docs/guide/) in step with the app: a tab or an
 * activity type added without a word in the guide, or a guide link left
 * pointing nowhere, fails here. It can't tell whether the words are still
 * right, so a change in behaviour still needs its page read and updated by
 * hand (CONTRIBUTING.md, "Keep the user guide current").
 */
const GUIDE = "../docs/guide/";
// Every guide page's text, by path; and every file under docs/, to check links against.
const pages = import.meta.glob("../docs/guide/*.md", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;
const docFiles = new Set(Object.keys(import.meta.glob("../docs/**/*")));
const read = (name: string) => pages[GUIDE + name] ?? "";

/** `target` as a path from here, given the page it's linked from. */
function resolveFrom(page: string, target: string): string {
  const parts = page.split("/").slice(0, -1);
  for (const p of target.split("/")) {
    if (p === "..") parts.pop();
    else if (p !== ".") parts.push(p);
  }
  return parts.join("/");
}

describe("user guide", () => {
  it("is there", () => {
    expect(Object.keys(pages).length).toBeGreaterThan(1);
  });

  it("lists every tab in its tab table", () => {
    const index = read("README.md");
    for (const tab of TABS) {
      expect(index, `docs/guide/README.md has no row for the ${tab} tab`).toMatch(new RegExp(`^\\| ${tab} \\|`, "m"));
    }
  });

  it("describes every activity type", () => {
    const page = read("running-a-net.md");
    for (const t of ACTIVITY_TYPES) {
      expect(page, `docs/guide/running-a-net.md doesn't list the ${t.label} type`).toContain(`| ${t.label} |`);
    }
  });

  it("links every page from its contents", () => {
    const index = read("README.md");
    for (const path of Object.keys(pages)) {
      const name = path.slice(GUIDE.length);
      if (name !== "README.md") expect(index, `docs/guide/README.md doesn't link ${name}`).toContain(`](${name})`);
    }
  });

  it("has no broken links or images", () => {
    for (const [path, text] of Object.entries(pages)) {
      for (const m of text.matchAll(/\]\(([^)\s]+)\)|src="([^"]+)"/g)) {
        const target = m[1] ?? m[2];
        // Outside the docs folder (the repo's own files) can't be checked from here.
        if (/^(https?:|mailto:|#)/.test(target) || target.startsWith("../../")) continue;
        const file = resolveFrom(path, target.split("#")[0]);
        expect(docFiles.has(file), `${path} links to ${target}, which doesn't exist`).toBe(true);
      }
    }
  });
});
