\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{template}

\LoadClass[12pt, a4paper]{article}

% 引入高级字体控制宏包（XeLaTeX 必备）
\RequirePackage{fontspec}

% 强制将整篇文章的默认西文字体（罗马衬线体）指定为 Times New Roman
\setmainfont{Times New Roman}[
    Extension = .ttf,
    UprightFont = times,
    BoldFont = timesbd,
    ItalicFont = timesi,
    BoldItalicFont = timesbi
]
\RequirePackage{amsmath,amssymb,amsthm}
\RequirePackage{mathtools}
\RequirePackage{mathrsfs}
\RequirePackage{amsbsy}            % Bold math symbol
\RequirePackage{amsfonts}          % Additional math symbol
\RequirePackage{geometry}
\RequirePackage{enumitem}         
\RequirePackage{parskip}           % Paragraph spacing
\RequirePackage{setspace}          % Spacing
\RequirePackage{booktabs}
\RequirePackage{tabto} %Andy
\RequirePackage{tikz}
\RequirePackage{array, graphicx}  
\RequirePackage{caption, subcaption}

% --------------------------------------------------

\geometry{
    a4paper, 
    left=12.7mm, 
    right=12.7mm, 
    top=12.7mm,
    bottom=19.05mm,
}

\setlength{\parindent}{1.5em}       
\setlength{\parskip}{6pt plus 2pt minus 1pt} 
\onehalfspacing     

% 列表边距微调
\setlist[itemize]{leftmargin=3em, rightmargin=3em}
\setlist[enumerate]{leftmargin=3em, rightmargin=3em}

% ==============================================================================
% 4. 标题级别格式控制 (titlesec) - 适配标准英文字体
% ==============================================================================
\RequirePackage{titlesec}
\titleformat{\section}[hang]
    {\bfseries\large}             % 英文标题：加粗、略大号
    {\thesection}                 
    {1em}                         
    {}                            
\titleformat{\subsection}[hang]
    {\bfseries\normalsize}         % 次级标题：加粗、标准大小
    {\thesubsection}
    {1em}
    {}
\titleformat{\subsubsection}[hang]
    {\bfseries\normalsize}
    {\thesubsubsection}
    {1em}
    {}

% 标题编号格式（如 1, 1.1, 1.1.1）
\renewcommand{\thesection}{\arabic{section}}
\renewcommand{\thesubsection}{\thesection.\arabic{subsection}}

\titlespacing*{\section}{0pt}{3ex plus 1ex minus .2ex}{2ex plus .2ex}
\titlespacing*{\subsection}{0pt}{2.5ex plus 1ex minus .2ex}{1.5ex plus .2ex}
\titlespacing*{\subsubsection}{0pt}{2ex plus 1ex minus .2ex}{1ex plus .2ex}

% ==============================================================================
% 5. 定理、证明、引理环境（纯英文国际标准版）
% ==============================================================================
\newtheoremstyle{plain}
    {\topsep}{\topsep}{\itshape}{0pt}{\bfseries}{.}{5pt plus 1pt minus 1pt}{}
\newtheoremstyle{lemmaStyle}
    {\topsep}{\topsep}{}{0pt}{\bfseries}{.}{5pt plus 1pt minus 1pt}{}

\theoremstyle{plain}
\newtheorem{theorem}{Theorem}[section]       % 显示为“Theorem 1.1”
\newtheorem{proposition}[theorem]{Proposition} % 显示为“Proposition 1.1”
\newtheorem{corollary}[theorem]{Corollary}     % 显示为“Corollary 1.1”

\theoremstyle{lemmaStyle}
\newtheorem{lemma}[theorem]{Lemma}             % 显示为“Lemma 1.1”

\theoremstyle{definition}
\newtheorem{definition}[theorem]{Definition}   % 显示为“Definition 1.1”
\newtheorem{example}[theorem]{Example}         % 显示为“Example 1.1”
\newtheorem{remark}[theorem]{Remark}          % 显示为“Remark 1.1”

% --------------------------------------------------

\newcommand{\N}{\mathbb{N}}
\newcommand{\Z}{\mathbb{Z}}
\newcommand{\Q}{\mathbb{Q}}
\newcommand{\R}{\mathbb{R}}
\newcommand{\C}{\mathbb{C}}

\newcommand{\g}{\gamma}
\newcommand{\e}{\epsilon}
\newcommand{\oga}{\omega}
\newcommand{\nab}{\nabla}
\newcommand{\lam}{\lambda}

\newcommand{\bu}{\mathbf{u}}
\newcommand{\bv}{\mathbf{v}}
\newcommand{\bw}{\mathbf{w}}

\newcommand{\inj}{\hookrightarrow}
\newcommand{\surj}{\twoheadrightarrow}
\newcommand{\arr}{\overset{\rightharpoonup}{}}

\newcommand{\x}{\times}
\newcommand{\<}{\langle}
\renewcommand{\>}{\rangle}
\renewcommand{\l}{\left}
\renewcommand{\r}{\right}
\newcommand{\abs}[1]{\left\lvert #1 \right\rvert}
\newcommand{\norm}[1]{\left\lVert #1 \right\rVert}
\newcommand{\set}[1]{\{ #1 \}}
\def\={&=} %Andy
\newcommand{\ceil}[1]{\lceil #1 \rceil}
\newcommand{\floor}[1]{\lfloor #1 \rfloor}

\newcolumntype{C}{>{$}c<{$}}
\DeclareMathOperator{\Span}{span}
\DeclareMathOperator{\rank}{rank}
\DeclareMathOperator{\im}{Im}
\DeclareMathOperator{\Col}{Col}

\def\bb{\mathbb} %Andy
\def\bf{\mathbf} %Andy
\def\t{\text} %Andy

\newcommand{\Eqn}[1]{\begin{align}#1\end{align}}
\newcommand{\Eq}[1]{\begin{align*}#1\end{align*}}
\newcommand{\mat}[1]{\begin{pmatrix}#1\end{pmatrix}}
\newcommand{\pmat}[1]{\begin{pmatrix}#1 \end{pmatrix}} %Andy
\newcommand{\bmat}[1]{\begin{bmatrix}#1 \end{bmatrix}} %Andy
\newcommand{\gau}[1]{\left[\begin{array}{ccc|c}#1 \end{array}\right]} %Andy
\newcommand{\gaus}[1]{\left[\begin{array}{cccc|c}#1 \end{array}\right]} %Andy
\newcommand{\deter}[1]{\begin{vmatrix}#1 \end{vmatrix}} %Andy