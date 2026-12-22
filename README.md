# 此间岁月

毛江俊的个人文学作品站。Astro 将 Markdown 生成静态页面，原 Cloudflare Pages Functions 继续处理《北邙山》的访问统计和阅读足迹。

## 新增、修改和撤下作品

1. 把根目录的 `TEMPLATE.md` 复制到 `src/content/works/`，例如 `first-snow.md`。建议文件名用英文小写字母、数字和短横线，网址为 `/works/first-snow/`。
2. 编辑开头两行 `---` 之间的资料。填写标题 title、日期 date、分类 category 和摘要 summary。日期加引号，写成 `"2026-12"` 或 `"2026-12-21"`。分类可自定。需要副标题时填写 `subtitle`，它会显示在文章标题下方并参与搜索。省略 `summary` 时，首页卡片会使用副标题。
3. image 可省略，默认雪山湖景。也可填 `/spring.webp`、`/autumn.webp` 或 `/hills.webp`。自选封面放在 public/ 内，路径从 / 写起。dedication 可选，填写落款前的题献。
4. 在第二行分隔线下写正文。段落之间留空行，`## 章节名` 会生成目录和跳转锚点，`> 题记` 会排成引文。
5. 确认可公开后，将 `draft: true` 改为 `draft: false`。保存后开发服务器会更新。构建会自动生成按日期倒序的首页、分类筛选、正文索引、归档、文章页面与相邻篇目。日期仅用于显示和排序，没有定时发布功能。

修改已发文章时直接编辑原 Markdown，保留文件名，以免分享链接失效。改动二级标题会改变该章的锚点。撤下作品可设 `draft: true` 后重新构建和部署。未写 draft 也按草稿处理。

草稿不会进入成品，但 Git 仓库的读者仍能看到已提交的源文件。私人稿件、备忘、密钥不要放进公开仓库。public/ 的每个文件都会发布，包括未被文章引用的图片。

## 本地写作与检查

在项目根目录使用 Node.js 22.12+（本次为 22.20.0）与 npm。

| 命令 | 用途 |
| --- | --- |
| `npm ci` | 首次安装或锁文件更新后安装依赖 |
| `npm run dev` | 开发预览，按终端网址打开，通常为 http://localhost:4321/ |
| `npm run build` | 生成 dist/ |
| `npm run preview` | 查看已构建的静态站，不含 Functions |
| `npm run offline` | 重新构建并生成根目录 preview.html，可离线双击阅读 |
| `npm test` | 在内存中验证去重、足迹、预览隔离与管理口令 |
| `npm run pages:dev` | 构建后用本机已安装的 Wrangler 4 启动 http://127.0.0.1:8788/，包含本地 Functions 和模拟 KV |

用 Ctrl+C 停止服务。Pages 预览从 dist/ 读取静态文件，改稿后要重新构建。为保护旧仓库跟踪的 .wrangler/tmp 文件，预览命令在 .local/pages-preview/ 运行 Functions 副本，修改 functions/ 或 lib/ 后需重启。测试管理功能可在 .local/pages-preview/.dev.vars 中单独定义本机 ADMIN_TOKEN，切勿用线上口令。预览只供本机使用。

## 从单篇网站迁移

- 原项目由根目录 index.html 直接展示《北邙山》，两个接口在 functions/api/，部署依赖 Pages 控制台。仓库未提供独立 Worker 或 Wrangler 生产配置。
- 新首页为 src/pages/index.astro。根目录旧 index.html 保留作原稿对照，旧 HTML 和 _incoming/ 不参与构建。不要双击旧 index.html 预览新版。
- 原根网址及指向根网址的二维码打开文集，导航和首页卡片均可直达 `/works/beimangshan/`。原页无章节 id，新页由九个二级标题生成锚点。仓库中未找到可单独核对的二维码。
- 《北邙山》的可见正文、题记与章节经逐段比对一致。修改请用 src/content/works/beimangshan.md，保留这个文件名以沿用专属入口和统计。
- 《一生所有，干净自由》沿用参考工程的润色稿，《再次见到你》为暂定题名。三篇均沿用参考工程的公开标志。首次上线前确认题名、日期、公开范围和关于页文案。
- 首页和阅读样式见 src/styles/，导航见 src/components/Shell.astro，文章页见 src/pages/works/[...slug].astro。插图及马善政字体子集随 public/ 提供，授权见 MaShanZheng-OFL.txt。

