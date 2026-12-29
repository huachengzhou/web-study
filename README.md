# React Static Admin & Blog

一个**纯静态**的 React 管理模板 + Markdown 博客。参考 soybean-admin-react 的交互形态：左侧路由菜单、顶部面包屑与工具栏、多标签页、右侧内容区，并把主题配置抽屉做成了可实时切换的示例。

无需后端、无需数据库，`npm run build` 后的 `dist/` 可以直接丢到任意静态托管服务，也内置了 GitHub Pages 的 Actions 配置。

## 技术栈

| 能力 | 选型 |
| --- | --- |
| 框架 | React 19 + TypeScript 5.9 |
| UI | Ant Design 5 + @ant-design/icons |
| 状态管理 | Redux Toolkit 2 + react-redux 9（带类型 hooks） |
| 路由 | react-router-dom 6（HashRouter） |
| Markdown | marked 15 + github-markdown-css 5 |
| 构建 | Vite 6 + @vitejs/plugin-react |
| 部署 | GitHub Actions → `gh-pages` 分支 → GitHub Pages |

## 已实现的功能

- 左侧菜单分组、折叠、点击切换路由；菜单由路由配置表生成
- 顶部面包屑、页面搜索（弹窗导航）、通知下拉、用户下拉、主题快捷切换
- 多标签页：新增 / 切换 / 关闭 / 关闭其他，固定首页标签不可关闭；点击页面形成的标签最多保留**最近 4 个**（按最近访问顺序，当前点击的必定保留），更早的自动关闭；从文章详情点击「返回列表」时自动关闭 md 详情标签
- 设置抽屉：明暗主题、侧栏明暗、主题色、标签页显隐，均通过 Redux 驱动
- 示例页面：仪表盘、数据表格、表单、Markdown 演示、博客列表 / 详情、关于
- **JSON 工具**子菜单：JSON 格式化 / 校验 / 修复 / 压缩 / 键排序 / 转义，JSON 转义与 Unicode 互转，JSON 与 URL 参数互转，JSON 压缩成字符串参数（单行紧凑字符串，可选 URL 编码，支持还原；工具栏含「压缩成字符串参数」下拉菜单（压缩 / 校验 JSON）、还原为 JSON、URL 编码、结果转为输入、下载、加载示例、清空），JSON 生成 C# 实体类
- **转换 / 代码 / 文本 / 计算 / 解析**五个工具子菜单（配置驱动，与 JSON 工具同一形态）：命名互转、HTML/JS、Unicode、大小写、数字金额、进制、YAML/JSON/Properties；JS/CSS/SQL/XML 美化压缩；文本去重、行号、脱敏、提取、替换、随机生成；房贷、时间戳、Hash；正则与 UserAgent 解析。截图中的广告位 / 评论区 / 站点推广未实现，重复功能已合并
- **计算器**（「计算工具」下新增菜单，3 个选项卡且三个实现完全独立，各自带全屏按钮）：`计算器`（模拟 okcalc.com/zh/：OKCALC 深灰顶栏与右侧切换菜单、深色结果屏与表达式输入行、33 键 Web 2.0 科学布局含次功能角标与光标移动；下方「计算器」说明与「如何使用计算器」15 项用法表，示例可一键试算）、`Windows计算器`（宽屏铺满选项卡，完整模拟 Windows 10 计算器：侧边栏「标准 / 科学 / 绘图 / 程序员 / 日期计算」5 种模式 +「货币 / 体积 / 长度 / 重量 / 温度 / 能量 / 面积 / 速度 / 时间 / 功率 / 数据 / 压力 / 角度」13 类单位转换；科学模式含 Inv / HYP / DEG-RAD-GRAD / F-E、三角/反三角/双曲/对数/幂与根/阶乘/取模/度分秒/Exp/内存与历史；程序员模式含 HEX-DEC-OCT-BIN、QWORD-DWORD-WORD-BYTE、逐位翻转与 AND/OR/XOR/NOT/NAND/NOR/XNOR/Lsh/Rsh/RoL/RoR；绘图模式绘制 y=f(x) 曲线；日期计算支持日期差与日期加减）、`函数计算器`（宽屏铺满选项卡，深色表达式与 DEC/HEX/OCT/BIN/SCI 显示、DEG/RAD、88 个高中→大学→扩展常用函数，支持分类筛选、搜索与左右滚动且一屏 8 个；点击任意函数即插入并在底部同步显示该函数的写法、含义与定义域；「试试」每次点击随机切换示例，历史记录）；三个计算器页面的全屏按钮均各自独立实现，优先使用浏览器全屏，受限时自动降级为铺满视口
- **公式大全**（「计算工具」下新增，模拟 jisuanqi.alibaba.org.cn/gongshi/）：按代数、方程、几何、三角、数列、微积分、概率统计、向量矩阵、复数等 **11 大类共 80 条**常用公式，KaTeX 高清排版；支持实时搜索、分类筛选、收藏（localStorage 持久化）、复制 LaTeX；带变量的公式可在卡片内**代入数值即时计算**（勾股、求根、数列通项/求和、面积体积、二项分布等约 30 条），支持打印速查表
- **学科计算**（「计算工具」下新增，模拟 osgeo.cn/app/ 计算分类目录）：复刻「大分类卡片 + 子分类数量徽章」主页，覆盖换算、工程、IT、物理化学、数学、生活 **6 大类 26 子分类**，逐个挖掘 osgeo 各子分类后提供 **230 个**可离线计算的在线计算器（质量/长度/温度/压力/速度/能量/面积/体积/角度/存储单位换算，材料、环境、机械、建筑、地理，Web、计算机，电力、化学、电子、分子原子、经典物理，代数、三角、概率、几何，健康、财务、生活、保险等），点击即实时计算；去除了原站的广告位与无关推广
- **接口调试**（3 个工具，Postman 风格）：`HTTP 请求工具`（Method / URL / Params / Headers / Body（none、form-data、x-www-form-urlencoded、raw、binary）/ Auth（Bearer、Basic））、`GET 请求调试`（固定 GET，参数默认走 URL 查询串）、`POST 请求调试`（固定 POST，参数默认走 Body 表单，可切 JSON 等格式）；均支持超时与取消、响应状态/耗时/体积、JSON 格式化与复制下载、响应头与 Cookies、cURL / fetch 代码生成、请求历史与 `{{变量}}`；浏览器直连受 CORS 限制，可按需配置代理前缀
- **所有示例数据在运行时随机生成**，刷新或点击「刷新数据」会变化，没有写死
- 博客文章以 `.md` 文件形式存放于 `src/posts/`（支持任意层级子目录），构建期静态打包，解析 frontmatter；文件夹自动成为分类
- 博客列表**分批加载**：首屏只渲染 `PAGE_SIZE`（默认 4）篇，滚动到底部自动加载下一批（带过渡动画），也可点「加载更多」；搜索 / 分类切换后重置到第一批。文章很多时不会一次性渲染全部卡片（参数见 `src/pages/Blog/index.tsx` 顶部）
- 单个 GitHub Actions 配置文件：push 到 `main` 自动构建，把 `dist/` 作为孤儿分支发布到 `gh-pages`

