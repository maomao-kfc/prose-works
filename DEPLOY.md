# 《此间岁月》首次上线指南

目标是让原来的 https://prose-works.pages.dev/ 打开文集，同时沿用《北邙山》的统计。全程使用原 Cloudflare Pages 项目，不需要重新申请域名或新建 KV。

## 1. 先弄清文件放在哪里

在 Windows 上打开项目文件夹 `D:\wode\prose-works`，在此处打开 PowerShell。下文的命令都从这里运行。

```text
D:\wode\prose-works\
├─ package.json          构建命令入口
├─ src\content\works\    三篇 Markdown 原稿
├─ public\               插画、字体、脚本和管理页
├─ functions\api\        Pages 统计接口
├─ lib\                  接口共用的口令校验
└─ dist\                 构建生成的静态成品，留在原处
   ├─ index.html         文集首页
   ├─ works\             各篇文章
   ├─ archive\           归档
   └─ search.json        搜索索引
```

**不用移动 dist，也不用把里面的文件复制回根目录。** 本地的 dist 已被 Git 忽略，使用 Git 集成时 Cloudflare 会从源码重新生成一份。functions/ 与 dist/ 保持同级。控制台拖拽上传不会编译 functions/，会漏掉统计接口。根目录还有旧网页和本机文件，不能作为静态输出目录。

## 2. 找到原站并核对数据

1. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，进入 **Workers & Pages**，打开原来绑定 `prose-works.pages.dev` 的 **Pages** 项目。先在 **Deployments** 记下当前成功的生产部署，方便回退。
2. 打开 **Settings**，确认生产环境 **Production** 的 **Bindings** 中有 KV 变量 `VISIT_COUNTER`，指向原命名空间。不要改指向、清空数据或重建同名空间。
3. 在 **Settings → Variables and Secrets** 核对生产环境的 `ADMIN_TOKEN`，类型为 Secret。已经设置且值可靠就保留。若原站依赖旧默认口令，请设置新的独立口令并妥善保存。新版没有默认口令，缺少此项会禁止足迹查询及重置。不要把口令写入源码、截图或聊天。
4. 可在浏览器打开 [原计数接口](https://prose-works.pages.dev/api/count/prose-beimang)，记下返回的 count。直接打开是只读 GET。验证时不要点击重置。
5. 查看项目是否连接 GitHub 的 `prose-works` 仓库。已连接按第 4 节操作。若原项目是 Direct Upload，按第 5 节操作。两种方式选一种即可。

## 3. 本地构建并确认文章

```powershell
Set-Location 'D:\wode\prose-works'
git status --short --branch
npm.cmd ci
npm.cmd test
npm.cmd run build
```

每条命令成功后再继续。已安装依赖且锁文件未变时可略过 npm ci。看到构建完成后，确认 dist/index.html、dist/works/beimangshan/index.html 和 dist/search.json 存在。

本次三篇均为 `draft: false`，会全部公开。请确认《再次见到你》的暂定标题、《一生所有，干净自由》的润色稿以及日期、署名、关于页。若暂不展示某篇，设为 `draft: true` 后重新构建。公开仓库中的 Markdown 源文件仍可被看到，私人文件不要提交。

## 4. 原项目已连接 GitHub

### 4.1 先改 Cloudflare 构建设置，再推送

在原项目 **Settings → Build** 找到构建配置，点击 **Edit**。不同界面中可能显示为 Build configuration 或 Builds & deployments。

| 控制台字段 | 填写内容 |
| --- | --- |
| Framework preset | Astro，或手填下面两项 |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | 留空，默认仓库根目录 |
| Production branch | 核实为 `main`，见 Branch control |
| 自动生产部署 | 需要推送即上线时开启 |
| NODE_VERSION | 可在 Variables and Secrets 中添加普通变量 `22.20.0`，与已验证的本机版本一致 |

保存后不要重试旧提交。旧提交没有新版 package.json。若控制台显示的仓库或分支与这里不同，先核实，不要强行改绑。若设置了构建路径过滤，确保包含 src/、public/、functions/ 和 lib/。

### 4.2 只提交这次改造文件

在项目根目录执行。以下文件清单针对本次迁移，包含两份旧管理页的移动。原本未跟踪的 index261029.html 和 informalEssay.html 不在清单中。

```powershell
git branch --show-current
git add -- .gitignore README.md DEPLOY.md TEMPLATE.md package.json package-lock.json astro.config.mjs src public scripts functions lib tests footprints.html reset.html
git diff --cached --name-status
git diff --cached --stat
```

确认当前分支是 main。根目录 footprints.html、reset.html 显示删除或移动是正常的，检查 public/ 内有对应文件。核对没有私人稿件、口令、.local/、_incoming/、.wrangler/、dist/、preview.html 或其他无关文件。若有，先用 `git restore --staged -- 文件名` 取消对应暂存，工作区文件仍会保留。

确认内容后，在本机建立提交。

```powershell
git commit -m "将北邙山单篇站升级为《此间岁月》文集"
```

### 4.3 可选，先在 Cloudflare 看预览

如果只想先获得一个在线预览链接，确认项目允许非生产分支的预览部署，且下列分支名与生产分支不同。预览网址可能公开可访问。预览环境应使用独立测试 KV，避免管理操作影响生产数据。

```powershell
git push origin HEAD:refs/heads/codex/renjian-preview
```

打开 **Deployments** 中对应的 **Preview** 链接。此步会把代码推送到远端预览分支，不会替换 main 的正式站。预览域名不会触发《北邙山》自动统计。

### 4.4 正式上线

**下面的命令会推送到生产分支。** 在原项目开启 main 自动部署时会触发上线。若仓库要求通过 PR 合并，改用预览分支向 main 发起 PR，合并后触发部署。推送被拒绝时不要使用强制推送。

```powershell
git push origin main
```

在 **Workers & Pages → 原项目 → Deployments** 查看最新生产部署的构建日志，确认对应本次提交且状态为 Success。然后跳到第 6 节。

## 5. 仅当原项目是 Direct Upload

检查原项目名与生产分支。以下示例假设分别为 prose-works 和 main。使用本机已有的 Wrangler 4，在仓库根目录执行。先完成第 2、3 节。

```powershell
wrangler.cmd login
wrangler.cmd pages project list
```

确认账号和项目后，可先发到非生产分支预览。此命令会将当前构建与 Functions 上传到 Cloudflare。

```powershell
wrangler.cmd pages deploy dist --project-name prose-works --branch codex/renjian-preview
```

**确认要替换正式站后**再执行下面一条。不要进入 dist/ 运行，否则无法从当前目录发现 functions/。如果 CLI 提示创建新项目，先取消并重新核对账号和项目名。

```powershell
wrangler.cmd pages deploy dist --project-name prose-works --branch main
```

## 6. 上线检查与回退

- [首页](https://prose-works.pages.dev/) 应显示雪山背景和文集，旧根链接现在进入文集。
- [北邙山](https://prose-works.pages.dev/works/beimangshan/) 有九章，目录能跳转。进入正式域名的文章页会正常记录阅读足迹。已有去重标记的浏览器刷新不会重复增加人数。
- [归档](https://prose-works.pages.dev/archive/) 有已发布作品。试搜“船票”，再用手机检查字号和夜间模式。
- [计数接口](https://prose-works.pages.dev/api/count/prose-beimang) 应返回 JSON，历史数值延续。若返回 HTML 或 404，检查仓库根的 functions/ 是否随项目部署。若报 500，核对生产环境的 VISIT_COUNTER 绑定和 Functions 日志。若意外为零，先核对原 KV，不要重置。
- 管理页仍为 /footprints.html 和 /reset.html。查询及重置需要 ADMIN_TOKEN。不要用生产归零操作测试权限。
- 需要回退时，在原项目 **Deployments → All deployments** 找到第 2 节记下的成功生产版本，点 **⋯ → Rollback to this deployment**。回滚部署不会恢复或清空 KV。后续推送前先修复源码或构建设置，避免再次自动发布问题版本。

以后走 Git 集成时，改文章只需编辑 src/content/works/ 下对应的 Markdown，构建确认后提交并推送改动。若继续用 Direct Upload，每次改稿后重新执行构建与手动发布。

## 官方说明

[构建命令与目录](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Git 集成](https://developers.cloudflare.com/pages/get-started/git-integration/) · [分支部署](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) · [Functions 目录](https://developers.cloudflare.com/pages/functions/get-started/) · [KV 绑定](https://developers.cloudflare.com/pages/functions/bindings/) · [手动上传](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [回退](https://developers.cloudflare.com/pages/configuration/rollbacks/)
