/**
 * ============================================================================
 *  ANDY LAU — SITE DATA (THE ONLY FILE YOU NEED TO EDIT FOR PERSONAL CONTENT!)
 * ============================================================================
 *  Every bilingual text uses { en: "...", zh: "..." }.
 *  To update your email, bio, projects, timeline, or shelf, just edit below
 *  and push to GitHub (https://andylau-rei.github.io/).
 */

window.SITE_DATA = {
  profile: {
    name: {
      en: "Andy Lau",
      zh: "Andy Lau"
    },
    monogram: "AL",
    // Loads your GitHub avatar automatically.
    // To use your own photo instead, put it in assets/avatar.jpg and change this to "assets/avatar.jpg".
    avatarUrl: "https://github.com/andylau-rei.png",
    roleTag: {
      en: "CS Undergrad · LLM Agents",
      zh: "计算机本科生 · LLM Agent"
    },
    affiliation: {
      en: "Computer Science · The Chinese University of Hong Kong",
      zh: "香港中文大学 · 计算机科学"
    },
    bio: {
      en: "I am an undergraduate student in Computer Science at <strong>The Chinese University of Hong Kong (CUHK)</strong>, focusing on <strong>LLM Agents</strong>—how language models plan, call tools, manage memory, and solve complex real-world tasks reliably. This site is my academic home and undergraduate digital garden: a place for research experiments, imperfect course notes, and things I enjoy along the way.",
      zh: "我是<strong>香港中文大学（CUHK）</strong>计算机科学专业本科生，目前专注于 <strong>LLM Agent（大语言模型智能体）</strong>方向——探索语言模型如何进行规划、工具调用、记忆管理以及可靠地解决复杂现实任务。这里是我的学术主页与本科数字花园，记录我的科研实验、仍在打磨中的课程笔记，以及沿途喜欢的事物。"
    },
    interests: [
      { en: "LLM Agents", zh: "LLM 智能体" },
      { en: "Enterprise Product", zh: "企业产品" },
      { en: "Machine Learning", zh: "机器学习" },
      { en: "Computer Science Foundations", zh: "计算机科学基础" }
    ],
    github: "https://github.com/AndyLau-Rei",
    // Split into user + domain to reduce spam bots. Replace with your real email!
    emailUser: "lauhochong",
    emailDomain: "gmail.com"
  },

  // Interactive Hero Figure: LLM Agent Reasoning Trace
  agentTraces: [
    {
      id: "intro",
      tab: "intro()",
      steps: [
        {
          kind: "thought",
          label: { en: "Thought", zh: "思考" },
          text: {
            en: "Visitor landed on andylau-rei.github.io. Retrieve academic profile and current focus.",
            zh: "访客进入 andylau-rei.github.io，检索主页作者的学术背景与研究方向。"
          }
        },
        {
          kind: "tool",
          label: { en: "Tool Call", zh: "工具调用" },
          text: {
            en: "fetch_profile(handle=\"andylau-rei\", institution=\"CUHK\")",
            zh: "fetch_profile(handle=\"andylau-rei\", institution=\"CUHK\")"
          }
        },
        {
          kind: "obs",
          label: { en: "Observation", zh: "观察结果" },
          text: {
            en: "{ major: \"Computer Science\", focus: [\"LLM Agents\", \"Reasoning\", \"Tool Use\"], garden: \"active\" }",
            zh: "{ major: \"计算机科学\", focus: [\"LLM Agents\", \"推理\", \"工具调用\"], garden: \"持续更新中\" }"
          }
        },
        {
          kind: "answer",
          label: { en: "Final Answer", zh: "最终回复" },
          text: {
            en: "Welcome! Browse my CUHK course notes, LLM agent experiments, undergrad timeline, or press Ctrl+K to jump anywhere.",
            zh: "欢迎来访！你可以浏览我的港中大课程笔记、LLM Agent 实验、本科时间线，或按 Ctrl+K 快速检索全站。"
          }
        }
      ]
    },
    {
      id: "research",
      tab: "research_focus()",
      steps: [
        {
          kind: "thought",
          label: { en: "Thought", zh: "思考" },
          text: {
            en: "Summarize core questions Andy is exploring in LLM agent systems.",
            zh: "总结 Andy 在 LLM Agent 领域关注的核心研究问题。"
          }
        },
        {
          kind: "tool",
          label: { en: "Tool Call", zh: "工具调用" },
          text: {
            en: "query_interests(domain=\"LLM Agents\", depth=\"undergrad_research\")",
            zh: "query_interests(domain=\"LLM Agents\", depth=\"undergrad_research\")"
          }
        },
        {
          kind: "obs",
          label: { en: "Observation", zh: "观察结果" },
          text: {
            en: "3 active themes: multi-step planning reliability, structured tool execution, and lightweight agent benchmarks.",
            zh: "3 个核心方向：多步规划可靠性、结构化工具执行、轻量化智能体评测基准。"
          }
        },
        {
          kind: "answer",
          label: { en: "Final Answer", zh: "最终回复" },
          text: {
            en: "Interested in turning brittle prompt chains into verifiable, transparent agent loops that know when to verify and when to ask.",
            zh: "致力于探索如何将脆弱的提示词链路，转化为可验证、透明、懂得自我检查与反思的智能体循环。"
          }
        }
      ]
    },
    {
      id: "notes",
      tab: "study_notes()",
      steps: [
        {
          kind: "thought",
          label: { en: "Thought", zh: "思考" },
          text: {
            en: "Inspect the local notes/ directory for LaTeX and Markdown course notes.",
            zh: "扫描本地 notes/ 目录中的 LaTeX 与 Markdown 课程笔记。"
          }
        },
        {
          kind: "tool",
          label: { en: "Tool Call", zh: "工具调用" },
          text: {
            en: "scan_notes(dir=\"notes/\", formats=[\".tex\", \".md\"], math=\"KaTeX\")",
            zh: "scan_notes(dir=\"notes/\", formats=[\".tex\", \".md\"], math=\"KaTeX\")"
          }
        },
        {
          kind: "obs",
          label: { en: "Observation", zh: "观察结果" },
          text: {
            en: "Indexed 6 CUHK notes (MATH1510, ENGG1130, ENGG2440, ENGG2760, ENGG2780, Physics) · Custom macros expanded · Watermarks stripped.",
            zh: "已索引 6 份港中大课程笔记（微积分、多变量微积分、离散数学、概率论、统计学、物理）· 宏已展开 · 水印隐私已过滤。"
          }
        },
        {
          kind: "answer",
          label: { en: "Final Answer", zh: "最终回复" },
          text: {
            en: "Notes are published openly as working drafts—imperfect by design, updated as my understanding deepens.",
            zh: "这里的笔记作为学习草稿公开记录——不必完美，会随着理解的深入不断迭代完善。"
          }
        }
      ]
    }
  ],

  // Projects & Research (Starter Templates — replace with your own projects anytime!)
  projects: [
    {
      id: "agent-eval-sandbox",
      title: {
        en: "Minimal Tool-Use Agent Sandbox",
        zh: "轻量化工具调用 Agent 实验沙箱"
      },
      status: "active",
      statusLabel: { en: "Active · Starter Template", zh: "进行中 · 示例模板" },
      year: "2026",
      summary: {
        en: "A lightweight evaluation harness for testing how open-weight LLMs handle multi-step tool calls, schema recovery, and self-correction loops on coding and math tasks.",
        zh: "用于测试开源大语言模型在代码与数学任务中多步工具调用、格式纠错与自我修正能力的轻量化评测框架。"
      },
      tags: ["LLM Agents", "Tool Use", "Evaluation", "Python"],
      links: [
        { label: { en: "GitHub", zh: "代码仓库" }, url: "https://github.com/andylau-rei" }
      ]
    },
    {
      id: "agent-paper-reading",
      title: {
        en: "LLM Agent Paper Reading Notes",
        zh: "LLM Agent 论文精读合集"
      },
      status: "active",
      statusLabel: { en: "Ongoing · Starter Template", zh: "持续更新 · 示例模板" },
      year: "2025 – 2026",
      summary: {
        en: "Structured notes and reproduction takeaways from foundational agent papers—covering ReAct, Reflexion, Toolformer, SWE-agent, and memory architectures.",
        zh: "围绕 ReAct、Reflexion、Toolformer、SWE-agent 与智能体记忆架构等经典论文的结构化精读与复现心得。"
      },
      tags: ["Reading Group", "Reasoning", "Memory"],
      links: [
        { label: { en: "Notes", zh: "查看笔记" }, url: "#notes" }
      ]
    },
    {
      id: "latex-note-garden",
      title: {
        en: "Zero-Build LaTeX Course Notes Engine",
        zh: "零构建 LaTeX 课程笔记引擎"
      },
      status: "polished",
      statusLabel: { en: "Built Here", zh: "本站内置" },
      year: "2026",
      summary: {
        en: "The static parser powering this website: automatically converts raw CUHK .tex course notes (including custom macros) and .md files into searchable web pages with KaTeX math.",
        zh: "驱动本网站的静态解析器：自动将港中大原始 .tex 课程笔记（支持自定义宏）和 .md 文件渲染为可搜索的 KaTeX 数学网页。"
      },
      tags: ["Web", "LaTeX", "KaTeX", "GitHub Pages"],
      links: [
        { label: { en: "Try Calculus Note", zh: "试读微积分笔记" }, url: "#notes/Calculus" }
      ]
    }
  ],

  // Undergrad Timeline (CUHK) — Edit with your actual semesters & milestones!
  timeline: [
    {
      term: { en: "Present · CUHK", zh: "当前 · 香港中文大学" },
      title: {
        en: "Diving Deep into LLM Agents & Research Workflows",
        zh: "深入探索 LLM Agent 与科研实践"
      },
      description: {
        en: "Exploring autonomous agent architectures, reading recent arXiv papers weekly, and building this digital garden to document undergraduate learning openly.",
        zh: "系统学习智能体架构，每周精读前沿 arXiv 论文，并搭建这个数字花园公开记录本科学习轨迹。"
      },
      highlights: [
        { en: "Launched personal academic homepage at andylau-rei.github.io", zh: "上线个人学术主页 andylau-rei.github.io" },
        { en: "Focus areas: agent planning, tool use, memory & reliable evaluation", zh: "关注方向：智能体规划、工具调用、记忆系统与可靠评测" }
      ]
    },
    {
      term: { en: "Year 1 · CUHK Engineering & CS", zh: "大一 · 港中大工程与计算机基础" },
      title: {
        en: "Mathematical & Algorithmic Foundations",
        zh: "夯实数学与算法基础"
      },
      description: {
        en: "Built core foundations in calculus, linear algebra, discrete mathematics, and programming—and started typing lecture summaries in LaTeX.",
        zh: "系统学习微积分、线性代数、离散数学与编程基础，并开始尝试使用 LaTeX 整理课程笔记。"
      },
      highlights: [
        { en: "Wrote MATH1510 Calculus for Engineers revision notes in LaTeX", zh: "用 LaTeX 整理了 MATH1510 工程微积分复习笔记" },
        { en: "First experiments with prompt engineering and Python automation", zh: "初次尝试 Prompt 工程与 Python 自动化小工具" }
      ]
    }
  ],

  // "Now" Snapshot on the Personal / Shelf page (quick to update each semester!)
  now: {
    updated: { en: "Updated Dec 2026", zh: "更新于 2026 年 12 月" },
    items: [
      {
        label: { en: "Studying", zh: "正在学习" },
        value: { en: "LLM Agent Planning, Machine Learning & CS Core at CUHK", zh: "LLM Agent 规划、机器学习与港中大 CS 核心课" }
      },
      {
        label: { en: "Building", zh: "正在折腾" },
        value: { en: "This academic garden & small agent evaluation scripts", zh: "这个学术数字花园与轻量化 Agent 评测脚本" }
      },
      {
        label: { en: "Reading", zh: "正在阅读" },
        value: { en: "Recent arXiv preprints on multi-agent reasoning & tool use", zh: "近期关于多智能体推理与工具调用的 arXiv 论文" }
      },
      {
        label: { en: "Listening / Vibe", zh: "循环播放" },
        value: { en: "Lo-fi focus beats & late-night coding playlists (replace with yours!)", zh: "深夜写代码歌单与纯音乐（随时换成你喜欢的！）" }
      }
    ]
  },

  // Curated Personal Shelf (Starter templates — swap in your real favorites!)
  shelf: [
    {
      category: "papers",
      categoryLabel: { en: "Papers & Books", zh: "论文与书籍" },
      title: { en: "ReAct: Synergizing Reasoning and Acting in Language Models", zh: "ReAct：语言模型中的推理与行动协同" },
      creator: "Yao et al. (ICLR 2023)",
      rating: "★★★★★",
      note: {
        en: "The clean mental model behind modern agent loops—interleaving thought traces with external tool observations.",
        zh: "现代 LLM Agent 循环最清晰的思想起点：将推理轨迹与外部工具观察交替结合。"
      }
    },
    {
      category: "papers",
      categoryLabel: { en: "Papers & Books", zh: "论文与书籍" },
      title: { en: "Designing Data-Intensive Applications", zh: "数据密集型应用系统设计 (DDIA)" },
      creator: "Martin Kleppmann",
      rating: "★★★★★",
      note: {
        en: "Starter recommendation—a gold standard for understanding reliable systems thinking alongside AI.",
        zh: "示例推荐——在研究 AI 之余建立扎实系统工程思维的经典好书。"
      }
    },
    {
      category: "anime",
      categoryLabel: { en: "Anime & Film", zh: "动画与电影" },
      title: { en: "Your Favorite Anime or Film Here", zh: "这里放你最喜欢的动画或电影" },
      creator: "Starter Template",
      rating: "★★★★★",
      note: {
        en: "Edit data/site-data.js to add anime, sci-fi movies, or documentaries you love—each entry takes just 5 lines!",
        zh: "编辑 data/site-data.js 即可替换成你喜欢的番剧、科幻电影或纪录片，每条只需 5 行文字！"
      }
    },
    {
      category: "music",
      categoryLabel: { en: "Music", zh: "音乐" },
      title: { en: "Late-Night Study & Coding Soundtrack", zh: "深夜自习与编程歌单" },
      creator: "Starter Template",
      rating: "★★★★☆",
      note: {
        en: "Drop in your favorite albums, Cantopop classics, J-pop artists, or study playlists.",
        zh: "可以记录你循环播放的专辑、粤语金曲、日系音乐或自习背景乐。"
      }
    },
    {
      category: "games",
      categoryLabel: { en: "Games", zh: "游戏" },
      title: { en: "Favorite Strategy / Indie Game", zh: "喜欢的策略 / 独立游戏" },
      creator: "Starter Template",
      rating: "★★★★☆",
      note: {
        en: "Add games that shaped your thinking or helped you unwind after finals.",
        zh: "记录那些期末考后陪你放松、或给你灵感的佳作。"
      }
    }
  ],

  // UI Translations (EN / 简体中文)
  ui: {
    nav: {
      home: { en: "Home", zh: "主页" },
      notes: { en: "Notes", zh: "笔记" },
      projects: { en: "Projects", zh: "项目" },
      timeline: { en: "Timeline", zh: "时间线" },
      shelf: { en: "Shelf", zh: "书架与生活" }
    },
    buttons: {
      search: { en: "Search / Agent", zh: "搜索 / 指令" },
      copyEmail: { en: "Copy Email", zh: "复制邮箱" },
      emailCopied: { en: "Email copied to clipboard", zh: "邮箱已复制到剪贴板" },
      exploreNotes: { en: "Browse Course Notes", zh: "浏览课程笔记" },
      viewAll: { en: "View all →", zh: "查看全部 →" },
      replayTrace: { en: "↺ Replay", zh: "↺ 重播" },
      backToNotes: { en: "← Back to Course Notes", zh: "← 返回课程笔记" },
      viewSource: { en: "View Sanitized .tex", zh: "查看清理后的源码" },
      viewRendered: { en: "View Rendered Note", zh: "查看渲染视图" },
      copyTex: { en: "Copy TeX", zh: "复制公式" },
      copied: { en: "Copied!", zh: "已复制!" }
    },
    sections: {
      recentNotes: { en: "Course Notes", zh: "课程笔记" },
      featuredProjects: { en: "Projects & Research", zh: "项目与研究" },
      nowPreview: { en: "Right Now", zh: "近况快照" },
      notesTitle: { en: "Course Notes", zh: "本科课程笔记" },
      notesSubtitle: {
        en: "Working notes written in LaTeX and Markdown during my Computer Science studies at CUHK. Imperfect by nature—published openly to learn in public.",
        zh: "在香港中文大学学习计算机科学期间用 LaTeX 与 Markdown 整理的课程笔记。仍在持续打磨中，公开记录以促进思考。"
      },
      projectsTitle: { en: "Projects & Research", zh: "项目与科研探索" },
      projectsSubtitle: {
        en: "LLM agent experiments, paper reading collections, and engineering tools. Starter templates are marked so you can swap in your own repositories anytime.",
        zh: "LLM Agent 实验、论文精读合集与工程工具。示例卡片已标出，随时可在 data/site-data.js 中替换为你的真实项目。"
      },
      timelineTitle: { en: "Undergraduate Timeline", zh: "本科成长时间线" },
      timelineSubtitle: {
        en: "A semester-by-semester log of courses, milestones, and memories from my undergraduate journey at CUHK.",
        zh: "按学期记录在香港中文大学的课程学习、科研节点与本科生活记忆。"
      },
      shelfTitle: { en: "Personal Shelf & Now", zh: "个人书架与近况" },
      shelfSubtitle: {
        en: "What I am focused on right now, plus a curated shelf of papers, books, anime, music, and games I enjoy.",
        zh: "当下正在关注的事情，以及我喜欢的论文、书籍、动画、音乐与游戏精选。"
      }
    },
    notesMeta: {
      searchPlaceholder: { en: "Filter notes, course codes, topics...", zh: "筛选笔记、课程号或知识点..." },
      allSubjects: { en: "All", zh: "全部" },
      toc: { en: "On This Note", zh: "本篇目录" },
      draftBadge: { en: "Working Notes · Draft", zh: "学习草稿 · 持续完善" },
      polishedBadge: { en: "Polished Note", zh: "精修笔记" },
      workingBanner: {
        en: "Undergrad Working Notes — rendered directly from the original .tex source (with personal watermarks stripped and minor LaTeX syntax typos normalized on the fly). Some derivations or formulas may still be rough drafts.",
        zh: "本科学习草稿 —— 直接由原始 .tex 文件自动渲染（已自动过滤个人水印，并在渲染时修正少量 LaTeX 语法笔误）。部分推导或公式可能仍在完善中。"
      },
      emptyState: { en: "No notes matched your filter.", zh: "没有找到匹配的笔记。" }
    },
    shelfFilters: {
      all: { en: "All", zh: "全部" },
      papers: { en: "Papers & Books", zh: "论文与书籍" },
      anime: { en: "Anime & Film", zh: "动画与电影" },
      music: { en: "Music", zh: "音乐" },
      games: { en: "Games", zh: "游戏" }
    },
    cmd: {
      placeholder: {
        en: "Ask or jump to notes, theorems, projects, actions...",
        zh: "搜索或跳转至笔记、定理、项目、快捷操作..."
      },
      groups: {
        notes: { en: "Course Notes & Topics", zh: "课程笔记与知识点" },
        pages: { en: "Navigation", zh: "页面导航" },
        projects: { en: "Projects", zh: "项目" },
        actions: { en: "Quick Actions", zh: "快捷操作" }
      },
      actions: {
        toggleTheme: { en: "Toggle Light / Dark Theme", zh: "切换浅色 / 深色主题" },
        toggleLang: { en: "Switch Language (EN / 简体中文)", zh: "切换语言 (EN / 简体中文)" },
        copyEmail: { en: "Copy Contact Email", zh: "复制联系邮箱" },
        openGithub: { en: "Open GitHub Profile", zh: "打开 GitHub 主页" }
      },
      empty: { en: "No matching commands or notes.", zh: "没有找到匹配项。" },
      hintNav: { en: "↑↓ Navigate · ↵ Open · Esc Close", zh: "↑↓ 选择 · ↵ 打开 · Esc 关闭" }
    },
    footer: {
      left: {
        en: "Andy Lau · CS @ CUHK · Built with zero-build HTML/CSS/JS & KaTeX",
        zh: "Andy Lau · 香港中文大学计算机科学 · 零构建纯静态网页与 KaTeX 驱动"
      },
      right: {
        en: "Press Ctrl+K for Agent Palette",
        zh: "按 Ctrl+K 呼出快捷指令面板"
      }
    }
  }
};