## 统计与管理

- 仅在原域名 prose-works.pages.dev 顶层打开《北邙山》时，public/beimang.js 才触发计数、足迹与原 Cloudflare Web Analytics。文集首页、其他作品、本机和离线版不计入该篇。变更域名时同步检查此脚本、两个接口的来源白名单及 Analytics 设置。
- `/api/count/prose-beimang` 沿用原 KV 键。首次访问 POST，之后 GET。Cookie hasVisited_v7 为一年，localStorage 同名标记持续有效，任一存在即去重。失败时沿用本机计数和短期标记。
- `/api/visit-log` 沿用 visitor_id_v1 与 visitor: 前缀的记录。进入记录次数，每 30 秒心跳，离开累计停留时长。明细只供作者查看。
- 管理页移到 public/，旧网址 `/footprints.html?token=管理口令`、`/reset.html` 保持可用。口令放入网址会留在历史记录中，请勿分享管理链接。管理页向 API 发送验证请求头。旧足迹查询仍兼容 URL 参数。重置在服务端再次校验，未设置 ADMIN_TOKEN 时拒绝查询和重置，无默认口令。

## 首次切换 Cloudflare Pages

本地修改不会更新线上设置。确认效果后，使用原 Pages 项目及其 Git 集成。

1. 在首次推送新版之前，将 Pages 构建命令从空改为 `npm run build`，输出目录从仓库根改为 `dist`，项目根目录保持仓库根。使用兼容的 Node.js 版本，例如 NODE_VERSION 设为 22.20.0。
2. 核对生产环境 VISIT_COUNTER 仍绑定原 KV 命名空间，ADMIN_TOKEN 仍为 Secret。不要新建替换原 KV，不要清零。测试部署使用独立的测试 KV。
3. 本机执行 `npm test` 和 `npm run build`。确认 dist/ 仅含公开页面、搜索索引、管理页、脚本、字体授权及插图。不要上传仓库根、.local/、.wrangler/、_incoming/ 或 preview.html。
4. 确认后再把新版源码、package.json、锁文件、functions/、lib/、public/ 等提交并推送至原项目设置的生产分支。Pages 从根目录编译 Functions 并发布 dist/。只上传静态文件会缺少统计后端。
5. 后续改稿只需提交对应 Markdown 和新增配图，推送后由原 Git 集成重建。上线后检查首页、文章、管理页和统计。勿用重置按钮测试生产数据。

参考 [Pages 构建设置](https://developers.cloudflare.com/pages/configuration/build-configuration/)、[Functions 本地开发](https://developers.cloudflare.com/pages/functions/local-development/) 和 [KV 绑定](https://developers.cloudflare.com/pages/functions/bindings/)。

## 回退

本次合并前的原文件备份在本机 `.local/pre-renjian-20261221/`，原入口仍在根目录。回退前先另存合并后的新增稿件和后续改动。停止预览，将新加的 src/、public/、scripts/、lib/、tests/、Astro 配置、文章模板与 npm 文件移到项目外暂存，按需从备份恢复原 README、.gitignore、管理页与 functions/。保留原有未跟踪稿件，不使用整库清理命令。

若日后线上需要回退，在 Pages 选择此前成功的部署回滚，并核对后续构建设置与对应源码版本。不要将当前仓库根目录重新作为静态发布目录。回滚页面和代码不需要改动 KV 数据。

原创文字，未经许可请勿转载。

## 部署命令
git add src/content/works/

git commit -m "更新文章内容"

git push origin main
