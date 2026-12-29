# AGENTS.md

Repository instructions for coding agents working on Insights.

## Project Overview

Insights is a bilingual Next.js 16 blog built with Fumadocs Core, UI and MDX, deployed on Vercel.

## Development Commands

Use Node.js 24 and the pnpm version pinned in package.json. Keep pnpm-lock.yaml in sync with dependency changes and mirror overrides in pnpm-workspace.yaml and package.json.

- `pnpm install --frozen-lockfile` installs the locked dependency tree.
- `pnpm dev` runs Turbopack. Webpack is available via `pnpm dev:webpack`.
- `pnpm new-post ai-era/my-post --zh "中文标题" --en "English title"` creates paired MDX files and updates both navigation files and change logs in an existing section. Fill in descriptions and bodies before building.
- `pnpm check:content` checks bilingual structure, metadata, navigation and log links. `pnpm verify` runs it with tests, a production build and output checks.
- `pnpm build` generates static pages, share cards and the bilingual Pagefind index. The dev server reads the last built index.
- `node scripts/check-build.mjs` verifies local production HTML, metadata, sitemap visibility, share images and internal links after building.
- `pnpm start` serves the production build.

## Architecture

- `i18n-config.ts` defines en (default) and zh. Keep the static matcher in `proxy.ts` synchronized. Locale roots redirect to say-hello. Locale-prefixed content bypasses negotiation. Remember preferences only on real visits.
- `lib/source.ts` defines Fumadocs collections, schema and directory-based i18n. Each MDX file exports frontmatter with title (navigation), description, firstPublishedAt (first public release) and publishedAt (content update, YYYY-MM-DD). The optional heading defaults to title, and seoTitle defaults to heading. Do not repeat the H1 in the body. Use meta.json for navigation.
- `app/[lang]/[...slug]/page.tsx` renders home, album and DocsLayout pages. Use official MDX components directly. Preserve per-article dynamic imports for interactive simulators with SSR enabled. The @app/* alias maps to app/*.
- `source.config.ts` registers remark-math, conditional MathStyles and rehype-katex before syntax highlighting. Keep KaTeX styles scoped to formula pages.
- Keep lib/seo.ts canonical URLs, actual translation alternates, JSON-LD, app/sitemap.ts and app/share in sync. Use robots.index=false to exclude pages from the sitemap, recent posts and search. Navigation visibility is separate.
- `scripts/build-search.mjs` supports both standard Next builds and the Vercel adapter route cache. Keep the copy to .next/output/static/_pagefind for Vercel.

## Publishing and maintenance

- Run `pnpm new-post` with a slug relative to the language directory, without the file extension. The parent section must already exist in both languages. The command stops before writing if either locale already has that path or navigation entry. It uses today's date in Asia/Shanghai unless you pass `--date YYYY-MM-DD`.
- You can also edit MDX directly. Keep the two `meta.json` page lists in the same order. Use the same slug in both languages and link each translation from its own `logs.mdx`.
- Set `firstPublishedAt` separately for each translation on first publication. Omit it for drafts and unfinished placeholders. Historical release dates were backfilled from the first substantive version on `main`, following renames and skipping translation placeholders. Builds do not require Git history.
- The homepage sorts public articles by `publishedAt`. The first three use cards with an optional `cover` image. The archive shows ten articles per page.
- To feature a series, add `"featured": { "cover": "/home/example.webp", "description": "Series summary" }` to both series directories’ `meta.json` files. Store images under `public/`. Localize the summary and optional `featured.title` override. Match the cover and `featured.tone` across languages. Supported tones are `ink` (default), `green`, `paper` and `blue`. Cards follow the Fumadocs tree order, count only direct public articles and link to the first one.
- Maintain photo order, layouts, covers and bilingual captions in `lib/gallery.ts`. The homepage and both locales share the photos. Keep the album order in the two `albums/meta.json` files in sync. Studio needs distinct names for `gallery.mdx` and `albums/`. Album URLs stay under `/gallery/` via `lib/content-path.mjs`.

## Automated checks

[GitHub Actions](./.github/workflows/verify.yml) runs the `pnpm verify` steps on pushes to `dev`, `main` and `codex/**`, and on pull requests targeting `dev` or `main`. No deployment credentials or deep clone are needed.

`pnpm check:content` compares heading levels, images, code block counts, update dates and indexing flags. It allows one existing Chinese-only hidden draft and three known differences in code block counts. Review translation meaning, substantive revisions and monthly log wording manually. See [performance comparison and retesting](./docs/performance.md).

## Commit 门禁检测机制

在每次帮助用户提交 commit 时，**必须先执行以下六项检查中适用的项目**，确保双语内容同步和导航配置正确。

### 检查 1: MDX 文档双语对应检查

**触发条件**: 本次 commit 在 `content/en/` 或 `content/zh/` 下新增或修改了 `.mdx` 文件

**检查步骤**:
1. 通过 `git status` 或 `git diff --cached` 识别新增/修改的 MDX 文件
2. 若在 `content/en/` 下有变更，检查 `content/zh/` 对应路径是否存在相同文件名
3. 若在 `content/zh/` 下有变更，检查 `content/en/` 对应路径是否存在相同文件名

**若文件缺失**:
- 提示用户缺少对应语言版本
- 询问是否需要在对应位置创建文件并填充翻译内容

**若文件存在，检查内容对应性**:
1. 读取双语版本文件内容
2. 比较核心结构：标题层级、图片引用、代码块数量
3. 若本次修改的内容在另一语言版本中未同步更新，提醒用户

### 检查 2: meta.json 导航配置检查

**关键文件**:
- `content/en/meta.json` / `content/zh/meta.json` - 根目录导航
- `content/{locale}/{subfolder}/meta.json` - 子目录导航

**检查步骤**:
1. 识别新增 MDX 文件所在的文件夹
2. 读取该文件夹对应的 `meta.json` 文件
3. 检查新文件的 basename (不含扩展名) 是否已在 meta 配置中定义

**若未定义**:
- 提示用户该文件未在导航中配置
- 建议在 `pages` 数组中添加 `"new-file"`，标题取自 frontmatter.title

### 检查 3: logs.mdx 更新日志检查

**文件位置**:
- `content/en/logs.mdx` - 英文更新日志
- `content/zh/logs.mdx` - 中文更新日志

**日志格式**:
```markdown
### YYYY-MM

* Published: [文章标题](./path/to/file.mdx)
* Updated: [文章标题](./path/to/file.mdx)
```

**检查步骤**:
1. 检查当前年月 (如 `### 2026-01`) 下是否有本次新增/修改文件的记录
2. /en 目录下，新增文件应使用 `Published:`，修改文件应使用 `Updated:`
3. /zh 目录下，新增文件应使用 `新增文档：`，修改文件应使用 `更新文档：`

### 检查 4: SEO frontmatter 完整性检查

**触发条件**: 本次 commit 在 `content/en/` 或 `content/zh/` 下新增 `.mdx` 文件

**检查步骤**:
1. 读取新增文件，确认顶部存在 `export const frontmatter = { description: '...' }`
2. `description` 字段不能为空字符串，且建议长度在 60–160 字符（搜索结果摘要常见上限）
3. 该 `description` 会被 `BlogPosting` JSON-LD schema 与 OG/Twitter card 复用，缺失会让搜索引擎与社交分享退化为站点级默认描述

**若缺失**:
- 提示用户该文件缺少 `description`
- 建议在文件顶部补充 `export const frontmatter = { description: '一句话描述本文要点' }`

### 检查 5: 图片 alt 与内链锚文本检查

**触发条件**: 本次 commit 在 `content/en/` 或 `content/zh/` 下新增或修改 `.mdx` 文件

**检查步骤**:
1. 扫描本次变更内容中的 `![alt](src)` 图片，确认 `alt` 文本非空且具有描述性
2. 扫描 `[文本](url)` 链接，确认锚文本不是「点击这里」「这里」「click here」「here」「link」「了解更多」等无描述性的占位词
3. 这两项直接影响搜索引擎理解图片含义和链接目标，也是无障碍体验的基础

**若发现问题**:
- 列出具体行号与问题类型（EMPTY_ALT / GENERIC_ANCHOR）
- 建议改写为描述图片内容或链接目的的文本

### 检查 6: 文章 publishedAt 是否需要更新

**背景**:
文章的最后更新日期由作者在 `frontmatter.publishedAt` 中手动维护，交给 Fumadocs 的 PageLastUpdate 显示。不要使用 Git 提交时间覆盖该日期。

这个时间是给读者看的「内容代表更新日期」，应该只在文章内容**实质性更新**时才往后调，避免 SEO 改一行字、修一个错别字也让所有文章看起来像刚翻新过。

**触发条件**: 本次 commit 在 `content/en/` 或 `content/zh/` 下新增或修改 `.mdx` 文件

**判断规则**:
- ✅ **应该更新 publishedAt**：新增文章、重写章节、补充新内容、修复事实错误、推翻论证、加入新比喻或新数据；中英文版应同步更新到同一日期
- ❌ **不应该更新 publishedAt**：批量改 `frontmatter.description`（SEO）、统一术语大小写、修错别字、调标点、只改一两个翻译腔短语、改图片 alt、改链接锚文本、纯格式化（如 prettier）、文件改名／重新编号
- ⚖️ **边界情况**：如果一次改动既包含实质内容、又包含批量小修，按"是否值得让读者重新看一眼"判断；倾向更新

**检查步骤**:
1. 通过 `git diff --cached` 看本次每个 mdx 的实际改动
2. 对每个文件按上面规则判断是否属于"实质内容更新"
3. 对应该更新的文件，确认 `frontmatter.publishedAt` 已被改到今天的日期（格式：`'YYYY-MM-DD'`）
4. 对不应更新的文件，确认 publishedAt 保持原值
5. **新增 mdx 必须含 `publishedAt` 字段**，否则 frontmatter 检查不通过

**若不一致**:
- 列出"应该更新但未更新"和"不应更新但已更新"的文件
- 询问用户每篇文章是否需要调整 publishedAt，再继续 commit

### 检查结果处理

| 检查项 | 通过 | 未通过 |
|--------|------|--------|
| 双语对应 | 继续 | 询问是否创建对应语言文件 |
| meta.json | 继续 | 提示并建议配置 |
| logs.mdx | 继续 | 提示并建议日志内容 |
| SEO description | 继续 | 提示并建议补充 frontmatter.description |
| 图片 alt / 链接锚文本 | 继续 | 列出问题并建议改写 |
| publishedAt 是否应更新 | 继续 | 列出建议、与用户确认每篇取值 |

**执行时机**: 用户请求 commit 时，先执行以上检查，全部通过或用户确认处理完问题后，再执行 commit 操作。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
