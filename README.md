<div align="center">

<img src="https://raw.githubusercontent.com/qiwei95/suma-slide-engine/main/src/suma-college.webp" alt="SUMA College" width="260">

# SUMA Slide Workflow

**讲师一次讲完，AI 做完整门课，讲师一次选完**

*One briefing, one build, one review: whole courses with animations and presenter notes.*

![Codex Skill](https://img.shields.io/badge/Codex-Skill-412991)
![Node](https://img.shields.io/badge/node-22-339933?logo=nodedotjs&logoColor=white)
![Platform](https://img.shields.io/badge/platform-macOS-000000?logo=apple&logoColor=white)
![Engine](https://img.shields.io/badge/engine-suma--slide--engine-1f3a68)

[工作方式](#-工作方式) · [怎么用](#-新对话怎么用) · [安装与命令](#-安装与命令) · [文件](#-文件) · [验证记录](VERIFY.md)

</div>

---

你只出现三次：**讲内容、看清单、选稿。** 每门新课独立存档，共用同一个讲师台（[SUMA Slide Engine](https://github.com/qiwei95/suma-slide-engine)）。

## 🔁 工作方式

```mermaid
flowchart LR
    A["🎤 讲师一次讲完"] --> B["📋 AI 给清单<br/>每页一句话"]
    B --> C["🧠 AI 做完整门<br/>重点页两个版本"]
    C --> D["✅ 选稿页<br/>一次选完"]
    D -- "只改点名的页" --> C
    D -- "没有意见" --> E["🖥️ 讲师台<br/>同步私有库"]
```

两个仓库的分工：

| 仓库 | 负责 |
|---|---|
| **suma-slide-workflow**（本仓库） | 「怎么做」：开新课、续课、清单、选稿、建私有库、同步 GitHub |
| [**suma-slide-engine**](https://github.com/qiwei95/suma-slide-engine) | 「怎么播」：讲师台、选稿页、学员播放器、编译、导出、语音工具 |
| `<课程名>-slides` | 每门课一个独立的私有仓库，只存课程内容 |

## 💬 新对话怎么用

### 开新课

直接在 Codex 说：

> 用回 SUMA Slide Workflow，帮我开一门《Facebook Ads》。我一次讲完，你先给我清单。

接下来会自动做这几步：

1. **核对引擎**：检查 [SUMA Slide Engine](https://github.com/qiwei95/suma-slide-engine) 的 main。第一次没装引擎会下载，已经装了就安全更新。
2. **建课和建库**：先检查本机目录和 GitHub 有没有重名。做好初始封面后，在 qiwei95 名下建一个独立的**私有仓库**，上传初始文件，再核对仓库身份、私有状态和 main 上的提交。目录名用小写英文加连字符，例如 `facebook-ads-slides`。
3. **清单**：你讲完后，AI 回每页一句话，重点页标 ★。你点头才开始做。
4. **做完整门**：画面和讲师稿一次做完，★ 页各做两个版本。中途不会一直问你。
5. **选稿页**：在一个网页看完整门课。两个版本选一个，要改的写一句，不写就是可以。按「复制结果」贴回对话。
6. **照结果改**：只改你点名的地方。再打开时，只有改过的页会重新问你。
7. **上课和存档**：没有意见后打开讲师台，点 **「标签页投影」** 上课。确认的内容才同步到这门课的私有库，手改、录音和待审内容留在本机。

想一页一页来也可以，直接说就行。

### 续课

> 用回 SUMA Slide Workflow，继续 OpenAI Ads，打开 Module 05 的 Slide 17

续课会沿用已有的课程和仓库。日常入口是共用讲师台。旧的离线 HTML 也还能用，内容停留在当时导出的版本。

## 🔧 安装与命令

把本仓库的 `SKILL.md`、`agents/` 和 `scripts/` 放进同一个 Codex 技能目录。

| 需要 | 说明 |
|---|---|
| Node.js 22 | 运行脚本 |
| Git | 能访问私有库 |
| GitHub CLI | 已登录 **qiwei95**（账号写在 `scripts/github.mjs`） |
| 引擎位置 | 依次找 `SUMA_SLIDE_ENGINE` 指定的目录、并列安装的引擎，最后用 Jared 工作区的 `tools/suma-slide-engine` |
| 语音功能 | 另外需要[本机环境](https://github.com/qiwei95/suma-slide-engine#-文件与运行环境) |

**打开现有课程**（从工作区根目录运行）：

```sh
S="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"
node "$S" serve projects/openai-ads-slides
```

**开新课**（只在第一次开课时运行）：

```sh
node "$S" new projects/facebook-ads-slides --title "Facebook Ads"
```

> [!WARNING]
> `new` 会在 GitHub **真的创建一个私有仓库**。

### 全部命令

| 命令 | 作用 |
|---|---|
| `new <目录> --title "课名"` | 更新引擎、建独立私有库、上传封面、启动讲师台 |
| `serve <目录>` | 打开已有课程，不会建仓库 |
| `pick <目录> [--review]` | 打开选稿页。旧课也能用来整门复查 |
| `update` | 只更新引擎 |
| `resume <目录>` | 初次提交或推送中断后，恢复初次备份 |
| `check <目录> [--review]` | 用本机引擎检查课程 |
| `build <目录> [--draft \| --review]` | 用本机引擎导出课程或待审稿 |

### 常用选项

| 选项 | 作用 |
|---|---|
| `--local-only` | 只在本机做，不建 GitHub 仓库 |
| `--offline` | 跳过联网检查（配合 `--local-only`），新课的启动器也用离线方式 |
| `--no-open` | 启动服务但不打开浏览器 |
| `--no-serve` | 新课只建好，不启动 |
| `--review` | 核对或导出待审稿 |

<details>
<summary><b>🛡️ 安全机制与特殊情况</b></summary>

- 新课可以双击课程目录里的 **「启动讲师台.command」**。装了 Workflow 时会先检查 Engine，只有共用引擎的电脑也能打开。旧课原来的启动器保持不变，经 Workflow 续课时才会检查更新。
- 恢复联网后，可以用上面的 `serve` 命令重新检查引擎。旧课的 `serve` 在 GitHub 暂时连不上时，会明确提示改用本机版本。
- 遇到重名、别的 GitHub 账号，或者引擎有本机改动时，会先停下来核对原项目，**不会强制覆盖，也不会自动改成公开**。
- 初次提交或推送中断时，课程目录和 Git 记录会保留。核对后用 `node "$S" resume projects/facebook-ads-slides` 恢复初次备份，只复用这次已核对的仓库。创建请求结果不明时，先确认 GitHub 上有没有同名库。

</details>

## 📁 文件

| 文件 | 用途 |
|---|---|
| [SKILL.md](SKILL.md) | 做课流程、讲师稿和画面的标准 |
| [agents/openai.yaml](agents/openai.yaml) | Codex 菜单和新对话提示 |
| [scripts/slides.mjs](scripts/slides.mjs) | 开课、编译、检查，打开选稿页和讲师台 |
| [scripts/github.mjs](scripts/github.mjs) | 更新引擎、建私有库、首次上传和恢复 |
| [test/](test/) | 隔离的建课、Git 和 Chrome 测试 |

## ✅ 来源与验证

2026-12-23 按 Jared 确认的工作方式更新。代码以本仓库的 main 为准，本机安装目录用的是同样的四个运行文件。检查范围、复测步骤和限制见 [VERIFY.md](VERIFY.md)。

## 📜 变更记录

| 日期 | 内容 |
|---|---|
| 2026-12-23 | 改成整门一次做、一次选。加入选稿页指令、讲师稿和画面标准。README 和 VERIFY 每个 Module 才更新一次 |
| 2026-12-18 | 加入共用引擎更新、独立私有课程库、默认打开备课页。保留本机、离线和只看内容的用法 |
| 2026-12-18 | 接入共用引擎，区分新课和续课 |

---

<div align="center">
<sub>SUMA College · 播放引擎见 <a href="https://github.com/qiwei95/suma-slide-engine">SUMA Slide Engine</a></sub>
</div>