## 目录结构

```text
react-static-template/
├── .github/workflows/
│   └── buildAndDeploy.yml      # 唯一 workflow：构建并推送 dist/ 到 gh-pages 分支
├── public/
│   └── .nojekyll               # 避免 Pages 忽略 _ 开头的文件
├── src/
│   ├── components/
│   │   ├── MarkdownRenderer/   # marked + github-markdown-css 渲染器（含暗色变量覆盖）
│   │   ├── JsonEditor/         # 带行号、复制、全屏的 JSON 文本编辑器
│   │   └── ToolWorkbench/      # 配置驱动的通用工具工作台（输入 + 选项 + 操作 + 输出）
│   ├── layouts/
│   │   ├── BasicLayout.tsx     # 侧栏 + 顶栏 + 标签页 + 内容区 + 设置抽屉
│   │   └── index.css
│   ├── pages/
│   │   ├── Dashboard/          # 统计卡 / 随机趋势 SVG / 项目进度 / 动态
│   │   ├── Blog/               # 博客列表与随机推荐
│   │   ├── BlogDetail/         # 文章详情 + 上下篇
│   │   ├── MarkdownDemo/       # 编辑 / 预览 / 分栏
│   │   ├── TableDemo/          # 搜索、筛选、排序、分页、多选
│   │   ├── FormDemo/           # 表单校验与随机填充
│   │   ├── JsonFormat/         # 格式化 / 校验 / 修复 / 压缩 / 排序 / 转义
│   │   ├── JsonEscape/         # 转义、Unicode / 中文符号互转
│   │   ├── JsonUrl/            # JSON 与 URL 参数互转
│   │   ├── JsonEntity/         # 生成 C# 实体类
│   │   ├── JsonTools/          # JSON 工具页共用样式
│   │   ├── Tools/              # 转换 / 代码 / 文本 / 计算 / 解析 / 接口调试工具入口
│   │   │   ├── custom/         # 进制、贷款、时间戳、正则、UA、Hash、HTTP 专属页
│   │   ├── calculator/     # 计算器(okcalc) / Windows计算器 / 函数计算器（三个独立实现）
│   │   ├── formula/        # 公式大全（11 大类 80 条，KaTeX 渲染 + 代入数值即时计算）
│   │   └── subject/        # 学科计算（模拟 osgeo.cn 分类目录，6 大类 26 子分类 230 个计算器）
│   │   ├── About/              # 技术栈、设计思路、使用说明
│   │   └── index.css
│   ├── posts/                  # Markdown 文章源文件内容（递归扫描）
│   │   ├── 2026-01-15-react19-ant-design.md
│   │   ├── 2026-02-20-static-blog-github-pages.md
│   │   ├── 2026-03-08-redux-toolkit-notes.md
│   │   ├── 2026-04-12-markdown-cheatsheet.md
│   │   └── markdown/           # 子目录示例，文件夹名即分类
│   │       └── nested-markdown-guide.md
│   ├── router/
│   │   └── routes.tsx          # 菜单配置、路由元信息、页面懒加载
│   ├── store/
│   │   ├── index.ts            # configureStore
│   │   ├── hooks.ts            # useAppDispatch / useAppSelector
│   │   └── slices/appSlice.ts  # UI 状态与标签页逻辑
│   ├── tools/                  # 通用工具：纯函数 + 菜单/按钮注册表
│   │   ├── functions.ts        # 各类转换函数（输入输出均为字符串）
│   │   ├── httpRequest.ts      # HTTP 请求构造、变量替换、代码生成纯函数
│   │   └── registry.ts         # 分组、路径、示例、按钮、选项的唯一数据源
│   ├── types/index.ts
│   ├── utils/
│   │   ├── random.ts           # 随机用户 / 趋势 / 动态生成
│   │   ├── posts.ts            # 递归 glob 导入 md + frontmatter / 分类解析
│   │   └── jsonTools.ts       # 格式化 / 转义 / URL 互转 / C# 实体类生成
│   ├── App.tsx                 # HashRouter 与路由表
│   ├── main.tsx                # Provider 挂载
│   └── index.css               # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 快速开始

```bash
cd react-static-template
npm install
npm run dev        # http://localhost:25173
```

其他命令：

```bash
npm run typecheck  # 仅做 TypeScript 检查
npm run build      # 类型检查 + 构建到 dist/
npm run preview    # 本地预览 dist/
```

## 部署到 GitHub Pages

仓库已推到 GitHub 后，按下面方式配置一次即可：

1. 进入仓库 **Settings → Pages → Build and deployment**，Source 选择 **Deploy from a branch**，分支选 **`gh-pages`**、目录选 **`/ (root)`**。第一次部署前如果该分支还不存在，可以先推送一次 `main` 让 workflow 创建它。
2. 之后每次 push 到 `main`，`.github/workflows/buildAndDeploy.yml` 会自动执行：
   - checkout、`setup-node@v4`（Node.js **22**，不用 16）、`npm install`；
   - 自动判断仓库类型并计算 `VITE_BASE_PATH`（项目站点为 `/仓库名/`，`xxx.github.io` 为 `/`），保证静态资源路径正确；
   - `npm run build`（内含 TypeScript 检查），产出 `dist/`；
   - 用 `peaceiris/actions-gh-pages@v3` 把 `dist/` 以 `force_orphan: true` 发布成全新的 `gh-pages` 分支，旧文件不会残留。
3. 访问地址通常是 `https://<用户名>.github.io/<仓库名>/`；用户站点则是 `https://<用户名>.github.io/`。

