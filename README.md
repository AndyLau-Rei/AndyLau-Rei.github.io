<<<<<<< HEAD
# Andy Lau — Personal Academic Webpage (`andylau-rei.github.io`)

A zero-build personal academic homepage and undergraduate digital garden for **Andy Lau** (Computer Science, LLM Agents @ The Chinese University of Hong Kong).

Built with pure HTML, CSS, JavaScript, and KaTeX — **no Node.js or build tools required on your PC**.

---

## 1. Preview Locally Right Now

You can double-click `index.html` directly in Windows File Explorer to open it in your browser!
Everything (including `MATH1510 Calculus for Engineer` math rendering, dark/light mode, EN/简体中文 toggle, and `Ctrl+K` command palette) works offline too.

---

## 2. How to Edit Your Personal Info (Just 1 File!)

Open **`data/site-data.js`** in VS Code or Notepad:

- **Email**: Change `emailUser` and `emailDomain` near the top of `profile`.
- **Avatar**: By default it auto-loads your GitHub avatar (`https://github.com/andylau-rei.png`). To use a custom photo, put it at `assets/avatar.jpg` and set `avatarUrl: "assets/avatar.jpg"`.
- **Bio & Interests**: Edit `profile.bio` and `profile.interests` (`en` for English, `zh` for 简体中文).
- **Projects & Research**: Edit the `projects` array (replace the starter templates with your real GitHub repos or paper notes).
- **Undergrad Timeline**: Edit the `timeline` array semester by semester.
- **Now Snapshot & Personal Shelf**: Edit `now` and `shelf` (add your favorite papers, books, anime, music, or games!).

---

## 3. How to Add New Course Notes (`.tex` or `.md`)

Just drop any `.tex` or `.md` file into the **`notes/`** folder and `git push`!

GitHub Actions (`.github/workflows/deploy.yml`) automatically runs `scripts/build-notes.mjs` in the cloud, indexes your new note, strips any `\SetWatermarkText{...}` student IDs for privacy, and publishes the updated site to `https://andylau-rei.github.io/`.

### Supported LaTeX Shortcuts (`.tex`)
- `\Eq{ ... \= ... }` is automatically converted into aligned KaTeX equations.
- `\t{...}` is automatically converted into `\text{...}`.
- Watermarks (`\usepackage{draftwatermark}`, `\SetWatermarkText{...}`) are automatically stripped on render.
- Minor syntax typos like `\to \inf` are auto-normalized to `\to \infty` without modifying your `.tex` file.
- Optional metadata comments you can add at the top of any `.tex` file:
  ```tex
  % @title: CSCI2100 Data Structures
  % @course: CSCI2100
  % @subject: Computer Science
  % @term: Year 2
  % @status: draft
  ```
  (Set `@status: polished` once a note is fully cleaned up!)

### Supported Markdown Frontmatter (`.md`)
You can also drop `.md` notes with KaTeX math (`$...$` and `$$...$$`):
```markdown
---
title: CSCI3150 Operating Systems Notes
course: CSCI3150
subject: Computer Science
term: Year 2
status: draft
---

## Processes and Threads
Inline math $O(n \log n)$ and display math work automatically!
```

---

## 4. How to Publish to `https://andylau-rei.github.io/`

1. Create a public GitHub repository named **`andylau-rei.github.io`** on your `andylau-rei` GitHub account (if you haven't already).
2. Open PowerShell inside `d:\Workplace\Web` and run:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "Initial academic personal webpage"
   git remote add origin https://github.com/andylau-rei/andylau-rei.github.io.git
   git push -u origin main
   ```
3. On GitHub, go to **Repository Settings → Pages → Build and deployment → Source**, and choose **GitHub Actions**.
4. Within ~30 seconds, your site will be live at **https://andylau-rei.github.io/**!

From then on, whenever you edit `data/site-data.js` or drop a new note into `notes/`, just run:
```powershell
git add .
git commit -m "Add new notes"
git push
```
=======
Here is Andy Lau's homepage.
>>>>>>> dd98e6dbb531c70bd304cc9b4b8baf1a5a9e2e28
