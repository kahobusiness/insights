# 👀 Insights

一个关于 AI、产品设计、旅行的杂谈博客。

👉 [点击访问](https://insights.kaho.io)

* 基于 Next.js + [Fumadocs](https://www.fumadocs.dev/)
* 利用 Vercel 部署
* 利用 GitHub 托管
* 在电脑上用 VS Code 开发站点，用 Typora 编辑 Markdown，也可以用 Fumadocs Studio 直接写 MDX
* 在 iPad 端利用 Working Copy 与 GitHub 仓库连接并进行内容管理，利用 Tiao 进行 Markdown 内容编辑

方案基本免费（为了体验购买了一个域名做绑定），服务稳定，在国内外都有不错的访问速度，PC/Mobile 上都可以愉快阅读，可以利用 git 实现多端同步和版本管理，可以利用 iPad 来写愉快写文，总体上找到了一个比较满意的解决方案。

小站会不定期更新一些产品经理的工作心得、工具产品体验分享、旅游见闻等。希望能对你有帮助或启发 ❤️

### 本地写作

使用 Node.js 24 和 pnpm 11.9.0。首次使用先运行 `pnpm install --frozen-lockfile`，之后在项目根目录运行 `pnpm write` 即可。

1. 浏览器会打开 [Fumadocs Studio](http://localhost:5180)。按 `⌘K` 或 `Ctrl+K` 搜索文件路径，选择 `zh/` 或 `en/` 下的文章。正文会自动保存到 `content/`，右上角的 MDX 标签可以编辑源码。
2. 点击右下角的「预览文章 ↗」，在新标签页查看[本地博客](http://localhost:3000)的实际排版和交互组件。保存后预览会更新。写完等到显示 Saved，再在终端按 `Ctrl+C` 关闭两个服务。

* **新文章**用 `pnpm new-post ai-era/my-post --zh "中文标题" --en "English title"` 创建，保留双语导航和日志。预览前先在两篇文章的 MDX 源码里填好 `description`。
* **图片**可以直接粘贴或拖入，单张最大 10 MiB，支持 PNG、JPEG、WebP、GIF 和 AVIF。图片会保存到 `public/my-post/` 这样的目录。两种语言共用同一图片路径，请分别填写有意义的替代文本。
* **数学公式**用 `$x^2$` 写行内公式，用单独成行的 `$$` 包围独立公式。两种写法都能实时预览。表示金额时把美元符号写成 `\$`。

--

This is a casual blog about AI, product design, and travel.

👉 [Visit the blog](https://insights.kaho.io)

* Built with Next.js + [Fumadocs](https://www.fumadocs.dev/)
* Deployed via Vercel
* Hosted on GitHub
* On desktop, I use VS Code for development and Typora for Markdown. Fumadocs Studio also supports visual MDX editing.
* On iPad, Working Copy is used to connect with the GitHub repository for content management, and Tiao is used for Markdown editing

The solution is basically free (I bought a domain for a better experience), stable in service, and offers good access speed both domestically and internationally. It’s enjoyable to read on both PC and mobile. With git, multi-device synchronization and version management are possible. Writing on iPad is also a pleasure. Overall, I’ve found a solution I’m quite satisfied with.

This site will be updated from time to time with insights from a product manager’s work, tool/product experience sharing, travel stories, and more. I hope it can be helpful or inspiring to you ❤️

### Writing locally

Use Node.js 24 and pnpm 11.9.0. Run `pnpm install --frozen-lockfile` once, then run `pnpm write` from the project root.

1. [Fumadocs Studio](http://localhost:5180) opens in your browser. Press `⌘K` or `Ctrl+K` and search for a file under `zh/` or `en/`. Studio autosaves to `content/`. Use the MDX tab to edit the source.
2. Click **预览文章 ↗** at the bottom right to open the current article on the [local blog](http://localhost:3000). The preview shows the site's layout and interactive components and updates on save. Wait for Saved, then press `Ctrl+C` in the terminal to stop both servers.

* **New articles** start with `pnpm new-post ai-era/my-post --zh "中文标题" --en "English title"` to keep navigation and logs in sync. Fill in `description` in both MDX files before previewing.
* **Images** can be pasted or dropped into Studio. PNG, JPEG, WebP, GIF and AVIF files up to 10 MiB each go into a folder such as `public/my-post/`. Use the same image path in both languages and write descriptive alt text for each translation.
* **Math** renders live. Use `$x^2$` for inline math and put `$$` on separate lines around display math. Escape currency symbols as `\$`.

![Insights 首页，展示 AI、产品设计和旅行系列卡片](public/preview.png)