> 这样编译后的 HTML 独立存在于 `gh-pages` 分支，源码分支保持干净。本地模拟项目站点路径：`VITE_BASE_PATH=/my-repo/ npm run build && npm run preview`。

## 如何扩展

### 新增一个菜单页面

1. 在 `src/pages/` 下新建页面组件。
2. 在 `src/router/routes.tsx` 里：给 `routeMeta` 追加一项，在 `icons` 里加图标，在 `pages` 里加懒加载组件。
3. 在 `src/App.tsx` 的 `<Routes>` 中增加对应的 `<Route>`。

菜单、面包屑、搜索、多标签页会自动识别新路由，无需改布局代码。

### 新增一篇博客文章

在 `src/posts/` 下新建 `.md` 文件，也可以建子目录放进去，扫描是递归的：

```markdown
---
title: 文章标题
date: 2026-05-01
category: 可选分类，不写则取所在文件夹名
tags: 标签A, 标签B
summary: 列表页展示的一句话简介
---

# 正文

正文使用标准 Markdown 语法。
```

规则：

- 根目录文章的 slug 为文件名（不含 `.md`），分类显示为「未分类」。
- 子目录文章会把每一级目录名拼进 slug，例如 `markdown/nested-markdown-guide.md` → `markdown-nested-markdown-guide`，分类为 `markdown`；多级目录如 `markdown/advanced/tips.md` → 分类 `markdown / advanced`、slug `markdown-advanced-tips`。
- frontmatter 里的 `category` 优先级高于文件夹名；不同目录的同名文件不会冲突。

