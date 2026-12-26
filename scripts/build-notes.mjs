/**
 * Zero-dependency build script run automatically by GitHub Actions on push.
 * Scans notes/*.tex and notes/*.md and generates data/notes-manifest.js.
 * Strips personal watermarks automatically from embedded fallbacks.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const NOTES_DIR = path.join(ROOT, "notes");
const OUT_FILE = path.join(ROOT, "data", "notes-manifest.js");

function sanitizeTex(raw) {
  return String(raw)
    .replace(/\\usepackage(?:\[[^\]]*\])?\{draftwatermark\}\s*/g, "")
    .replace(/\\SetWatermark[A-Za-z]+\{[^}]*\}\s*/g, "")
    .replace(/\r\n/g, "\n");
}

function stripTexWrappers(str) {
  let out = str;
  for (let i = 0; i < 4; i++) {
    out = out.replace(/\\(?:textbf|textit|emph|underline|Huge|huge|LARGE|Large|large|text)\{([^{}]*)\}/g, "$1");
    out = out.replace(/\\(?:Huge|huge|LARGE|Large|large|bfseries|itshape)\b\s*/g, "");
  }
  return out.trim();
}

function inferSubject(courseCode, title = "", fallback = "Computer Science") {
  const combined = `${courseCode} ${title}`.toLowerCase();
  if (/physics|mechanics|momentum|thermodynamics/.test(combined)) return "Physics";
  if (/probabilit|statistic/.test(combined)) return "Probability & Statistics";
  if (/discrete/.test(combined)) return "Discrete Math & CS";
  if (/calculus|math|algebra/.test(combined)) return "Mathematics";
  if (!courseCode) return fallback;
  const prefix = courseCode.slice(0, 4).toUpperCase();
  const map = {
    MATH: "Mathematics",
    STAT: "Probability & Statistics",
    CSCI: "Computer Science",
    ENGG: "Engineering Math",
    ESTR: "Computer Science",
    SEEM: "Systems & AI",
    AIST: "AI & Agents",
    PHYS: "Physics"
  };
  return map[prefix] || fallback;
}

function parseTexMeta(raw, filename) {
  const sanitized = sanitizeTex(raw);
  const id = filename.replace(/\.tex$/i, "");

  // Optional magic comments at top of .tex:
  // % @term: Year 2
  // % @subject: Computer Science
  // % @status: polished
  // % @summary: Short description
  const getTag = (key) => {
    const m = sanitized.match(new RegExp(`^%\\s*@${key}\\s*:\\s*(.+)$`, "mi"));
    return m ? m[1].trim() : null;
  };

  let title = getTag("title") || id.replace(/[_-]+/g, " ");
  const centerMatch = sanitized.match(/\\begin\{center\}([\s\S]*?)\\end\{center\}/);
  if (!getTag("title") && centerMatch) {
    const candidate = stripTexWrappers(centerMatch[1]);
    if (candidate) title = candidate;
  }

  const codeMatch = (title + " " + id).match(/\b([A-Z]{4}\s?\d{4}[A-Z]?)\b/);
  const courseCode = getTag("course") || (codeMatch ? codeMatch[1].replace(/\s+/g, "") : "");
  const subject = getTag("subject") || inferSubject(courseCode, title, "Notes");
  const term = getTag("term") || (courseCode.includes("1") && /^.{4}1/.test(courseCode) ? "Year 1" : courseCode.includes("2") && /^.{4}2/.test(courseCode) ? "Year 2" : "Undergrad");
  const status = (getTag("status") || "draft").toLowerCase();

  // Extract topics from \section{...} or line-leading \textbf{...}
  const topics = [];
  const docMatch = sanitized.match(/\\begin\{document\}([\s\S]*?)\\end\{document\}/);
  const body = (docMatch ? docMatch[1] : sanitized).replace(/\\begin\{center\}[\s\S]*?\\end\{center\}/g, "");

  const secRegex = /\\section\*?\{([^}]+)\}/g;
  let m;
  while ((m = secRegex.exec(body)) !== null) {
    topics.push(stripTexWrappers(m[1]).replace(/\$/g, ""));
  }
  if (!topics.length) {
    const topicRegex = /^\\textbf\{([^}\n]+)\}\s*(?:\\\\)*\s*(?:\n|$)/gm;
    while ((m = topicRegex.exec(body)) !== null) {
      const t = stripTexWrappers(m[1]).replace(/\$/g, "").trim();
      if (t && t.length <= 80 && !topics.includes(t)) topics.push(t);
    }
  }

  const summary =
    getTag("summary") ||
    (topics.length
      ? `Covers ${topics.slice(0, 6).join(", ")}${topics.length > 6 ? ", and more" : ""}.`
      : "Undergraduate study notes written in LaTeX.");

  return {
    id,
    filename,
    path: `notes/${filename}`,
    format: "tex",
    courseCode,
    title,
    subject,
    term,
    status,
    summary,
    topics,
    fallbackContent: sanitized
  };
}

function parseMdMeta(raw, filename) {
  const clean = String(raw).replace(/\r\n/g, "\n");
  const id = filename.replace(/\.md$/i, "");
  const fm = {};
  let body = clean;

  const fmMatch = clean.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fmMatch) {
    for (const line of fmMatch[1].split("\n")) {
      const kv = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.+)$/);
      if (kv) fm[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, "");
    }
    body = clean.slice(fmMatch[0].length);
  }

  const h1 = body.match(/^#\s+(.+)$/m);
  const title = fm.title || (h1 ? h1[1].trim() : id.replace(/[_-]+/g, " "));
  const codeMatch = (title + " " + id).match(/\b([A-Z]{4}\s?\d{4}[A-Z]?)\b/);
  const courseCode = fm.course || (codeMatch ? codeMatch[1].replace(/\s+/g, "") : "");
  const subject = fm.subject || inferSubject(courseCode, title, "Computer Science");
  const term = fm.term || "Undergrad";
  const status = (fm.status || "draft").toLowerCase();

  const topics = [];
  const h2Regex = /^##\s+(.+)$/gm;
  let m;
  while ((m = h2Regex.exec(body)) !== null) {
    topics.push(m[1].trim());
  }

  const summary =
    fm.summary ||
    (topics.length
      ? `Covers ${topics.slice(0, 6).join(", ")}${topics.length > 6 ? ", and more" : ""}.`
      : "Undergraduate study notes written in Markdown.");

  return {
    id,
    filename,
    path: `notes/${filename}`,
    format: "md",
    courseCode,
    title,
    subject,
    term,
    status,
    summary,
    topics,
    fallbackContent: clean
  };
}

function main() {
  if (!fs.existsSync(NOTES_DIR)) {
    fs.mkdirSync(NOTES_DIR, { recursive: true });
  }

  const files = fs
    .readdirSync(NOTES_DIR)
    .filter((f) => /\.(tex|md)$/i.test(f))
    .sort((a, b) => a.localeCompare(b));

  const manifest = files.map((file) => {
    const raw = fs.readFileSync(path.join(NOTES_DIR, file), "utf8");
    return /\.md$/i.test(file) ? parseMdMeta(raw, file) : parseTexMeta(raw, file);
  });

  const banner =
    "/**\n * Auto-generated by scripts/build-notes.mjs (GitHub Actions).\n */\n\n";
  const output = `${banner}window.NOTES_MANIFEST = ${JSON.stringify(manifest, null, 2)};\n`;

  fs.writeFileSync(OUT_FILE, output, "utf8");
  console.log(`Indexed ${manifest.length} note(s) into data/notes-manifest.js`);
}

main();
