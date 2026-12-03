// Builds www/index.html for the iOS app: the same game as dist/transport-co.html, as a full page,
// with no web fonts (the app uses the system font, so it works offline) and the native bridge
// from src/app/native.ts. Then `npx cap sync ios` copies www/ into the Xcode project.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
execFileSync(process.execPath, [join(root, "scripts/build.mjs")], { stdio: "inherit" });
let html = readFileSync(join(root, "dist/transport-co.html"), "utf8");

const bridge = (await build({ entryPoints: [join(root, "src/app/native.ts")], bundle: true, format: "iife", write: false, minify: true, logLevel: "warning" })).outputFiles[0].text;

html = html.replace(/<link rel="preconnect"[^\n]*\n/, "").replace(/<link rel="stylesheet" href="https:\/\/fonts[^\n]*\n/, "");
if (/fonts\.googleapis/.test(html)) throw new Error("web font link left in the app build");
html = html.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', "");
const start = "<script>\n(function(){";
if (!html.includes(start) || !html.includes("boot();\n})();")) throw new Error("game script markers not found");
html = html.replace(start, "<script>" + bridge + "</script>\n" + start).replace("boot();\n})();", "window.__ttReady.then(boot);\n})();");
const cut = html.indexOf("</style>") + "</style>".length;
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="theme-color" content="#203018">
<meta name="format-detection" content="telephone=no">
${html.slice(0, cut)}
</head>
<body>
${html.slice(cut)}
</body>
</html>
`;
mkdirSync(join(root, "www"), { recursive: true });
writeFileSync(join(root, "www/index.html"), page);
console.log("www/index.html", (page.length / 1024).toFixed(0) + " KB");
