<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="SUMA Slide Workflow：讲师一次讲完，AI 做完整门课，讲师在一个选稿页里选完">
</p>

一个 Codex Skill，把讲师的一次口述做成一整门有动画、有讲师稿的 HTML 课件。你只出现三次：**讲内容、看清单、选稿。**

*One briefing, one build, one review: whole courses with animations and presenter notes.*

它和引擎是两个仓库，各管一半：

| 仓库 | 负责 |
|---|---|
| **suma-slide-workflow**（本仓库） | 「怎么做」：开新课、续课、清单、选稿、建私有库、同步 GitHub |
| [**suma-slide-engine**](https://github.com/qiwei95/suma-slide-engine) | 「怎么播」：讲师台、选稿页、学员播放器、编译、导出、语音工具 |
| `<课程名>-slides` | 每门课一个独立的私有仓库，只存课程内容 |

> [!IMPORTANT]
> 这是照 SUMA 自己的做法写的。自动建库只认 GitHub 账号 **qiwei95**（写在 `scripts/github.mjs`）。用别的账号时，开新课要加 `--local-only`，课程只留在本机。

## 开一门新课

直接在 Codex 说：

> 用回 SUMA Slide Workflow，帮我开一门《Facebook Ads》。我一次讲完，你先给我清单。

| 谁 | 做什么 |
|---|---|
| AI | 核对引擎，建好课程目录和独立的**私有仓库**，上传初始封面 |
| **你** | **一次讲完内容** |
| AI | 给清单：每页一句话，重点页标 ★ |
| **你** | **看清单，点头才开始做** |
| AI | 画面和讲师稿一次做完，★ 页各做两个版本。中途不会一直问你 |
| **你** | **在选稿页看完整门课**：两个版本选一个，要改的写一句，不写就是可以。按「复制结果」贴回对话 |
| AI | 只改你点名的地方。再打开时，只有改过的页会重新问你 |

没有意见后打开讲师台，点 **「打开投影」** 上课。确认的内容才同步到这门课的私有库，手改、录音和待审内容留在本机。

想一页一页来也可以，直接说就行。

## 继续旧课

> 用回 SUMA Slide Workflow，继续 OpenAI Ads，打开 Module 05 的 Slide 17

续课会沿用已有的课程和仓库。日常入口是共用讲师台。旧的离线 HTML 也还能用，内容停留在当时导出的版本。

## 安装

把本仓库的 `SKILL.md`、`agents/` 和 `scripts/` 放进同一个 Codex 技能目录，例如 `~/.codex/skills/suma-slide-workflow/`。

| 需要 | 说明 |
|---|---|
| macOS 和 Chrome | 启动器和自动打开网页用到。其他系统没有测试过 |
| Node.js 22 | 运行脚本 |
| Git | 下载引擎、保存课程。要同步课程就需要能访问你的私有库 |
| GitHub CLI | 只有自动建私有库时才需要，并已登录 **qiwei95** |
| 引擎 | 依次找 `SUMA_SLIDE_ENGINE` 指定的目录、并列安装的 `suma-slide-engine`，最后是 `~/Desktop/Claude/tools/suma-slide-engine`。没有就在那里自动下载 |
| 语音功能（选用） | 另外需要[本机环境](https://github.com/qiwei95/suma-slide-engine#语音改稿需要什么) |

工作区不在上面的预设位置时，先把 `SUMA_SLIDE_ENGINE` 设为你想放引擎的目录。

## 命令

平时在 Codex 里说话就够了。要自己运行时，从工作区根目录开始。

**打开现有课程**：

```sh
S="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"
node "$S" serve projects/openai-ads-slides
```

**开新课**（只在第一次开课时运行）：

```sh
node "$S" new projects/facebook-ads-slides --title "Facebook Ads"
```

> [!WARNING]
> `new` 会在 GitHub **真的创建一个私有仓库**。只想在本机试，加 `--local-only`。

| 命令 | 作用 |
|---|---|
| `new <目录> --title "课名"` | 更新引擎、建独立私有库、上传封面、启动讲师台 |
| `serve <目录>` | 打开已有课程，不会建仓库 |
| `pick <目录> [--review]` | 打开选稿页。旧课也能用来整门复查 |
| `update` | 只更新引擎 |
| `resume <目录>` | 初次提交或推送中断后，恢复初次备份 |
| `check <目录> [--review]` | 用本机引擎检查课程 |
| `build <目录> [--draft \| --review]` | 用本机引擎导出课程或待审稿 |

可以加在命令后面的选项：

| 选项 | 作用 |
|---|---|
| `--local-only` | 只在本机做，不建 GitHub 仓库 |
| `--offline` | 跳过联网检查。开新课时要配合 `--local-only`，新课的启动器也用离线方式 |
| `--no-open` | 启动服务但不打开浏览器 |
| `--no-serve` | 新课只建好，不启动 |
| `--review` | 核对或导出待审稿 |

目录名用小写英文加连字符，例如 `facebook-ads-slides`。

## 安全与限制

- 选稿页和讲师台都含讲师稿，不要发给学生。学生只收 `build` 生成的 `dist/index.html`。
- 遇到重名、别的 GitHub 账号，或者引擎有本机改动时，会先停下来，**不会强制覆盖，也不会自动改成公开**。
- 建库和首次上传只用模拟的 GitHub 测试过。整门课的流程用一门 12 页的试做课走过一次，详情见 [VERIFY.md](VERIFY.md)。
- 启动器、断网和上传中断时怎么办，看[特殊情况](docs/development.md#安全机制与特殊情况)。

做课流程、讲师稿和画面的标准都在 [SKILL.md](SKILL.md)。想改脚本，看[开发与维护](docs/development.md)。
