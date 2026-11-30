// Makes the profile's terminal animation, assets/terminal.svg.
//   node tools/make-art.js
"use strict";
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "..", "assets");
fs.mkdirSync(out, { recursive: true });
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const MONO = "'Cascadia Code', 'Cascadia Mono', Consolas, 'SF Mono', Menlo, 'DejaVu Sans Mono', monospace";

// ---- Terminal: types four commands and prints their answers, then waits
// with a blinking cursor. Always dark, like a real terminal. 1000 × 360.
function terminal() {
  const C = { bg: "#0f141b", bar: "#1a212b", text: "#d7dee8", dim: "#7d8794", prompt: "#6cb4f5", path: "#9ad48d", ok: "#9ad48d", accent: "#f5c06c" };
  const steps = [
    { cmd: "whoami", out: [[["Joshua", C.text], [" · computer science student · South Africa", C.dim]]] },
    { cmd: "cat focus.txt", out: [[["Backend systems, game development and tools for learning Japanese", C.text]]] },
    { cmd: "ls ~/projects", out: [[["skoura/  ghostline/  game-ai-dodger/  japanese-hover-translator/", C.accent]]] },
    { cmd: "skoura --status", out: [[["✔ ", C.ok], ["0.1.0-alpha.1 is out", C.text], [" · JLPT N5 · 84 books · free for Windows", C.dim]]] }
  ];
  const x0 = 34, lineH = 30, charDelay = 0.055;
  let y = 96, t = 0.6;
  const lines = [];
  const prompt = (y, begin) => `<text x="${x0}" y="${y}" font-family="${MONO}" font-size="19" opacity="0">
      <set attributeName="opacity" to="1" begin="${begin.toFixed(2)}s" fill="freeze"/>
      <tspan fill="${C.prompt}" font-weight="700">joshua</tspan><tspan fill="${C.dim}">@</tspan><tspan fill="${C.path}">github</tspan><tspan fill="${C.dim}">:~$ </tspan>`;
  for (const step of steps) {
    // The prompt, then the command one character at a time.
    let row = prompt(y, t);
    t += 0.35;
    for (const ch of step.cmd) {
      row += `<tspan fill="${C.text}" opacity="0"><set attributeName="opacity" to="1" begin="${t.toFixed(2)}s" fill="freeze"/>${esc(ch)}</tspan>`;
      t += charDelay;
    }
    lines.push(row + "</text>");
    t += 0.35;
    y += lineH;
    for (const parts of step.out) {
      lines.push(`<text x="${x0}" y="${y}" font-family="${MONO}" font-size="19" opacity="0">
        <set attributeName="opacity" to="1" begin="${t.toFixed(2)}s" fill="freeze"/>
        ${parts.map(([text, color]) => `<tspan fill="${color}">${esc(text)}</tspan>`).join("")}
      </text>`);
      y += lineH;
    }
    t += 0.45;
    y += 6;
  }
  // The last prompt and a blinking cursor.
  lines.push(prompt(y, t) + `<tspan fill="${C.prompt}">▋<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" begin="${t.toFixed(2)}s" repeatCount="indefinite"/></tspan></text>`);
  const height = y + 34;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${height}" viewBox="0 0 1000 ${height}" role="img" aria-label="A terminal. whoami: Joshua, computer science student, South Africa. Focus: backend systems, game development and tools for learning Japanese. Projects: skoura, ghostline, game-ai-dodger, japanese-hover-translator. Skoura 0.1.0-alpha.1 is out.">
  <rect width="1000" height="${height}" rx="16" fill="${C.bg}"/>
  <path d="M0 16 a16 16 0 0 1 16 -16 h968 a16 16 0 0 1 16 16 v28 h-1000 z" fill="${C.bar}"/>
  <circle cx="30" cy="22" r="7" fill="#ff5f57"/><circle cx="54" cy="22" r="7" fill="#febc2e"/><circle cx="78" cy="22" r="7" fill="#28c840"/>
  <text x="500" y="28" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${C.dim}">joshua — about-me</text>
  ${lines.join("\n  ")}
</svg>`;
}

fs.writeFileSync(path.join(out, "terminal.svg"), terminal().trim() + "\n");
console.log("terminal written to", out);
