# 👀 Insights

一个关于 AI、产品设计、旅行的杂谈博客。

👉 [点击访问](https://insights.kaho.io)

* 基于 Next.js + [Fumadocs](https://www.fumadocs.dev/)
* 利用 Vercel 部署
* 利用 GitHub 托管
* 在 PC 端利用 VSCode 对站点进行开发，利用 Typora 进行 Markdown 内容编辑
* 在 iPad 端利用 Working Copy 与 GitHub 仓库连接并进行内容管理，利用 Tiao 进行 Markdown 内容编辑

方案基本免费（为了体验购买了一个域名做绑定），服务稳定，在国内外都有不错的访问速度，PC/Mobile 上都可以愉快阅读，可以利用 git 实现多端同步和版本管理，可以利用 iPad 来写愉快写文，总体上找到了一个比较满意的解决方案。

小站会不定期更新一些产品经理的工作心得、工具产品体验分享、旅游见闻等。希望能对你有帮助或启发 ❤️

--

This is a casual blog about AI, product design, and travel.

👉 [Visit the blog](https://insights.kaho.io)

* Built with Next.js + [Fumadocs](https://www.fumadocs.dev/)
* Deployed via Vercel
* Hosted on GitHub
* On PC, site development is done with VSCode, and Markdown content is edited with Typora
* On iPad, Working Copy is used to connect with the GitHub repository for content management, and Tiao is used for Markdown editing

The solution is basically free (I bought a domain for a better experience), stable in service, and offers good access speed both domestically and internationally. It’s enjoyable to read on both PC and mobile. With git, multi-device synchronization and version management are possible. Writing on iPad is also a pleasure. Overall, I’ve found a solution I’m quite satisfied with.

This site will be updated from time to time with insights from a product manager’s work, tool/product experience sharing, travel stories, and more. I hope it can be helpful or inspiring to you ❤️


![preview](public/preview.png)

## 本地开发 / Development

使用 Node.js 24 和 pnpm 11.9.0。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

生产构建会生成 Pagefind 双语搜索索引。开发环境使用上一次构建的索引。

### 新增双语文章

在已有栏目下运行一次命令。路径相对于语言目录，不含扩展名。

```sh
pnpm new-post ai-era/my-post --zh "我的文章" --en "My article"
```

命令会创建两份 MDX，将链接追加到两份 `meta.json`，再写入两份 `logs.mdx`。默认使用上海当天的日期，可加 `--date 2026-12-23` 指定首发日期。两边已有同名文件时会停止，原文件保持不变。

打开两篇文章，分别填写 `description` 和正文。默认用 `title` 作为正文标题和 SEO 标题。有单独的长标题时填 `heading`，需要另设分享标题时填 `seoTitle`。不必重复写 H1。要调整目录顺序，可同步移动两边 `meta.json` 中的条目。也可继续直接编辑 MDX，详见 [提交检查](./AGENTS.md)。

### 自动检查

```sh
pnpm check:content  # 日常写作时检查双语内容、目录和日志链接
pnpm verify         # 顺序运行内容检查、测试、生产构建、页面和索引校验
pnpm start          # 预览构建后的站点
```

[GitHub Actions](./.github/workflows/verify.yml) 在推送到 dev、main、codex/** 以及向 dev 或 main 提交 PR 时执行相同检查。无需部署凭据或完整 Git 历史。双语检查比较标题层级、图片、代码块、更新日期和索引状态，允许原有的中文隐藏草稿及三组已知的代码块数量差异。翻译语义、文章是否实质更新和当月更新日志的措辞仍需人工判断。

[迁移性能对照与复测方法](./docs/performance.md)

### 发布与维护

- 文章的 `firstPublishedAt` 记录该语言版本首次公开日期，`publishedAt` 仍是作者指定的内容更新日期。两者使用 YYYY-MM-DD。历史首发日按首次进入 main 的正文记录一次性回填，追溯改名并跳过翻译占位页。草稿和未完成的占位页省略首发日。构建无需 Git 历史。
- 首页按更新日期排序，最近三篇文章以卡片展示，其余文章每页展示 10 篇。可用 `cover` 指定文章缩略图。
- 要把系列展示在首页，在中英文系列目录的 `meta.json` 中增加 `"featured": { "cover": "/home/example.webp", "description": "系列简介" }`。封面放在 `public` 下。可用 `featured.title` 覆盖目录标题，`featured.tone` 可选 `ink`（默认）、`green`、`paper` 或 `blue`。双语封面和配色保持一致。首页按目录树顺序展示，链接指向该目录下首篇公开文章，篇数只统计直属公开文章。
- 在 `lib/japan.ts` 维护相册顺序、封面和双语图注。中英文相册及首页共用这份清单。
