// Runs after `next build` in the GitHub Pages workflow.
// GitHub Pages can't redirect, so "/" gets a tiny page that sends visitors to /ne/.
import { writeFile } from "node:fs/promises";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const target = `${base}/ne/`;

await writeFile(
  "out/index.html",
  `<!DOCTYPE html>
<html lang="ne">
<head>
<meta charset="utf-8">
<title>Krishi Sansar Nepal</title>
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${target}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script>
</head>
<body><a href="${target}">कृषि संसार नेपाल</a></body>
</html>
`,
);
console.log(`out/index.html -> ${target}`);
