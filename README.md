# SUMA Slide Workflow

Jared 口述一页，Codex 整理成可播放的 Slide 和分步讲师稿。动画和讲师稿都确认后，再继续下一页。新课独立存档，共用同一个讲师台。

## 新对话怎么用

直接在 Codex 说「用回 SUMA Slide Workflow，帮我开一门《Facebook Ads》。第一页我来讲。」

1. 核对 [SUMA Slide Engine](https://github.com/qiwei95/suma-slide-engine) 的 main。首次缺少引擎会下载，已有安装会安全更新。
2. 新课会先检查本机目录和 GitHub 是否重名。创建初始封面后，在 qiwei95 名下建立独立的私有仓库，上传初始文件，核对仓库身份、私有状态及 main 上的提交。目录名用小写英文和连字符，例如 facebook-ads-slides。
3. 在这台 Mac 上用 Chrome 打开共用讲师台的备课页。每次端口可能不同，保留运行中的服务。点「标签页投影」打开学员画面。上课后按 Control + C 结束服务。
4. 备课手改、录音和待审内容留在本机。初始备份只含封面、说明、启动器、素材目录占位文件和忽略规则。确认一页后，Codex 按课程流程将已确认的源码和素材同步到该课的私有库。

续课时说「用回 SUMA Slide Workflow，继续 OpenAI Ads，打开 Module 05 的 Slide 17」。续课会复用已有课程与仓库。日常入口是共用讲师台。旧的离线 HTML 仍可用，内容保留在导出当时的版本。

## 安装与命令

安装时把本仓库的 SKILL.md、agents 和 scripts 放在同一个 Codex 技能目录。需要 Node.js 22、Git 和已登录 qiwei95 的 GitHub CLI，且 Git 可以访问私有库。引擎优先使用 SUMA_SLIDE_ENGINE 指定的目录，接着找并列安装的引擎，最后使用 Jared 工作区的 tools/suma-slide-engine。语音功能另需[本机环境](https://github.com/qiwei95/suma-slide-engine#文件与运行环境)。

从工作区根目录运行以下命令可打开现有课程。

```sh
S="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"
node "$S" serve projects/openai-ads-slides
```

第一次开新课才运行下面这条命令。它会在 GitHub 创建真实的私有仓库。

```sh
node "$S" new projects/facebook-ads-slides --title "Facebook Ads"
```

- 新课可双击课程目录中的「启动讲师台.command」。有 Workflow 时先检查 Engine，只有共用引擎的电脑也可打开。旧课原有的启动器保持原样，经 Workflow 续课就会检查更新。
- 想先在本机做，给 new 加 `--local-only`。同时指定 `--offline` 会跳过联网检查，新课启动器也沿用离线方式。恢复联网时可通过上面的 serve 命令重新检查引擎。
- `--no-open` 启动服务但不唤起浏览器。新课加 `--no-serve` 就只完成建课。只想更新引擎时用 `node "$S" update`。旧课的 serve 在 GitHub 暂时无法连接时会明确提示使用本机版本。
- 碰到重名、其他 GitHub 账号或引擎存在本机改动时，先核对原项目。不会强制覆盖或自动改为公开。若初次提交或推送中断，保留课程目录和 Git 记录，核对后用 `node "$S" resume projects/facebook-ads-slides` 恢复初次备份。仅复用该次已核对的仓库。创建请求结果不明时，先核实 GitHub 有无同名库。
- `check` 与 `build` 使用本机引擎，可配合 `--review` 核对或导出待审稿。确认前先试看动画，逐页调整画面和讲稿。

## 文件

- [SKILL.md](SKILL.md) 说明新课、续课和逐页确认的分工。
- [agents/openai.yaml](agents/openai.yaml) 提供 Codex 菜单和新对话提示。
- [scripts/slides.mjs](scripts/slides.mjs) 负责开课、编译、检查和打开共用讲师台。
- [scripts/github.mjs](scripts/github.mjs) 负责更新引擎、创建私有库、首次上传和恢复。
- [test](test/) 包含隔离的建课、Git 和 Chrome 测试。

## 来源与验证

2026-12-18 根据 Jared 确认的工作方式更新。代码以本仓库 main 为准，本机安装目录使用相同的四个运行文件。检查范围、复测步骤和限制见 [VERIFY.md](VERIFY.md)。

## 变更记录

- 2026-12-18　加入共用引擎更新、独立私有课程库、默认打开备课页。保留本机、离线和只看内容的用法。
- 2026-12-18　接入共用引擎，区分新课和续课。