保存后列表页会自动出现，并可按分类筛选；详情页路径为 `/#/blog/<slug>`。

### JSON 工具页面

四个页面路径分别是 `/#/json/format`、`/#/json/compress`、`/#/json/escape`、`/#/json/url`、`/#/json/entity`。带行号和复制按钮的编辑框在 `src/components/JsonEditor`，所有转换逻辑都是 `src/utils/jsonTools.ts` 里的纯函数，不依赖后端。

### 修改随机数据

`src/utils/random.ts` 集中了所有随机生成器（用户、趋势、动态、ID、日期）。页面通过 `useState(() => generateUsers(60))` 的方式初始化，点击刷新按钮重新调用即可。

## 设计说明

- **路由用 HashRouter**：静态托管不需要任何服务端 404 回退规则，刷新详情页也不会 404；代价是 URL 中带 `#`。
- **配置表驱动 UI**：`routes.tsx` 是菜单、面包屑、搜索的唯一数据源，避免多处维护。通用工具同理：`src/tools/registry.ts` 定义分组、路径、按钮和示例，`src/pages/Tools` 按配置分发到工作台或专属组件；新增工具优先在 `functions.ts` 加纯函数、在 `registry.ts` 加一条配置，无需改动菜单和路由代码。
- **UI 状态进 Redux**：折叠、主题、主题色、标签页都是跨组件共享状态；页面业务数据仍留在组件本地，避免把 Redux 当缓存滥用。
- **Markdown 静态化**：`import.meta.glob(..., { query: '?raw' })` 在构建期把 md 变成字符串，运行时只做解析与渲染，没有额外请求。
- **暗色 Markdown**：github-markdown-css 的变量绑定在系统媒体查询里，因此组件额外用 `html[data-app-theme='dark']` 覆盖关键变量，让应用主题切换能真正生效。

## 注意事项

- `MarkdownRenderer` 使用 `dangerouslySetInnerHTML`。本模板的 Markdown 全部来自项目内可信文件；如果要改成用户投稿内容，请先接入 DOMPurify 等清洗库。
- 本地开发用 `npm install` 即可；workflow 里固定使用 `npm install`，与仓库中是否提交 lock 文件无关。
- Ant Design 5 与 React 19 已兼容；升级 antd 大版本时建议先跑 `npm run typecheck`。


## example 是学习文件夹

## [blog链接地址](https://huachengzhou.github.io/blog/)