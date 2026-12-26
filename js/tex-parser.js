/**
 * ============================================================================
 *  LaTeX (.tex) & Markdown (.md) Note Parser + KaTeX Renderer
 *  - Strips personal watermarks / student IDs automatically
 *  - Supports Andy's full template_Eng macro library (\Eq, \Eqn, \t, \bf, \arr,
 *    \nab, \pmat, \mat, \R, \P, \E, \inf, \x, etc.) + per-file \def macros
 *  - Converts tabular, itemize/enumerate (with options), and bNiceMatrix
 *  - Gracefully badges TikZ diagrams, builds sticky TOC & Copy-LaTeX buttons
 * ============================================================================
 */

(function () {
  const DEFAULT_KATEX_MACROS = {
    "\\N": "\\mathbb{N}",
    "\\Z": "\\mathbb{Z}",
    "\\Q": "\\mathbb{Q}",
    "\\R": "\\mathbb{R}",
    "\\C": "\\mathbb{C}",
    "\\P": "\\mathbb{P}",
    "\\E": "\\mathbb{E}",
    "\\B": "\\mathbb{B}",
    "\\G": "\\Gamma",
    "\\a": "\\alpha",
    "\\b": "\\beta",
    "\\g": "\\gamma",
    "\\d": "\\delta",
    "\\e": "\\epsilon",
    "\\th": "\\theta",
    "\\o": "\\omega",
    "\\bu": "\\mathbf{u}",
    "\\bv": "\\mathbf{v}",
    "\\bw": "\\mathbf{w}",
    "\\iff": "\\Longleftrightarrow",
    "\\inj": "\\hookrightarrow",
    "\\surj": "\\twoheadrightarrow",
    "\\x": "\\times",
    "\\<": "\\langle",
    "\\>": "\\rangle",
    "\\l": "\\left",
    "\\r": "\\right",
    "\\inf": "\\infty",
    "\\nab": "\\nabla",
    "\\Span": "\\operatorname{span}",
    "\\rank": "\\operatorname{rank}",
    "\\im": "\\operatorname{Im}",
    "\\Col": "\\operatorname{Col}",
    "\\bf": "\\mathbf{#1}",
    "\\t": "\\text{#1}",
    "\\arr": "\\overset{\\rightharpoonup}{#1}"
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(text, usedSlugs) {
    const clean = text
      .replace(/\$[^$]*\$/g, "")
      .replace(/\\[a-zA-Z]+/g, "")
      .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-") || "section";

    let slug = clean;
    let i = 2;
    while (usedSlugs.has(slug)) {
      slug = `${clean}-${i++}`;
    }
    usedSlugs.add(slug);
    return slug;
  }

  /**
   * Strips watermark packages/commands so student IDs never leak publicly.
   */
  function sanitizeRawTex(raw) {
    return String(raw)
      .replace(/\\usepackage(?:\[[^\]]*\])?\{draftwatermark\}\s*/g, "")
      .replace(/\\SetWatermark[A-Za-z]+\{[^}]*\}\s*/g, "")
      .replace(/\r\n/g, "\n");
  }

  /**
   * Finds a balanced-brace command like \Cmd{ ... } and transforms its body.
   */
  function replaceBalancedCommand(input, cmdName, replacer) {
    const needle = "\\" + cmdName + "{";
    let result = "";
    let idx = 0;

    while (idx < input.length) {
      const pos = input.indexOf(needle, idx);
      if (pos === -1) {
        result += input.slice(idx);
        break;
      }

      // Prevent matching suffix of a longer command (e.g. \t inside \text or \left)
      const prevChar = pos > 0 ? input[pos - 1] : "";
      if (prevChar === "\\" || /[a-zA-Z]/.test(prevChar)) {
        result += input.slice(idx, pos + needle.length);
        idx = pos + needle.length;
        continue;
      }

      result += input.slice(idx, pos);
      let cursor = pos + needle.length;
      let depth = 1;

      while (cursor < input.length && depth > 0) {
        const ch = input[cursor];
        if (ch === "\\" && cursor + 1 < input.length) {
          cursor += 2;
          continue;
        }
        if (ch === "{") depth++;
        else if (ch === "}") depth--;
        cursor++;
      }

      const inner = input.slice(pos + needle.length, cursor - 1);
      result += replacer(inner);
      idx = cursor;
    }

    return result;
  }

  /**
   * Extracts custom zero-arg \def\Name{Body} macros from a file's preamble.
   */
  function extractPreambleMacros(preamble) {
    const macros = Object.assign({}, DEFAULT_KATEX_MACROS);
    const defRegex = /\\def(\\[a-zA-Z]+)\{([^{}]+)\}/g;
    let m;
    while ((m = defRegex.exec(preamble)) !== null) {
      const name = m[1];
      const val = m[2].trim();
      if (name !== "\\=" && !val.includes("circle")) {
        macros[name] = val;
      }
    }
    return macros;
  }

  /**
   * Normalizes LaTeX math constructs for KaTeX without touching source files.
   */
  function normalizeMathTex(tex) {
    let fixed = tex.trim();
    // Expand custom matrix macros
    fixed = replaceBalancedCommand(fixed, "pmat", (inner) => `\\begin{pmatrix}${inner}\\end{pmatrix}`);
    fixed = replaceBalancedCommand(fixed, "mat", (inner) => `\\begin{pmatrix}${inner}\\end{pmatrix}`);
    fixed = replaceBalancedCommand(fixed, "bmat", (inner) => `\\begin{bmatrix}${inner}\\end{bmatrix}`);
    fixed = replaceBalancedCommand(fixed, "vmat", (inner) => `\\begin{vmatrix}${inner}\\end{vmatrix}`);
    // Convert nicematrix bNiceMatrix / pNiceMatrix -> standard KaTeX bmatrix / pmatrix
    fixed = fixed.replace(/\\begin\{bNiceMatrix\}(?:\[[^\]]*\])?/g, "\\begin{bmatrix}");
    fixed = fixed.replace(/\\end\{bNiceMatrix\}/g, "\\end{bmatrix}");
    fixed = fixed.replace(/\\begin\{pNiceMatrix\}(?:\[[^\]]*\])?/g, "\\begin{pmatrix}");
    fixed = fixed.replace(/\\end\{pNiceMatrix\}/g, "\\end{pmatrix}");
    // Expand \t{...} -> \text{...} (nested safely)
    fixed = replaceBalancedCommand(fixed, "t", (inner) => `\\text{${inner}}`);
    // Fix \bf \nab -> \boldsymbol{\nabla}
    fixed = fixed.replace(/\\bf\s+\\nab\b/g, "\\boldsymbol{\\nabla}");
    // Fix \frac1ni -> \frac{1}{n}i
    fixed = fixed.replace(/\\frac1n(?=[a-zA-Z])/g, "\\frac{1}{n}");
    return fixed;
  }

  function renderMath(tex, displayMode, macros) {
    const cleanTex = normalizeMathTex(tex);
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        const rendered = window.katex.renderToString(cleanTex, {
          displayMode,
          throwOnError: false,
          strict: false,
          trust: false,
          macros: macros || DEFAULT_KATEX_MACROS
        });
        if (displayMode) {
          return `<div class="math-block" data-tex="${escapeHtml(cleanTex)}"><button type="button" class="math-copy-btn" data-copy-tex>Copy TeX</button>${rendered}</div>`;
        }
        return rendered;
      } catch (_err) {
        // Fall through to safe fallback
      }
    }
    if (displayMode) {
      return `<div class="math-block"><code>${escapeHtml(cleanTex)}</code></div>`;
    }
    return `<code>${escapeHtml(cleanTex)}</code>`;
  }

  function stripTexWrappers(str) {
    let out = str;
    for (let pass = 0; pass < 4; pass++) {
      out = out.replace(/\\(?:textbf|textit|emph|underline|Huge|huge|LARGE|Large|large|text)\{([^{}]*)\}/g, "$1");
      out = out.replace(/\\(?:Huge|huge|LARGE|Large|large|bfseries|itshape)\b\s*/g, "");
    }
    return out.trim();
  }

  /**
   * Parses a .tex document into { title, html, toc, sanitizedSource }.
   */
  function parseTex(rawContent, fallbackTitle) {
    const sanitizedSource = sanitizeRawTex(rawContent);
    let preamble = "";
    let body = sanitizedSource;

    const docMatch = body.match(/([\s\S]*?)\\begin\{document\}([\s\S]*?)\\end\{document\}/);
    if (docMatch) {
      preamble = docMatch[1];
      body = docMatch[2];
    }

    const macros = extractPreambleMacros(preamble);

    // Remove LaTeX single-line comments (not escaped \%)
    body = body.replace(/(^|[^\\])%[^\n]*/g, "$1");

    // Extract title from the FIRST centered block ONLY if it isn't a tabular/tikz block
    let extractedTitle = fallbackTitle || "Untitled Note";
    const firstCenter = body.match(/\\begin\{center\}([\s\S]*?)\\end\{center\}/);
    if (firstCenter && !/\\begin\{(?:tabular|tikzpicture)/.test(firstCenter[1])) {
      const candidate = stripTexWrappers(firstCenter[1]);
      if (candidate && candidate.length < 120) {
        extractedTitle = candidate;
        body = body.replace(firstCenter[0], "").trim();
      }
    }

    // Strip layout-only LaTeX directives
    body = body
      .replace(/\\(?:newpage|clearpage|noindent|large|Large|LARGE|huge|Huge|normalsize)\b/g, "")
      .replace(/\\(?:vspace|hspace)\*?\{[^}]*\}/g, "")
      .replace(/\\tabto\{[^}]*\}/g, " ")
      .replace(/\\begin\{center\}([\s\S]*?)\\end\{center\}/g, "$1");

    // Replace TikZ diagrams (including ones wrapped in \[ ... \] or \makecell{...})
    const specialTokens = [];
    const stashSpecial = (html) => {
      const id = specialTokens.length;
      specialTokens.push(html);
      return `@@SPEC_${id}@@`;
    };

    body = body.replace(
      /\\\[\s*\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}\s*\\\]/g,
      () => stashSpecial('<div class="tikz-placeholder">◇ TikZ Diagram (view sanitized .tex source to inspect)</div>')
    );
    body = body.replace(
      /\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g,
      () => stashSpecial('<div class="tikz-placeholder">◇ TikZ Diagram (view .tex source)</div>')
    );

    // Unwrap \makecell{...}
    body = replaceBalancedCommand(body, "makecell", (inner) => inner.trim());

    // Expand custom \Eq{...} and \Eqn{...}
    body = replaceBalancedCommand(body, "Eqn", (inner) => {
      const aligned = inner.replace(/\\=/g, "&=").trim();
      return `$$\n\\begin{aligned}\n${aligned}\n\\end{aligned}\n$$`;
    });
    body = replaceBalancedCommand(body, "Eq", (inner) => {
      const aligned = inner.replace(/\\=/g, "&=").trim();
      return `$$\n\\begin{aligned}\n${aligned}\n\\end{aligned}\n$$`;
    });

    // Convert standard align/align*/gather/equation environments into $$...$$
    body = body.replace(
      /\\begin\{(align\*?|gather\*?|equation\*?)\}([\s\S]*?)\\end\{\1\}/g,
      (_m, env, inner) => {
        const innerEnv = env.startsWith("align")
          ? `\\begin{aligned}\n${inner.trim()}\n\\end{aligned}`
          : env.startsWith("gather")
          ? `\\begin{gathered}\n${inner.trim()}\n\\end{gathered}`
          : inner.trim();
        return `$$\n${innerEnv}\n$$`;
      }
    );

    // Tokenize display math & inline math BEFORE parsing tables/lists/prose
    const mathTokens = [];
    const stashMath = (tex, displayMode) => {
      const id = mathTokens.length;
      mathTokens.push({ tex, displayMode });
      return `@@MATH_${id}@@`;
    };

    body = body.replace(/\$\$([\s\S]*?)\$\$/g, (_m, tex) => stashMath(tex, true));
    body = body.replace(/\\\[([\s\S]*?)\\\]/g, (_m, tex) => stashMath(tex, true));
    body = body.replace(/\\\(([\s\S]*?)\\\)/g, (_m, tex) => stashMath(tex, false));
    body = body.replace(/\$([^$\n]+?)\$/g, (_m, tex) => stashMath(tex, false));

    const restoreTokens = (html) =>
      html
        .replace(/@@MATH_(\d+)@@/g, (_m, idx) => {
          const tok = mathTokens[Number(idx)];
          return tok ? renderMath(tok.tex, tok.displayMode, macros) : "";
        })
        .replace(/@@SPEC_(\d+)@@/g, (_m, idx) => specialTokens[Number(idx)] || "");

    const formatInlineTex = (rawText) => {
      let s = escapeHtml(rawText);
      for (let i = 0; i < 3; i++) {
        s = s.replace(/\\textbf\{([^{}]*)\}/g, "<strong>$1</strong>");
        s = s.replace(/\\(?:textit|emph)\{([^{}]*)\}/g, "<em>$1</em>");
        s = s.replace(/\\underline\{([^{}]*)\}/g, "<u>$1</u>");
        s = s.replace(/\\texttt\{([^{}]*)\}/g, "<code>$1</code>");
      }
      s = s.replace(/\\\\\s*/g, "<br>");
      s = s.replace(/\\quad\b/g, "&emsp;").replace(/\\,/g, "&thinsp;");
      return restoreTokens(s);
    };

    // Convert \begin{tabular}{...} ... \end{tabular} into clean HTML tables
    body = body.replace(
      /\\begin\{tabular\}\{[^}]*\}([\s\S]*?)\\end\{tabular\}/g,
      (_m, tableInner) => {
        const cleaned = tableInner.replace(/\\hline\b/g, "").trim();
        const rows = cleaned
          .split(/\\\\/)
          .map((r) => r.trim())
          .filter(Boolean);
        const rowsHtml = rows
          .map((row) => {
            const cells = row.split("&").map((c) => `<td>${formatInlineTex(c.trim())}</td>`);
            return `<tr>${cells.join("")}</tr>`;
          })
          .join("");
        return `\n\n${stashSpecial(`<div class="note-table-wrap"><table class="note-table">${rowsHtml}</table></div>`)}\n\n`;
      }
    );

    // Convert \begin{itemize}[...] and \begin{enumerate}[...] into stashed HTML lists
    const renderMixedSegment = (segmentText) => {
      const pieces = segmentText.split(/(@@(?:MATH|SPEC)_\d+@@)/g);
      const out = [];
      let inlineBuf = "";

      const flushInline = () => {
        const cleaned = inlineBuf.replace(/^\s*(?:\\\\\s*)?/, "").replace(/(?:\\\\\s*)?\s*$/, "").trim();
        if (cleaned) {
          out.push(`<p>${formatInlineTex(cleaned)}</p>`);
        }
        inlineBuf = "";
      };

      for (const piece of pieces) {
        const mm = piece.match(/^@@MATH_(\d+)@@$/);
        if (mm) {
          const tok = mathTokens[Number(mm[1])];
          if (tok && tok.displayMode) {
            flushInline();
            out.push(renderMath(tok.tex, true, macros));
            continue;
          }
        }
        const sm = piece.match(/^@@SPEC_(\d+)@@$/);
        if (sm) {
          flushInline();
          out.push(specialTokens[Number(sm[1])] || "");
          continue;
        }
        inlineBuf += piece;
      }
      flushInline();
      return out.join("\n");
    };

    // Handle lists anywhere (including nested right after a heading)
    for (let pass = 0; pass < 3; pass++) {
      body = body.replace(
        /\\begin\{(itemize|enumerate)\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{\1\}/g,
        (_m, env, inner) => {
          const tag = env === "enumerate" ? "ol" : "ul";
          const items = inner
            .split(/\\item(?:\[[^\]]*\])?\b/)
            .map((x) => x.trim())
            .filter(Boolean);
          const listHtml = `<${tag}>${items
            .map((it) => `<li>${renderMixedSegment(it)}</li>`)
            .join("")}</${tag}>`;
          return `\n${stashSpecial(listHtml)}\n`;
        }
      );
    }

    // Ensure lines starting with \textbf{Topic} begin a new logical block
    body = body.replace(/([^\n])\n(?=\\textbf\{[^}\n]+\}\s*(?:\\\\)?\s*(?:\n|$))/g, "$1\n\n");

    const renderBlockWithCallouts = (text) => {
      const subParts = text.split(/\n(?=(?:Proof|Example)\s*:)/i);
      const out = [];
      for (const sub of subParts) {
        const trimmedSub = sub.trim();
        if (!trimmedSub) continue;
        const innerCallout = trimmedSub.match(/^(Proof|Example)\s*:([\s\S]*)$/i);
        if (innerCallout) {
          const kind = innerCallout[1].toLowerCase();
          const cls = kind === "example" ? "note-callout note-callout-example" : "note-callout";
          const label = kind === "proof" ? "Proof" : "Example";
          out.push(
            `<div class="${cls}"><div class="note-callout-label">${label}</div>${renderMixedSegment(innerCallout[2].trim())}</div>`
          );
        } else {
          out.push(renderMixedSegment(trimmedSub));
        }
      }
      return out.join("\n");
    };

    const toc = [];
    const usedSlugs = new Set();

    const rawBlocks = body
      .split(/\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);

    const htmlParts = [];

    for (let i = 0; i < rawBlocks.length; i++) {
      const block = rawBlocks[i];

      // Explicit \section / \subsection / \subsubsection
      const secMatch = block.match(/^\\(sub)*section\*?\{([^}]+)\}([\s\S]*)$/);
      if (secMatch) {
        const depth = secMatch[1] ? secMatch[1].length / 3 : 0;
        const headingText = secMatch[2].trim();
        const plainHeading = headingText.replace(/@@MATH_(\d+)@@/g, (_m, idx) => mathTokens[Number(idx)]?.tex || "");
        const slug = slugify(plainHeading, usedSlugs);
        if (depth === 0) {
          toc.push({ id: slug, text: plainHeading });
          htmlParts.push(`<h2 class="note-topic" id="${slug}">${formatInlineTex(headingText)}</h2>`);
        } else {
          htmlParts.push(`<h3 id="${slug}">${formatInlineTex(headingText)}</h3>`);
        }
        const rest = secMatch[3].trim();
        if (rest) htmlParts.push(renderBlockWithCallouts(rest));
        continue;
      }

      // Andy's signature topic pattern: block starting with \textbf{Topic Name}
      const topicMatch = block.match(/^\\textbf\{([^}\n]+)\}\s*(?:\\\\)*\s*([\s\S]*)$/);
      if (topicMatch && topicMatch[1].trim().length <= 80) {
        const rawHeading = topicMatch[1].trim();
        const plainHeading = rawHeading.replace(/@@MATH_(\d+)@@/g, (_m, idx) => mathTokens[Number(idx)]?.tex || "");
        const slug = slugify(plainHeading, usedSlugs);
        toc.push({ id: slug, text: plainHeading });
        htmlParts.push(`<h2 class="note-topic" id="${slug}">${formatInlineTex(rawHeading)}</h2>`);

        const rest = topicMatch[2].trim();
        if (rest) htmlParts.push(renderBlockWithCallouts(rest));
        continue;
      }

      htmlParts.push(renderBlockWithCallouts(block));
    }

    return {
      title: extractedTitle,
      html: htmlParts.join("\n"),
      toc,
      sanitizedSource
    };
  }

  /**
   * Parses a Markdown (.md) note with optional YAML frontmatter & LaTeX math.
   */
  function parseMarkdown(rawContent, fallbackTitle) {
    let text = String(rawContent).replace(/\r\n/g, "\n");
    let extractedTitle = fallbackTitle || "Untitled Note";

    const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n?/);
    if (fmMatch) {
      const titleLine = fmMatch[1].match(/^title\s*:\s*(.+)$/m);
      if (titleLine) extractedTitle = titleLine[1].trim().replace(/^["']|["']$/g, "");
      text = text.slice(fmMatch[0].length);
    }

    const codeTokens = [];
    text = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_m, lang, code) => {
      const id = codeTokens.length;
      codeTokens.push(`<pre><code class="lang-${escapeHtml(lang || "text")}">${escapeHtml(code.trimEnd())}</code></pre>`);
      return `\n@@CODE_${id}@@\n`;
    });

    const mathTokens = [];
    const stashMath = (tex, displayMode) => {
      const id = mathTokens.length;
      mathTokens.push({ tex, displayMode });
      return `@@MATH_${id}@@`;
    };
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_m, tex) => `\n${stashMath(tex, true)}\n`);
    text = text.replace(/\$([^$\n]+?)\$/g, (_m, tex) => stashMath(tex, false));

    const restoreTokens = (html) =>
      html
        .replace(/@@MATH_(\d+)@@/g, (_m, idx) => {
          const tok = mathTokens[Number(idx)];
          return tok ? renderMath(tok.tex, tok.displayMode, DEFAULT_KATEX_MACROS) : "";
        })
        .replace(/@@CODE_(\d+)@@/g, (_m, idx) => codeTokens[Number(idx)] || "");

    const formatInlineMd = (raw) => {
      let s = escapeHtml(raw);
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
      return restoreTokens(s);
    };

    const toc = [];
    const usedSlugs = new Set();
    const lines = text.split("\n");
    const htmlParts = [];
    let listBuffer = [];
    let listType = null;

    const flushList = () => {
      if (listBuffer.length) {
        htmlParts.push(`<${listType}>${listBuffer.map((li) => `<li>${formatInlineMd(li)}</li>`).join("")}</${listType}>`);
        listBuffer = [];
        listType = null;
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        flushList();
        continue;
      }
      if (/^@@(?:CODE|MATH)_\d+@@$/.test(trimmed)) {
        flushList();
        htmlParts.push(restoreTokens(trimmed));
        continue;
      }
      const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (hMatch) {
        flushList();
        const level = hMatch[1].length;
        const heading = hMatch[2].trim();
        if (level === 1 && extractedTitle === (fallbackTitle || "Untitled Note")) {
          extractedTitle = heading;
          continue;
        }
        const slug = slugify(heading, usedSlugs);
        if (level <= 2) {
          toc.push({ id: slug, text: heading });
          htmlParts.push(`<h2 class="note-topic" id="${slug}">${formatInlineMd(heading)}</h2>`);
        } else {
          htmlParts.push(`<h3 id="${slug}">${formatInlineMd(heading)}</h3>`);
        }
        continue;
      }
      const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
      if (ulMatch) {
        if (listType && listType !== "ul") flushList();
        listType = "ul";
        listBuffer.push(ulMatch[1]);
        continue;
      }
      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (listType && listType !== "ol") flushList();
        listType = "ol";
        listBuffer.push(olMatch[1]);
        continue;
      }
      const bqMatch = trimmed.match(/^>\s+(.+)$/);
      if (bqMatch) {
        flushList();
        htmlParts.push(`<blockquote>${formatInlineMd(bqMatch[1])}</blockquote>`);
        continue;
      }
      flushList();
      htmlParts.push(`<p>${formatInlineMd(trimmed)}</p>`);
    }
    flushList();

    return {
      title: extractedTitle,
      html: htmlParts.join("\n"),
      toc,
      sanitizedSource: rawContent
    };
  }

  window.NoteParser = {
    sanitizeRawTex,
    parseTex,
    parseMarkdown,
    parse(rawContent, format, fallbackTitle) {
      if (format === "md") return parseMarkdown(rawContent, fallbackTitle);
      return parseTex(rawContent, fallbackTitle);
    }
  };
})();
