// Run: node --test   (no packages needed)
const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const pages = ["index.html", "about.html", "media.html", "FAQ.html", "contact.html"];

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const tags = (name) => html.match(new RegExp(`<${name}\\b[^>]*>`, "g")) || [];

  test(`${page}: every link and picture leads to a real file`, () => {
    for (const tag of [...tags("a"), ...tags("img")]) {
      const target = tag.match(/(?:href|src)="([^"]*)"/)?.[1];
      if (target === undefined || /^(https?:|tel:|mailto:)/.test(target) || /data-bs-toggle="modal"|id="modal/.test(tag)) continue;
      assert.notStrictEqual(target, "#", tag);
      assert.ok(fs.existsSync(path.join(root, decodeURI(target))), tag);
    }
  });

  test(`${page}: every embedded frame has a title`, () => {
    for (const tag of tags("iframe")) assert.match(tag, /title="[^"]+"/);
  });
}

test("every onclick calls a function that exists", () => {
  const scripts = fs.readdirSync(path.join(root, "js")).map((f) => fs.readFileSync(path.join(root, "js", f), "utf8")).join("\n");
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), "utf8");
    for (const [, name] of html.matchAll(/onclick="(\w+)\(/g)) assert.ok(scripts.includes(`function ${name}(`), `${page}: ${name}`);
  }
});

test("on a phone or tablet the last footer line stays above the badge Netlify adds", () => {
  const css = fs.readFileSync(path.join(root, "styles/main.css"), "utf8");
  assert.match(css, /@media \(max-width: 991\.98px\) \{\s*\.font-roboto-p-footer \{\s*padding-bottom: 5rem !important;/);
});
