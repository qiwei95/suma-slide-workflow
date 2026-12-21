<div align="center">

<img src="https://raw.githubusercontent.com/qiwei95/suma-slide-engine/main/src/suma-college.webp" alt="SUMA College" width="260">

# SUMA Slide Workflow

**讲师口述一页，AI 整理成可播放的 Slide 和分步讲师稿**

*Slide-by-slide collaboration from spoken brief to approved animations and presenter notes.*

![Codex Skill](https://img.shields.io/badge/Codex-Skill-412991)
![Node](https://img.shields.io/badge/node-22-339933?logo=nodedotjs&logoColor=white)
![Platform](https://img.shields.io/badge/platform-macOS-000000?logo=apple&logoColor=white)
![Engine](https://img.shields.io/badge/engine-suma--slide--engine-1f3a68)

[工作方式](#-工作方式) · [怎么用](#-新对话怎么用) · [安装与命令](#-安装与命令) · [文件](#-文件) · [验证记录](VERIFY.md)

</div>

---

一页一页来：**动画和讲师稿都确认了，才做下一页。** 每门新课独立存档，共用同一个讲师台（[SUMA Slide Engine](https://github.com/qiwei95/suma-slide-engine)）。

## 🔁 工作方式

```mermaid
flowchart LR
    A["🎤 讲师口述一页"] --> B["🧠 AI 整理<br/>画面 + 讲稿"]
    B --> C["▶️ 讲师台试播"]
    C --> D{"满意吗？"}
    D -- "改这里" --> B
    D -- "OK，Proceed" --> E["✅ 合入课程<br/>同步私有库"]
    E --> A
```

两个仓库的分工：

| 仓库 | 负责 |
|---|---|
| **suma-slide-workflow**（本仓库） | 「怎么做」：开新课、续课、逐页确认、建私有库、同步 GitHub |
| [**suma-slide-engine**](https://github.com/qiwei95/suma-slide-engine) | 「怎么播」：讲师台、学员播放器、编译、导出、语音工具 |
| `<课程名>-slides` | 每门课一个独立的私有仓库，只存课程内容 |

## 💬 新对话怎么用

### 开新课

直接在 Codex 说：

> 用回 SUMA Slide Workflow，帮我开一门《Facebook Ads》。第一页我来讲。

接下来会自动做这几步：

1. **核对引擎**：检查 [SUMA Slide Engine](https://github.com/qiwei95/suma-slide-engine) 的 main。第一次没装引擎会下载，已经装了就安全更新。
2. **建课和建库**：先检查本机目录和 GitHub 有没有重名。做好初始封面后，在 qiwei95 名下建一个独立的**私有仓库**，上传初始文件，再核对仓库身份、私有状态和 main 上的提交。目录名用小写英文加连字符，例如 `facebook-ads-slides`。
3. **打开讲师台**：在这台 Mac 上用 Chrome 打开共用讲师台的备课页。每次端口可能不同，运行中的服务会保留。点 **「标签页投影」** 打开学员画面。下课后按 <kbd>Control</kbd> + <kbd>C</kbd> 结束服务。
4. **逐页同步**：备课手改、录音和待审内容都留在本机。初始备份只有封面、说明、启动器、素材目录占位文件和忽略规则。每确认一页，Codex 才按课程流程把已确认的源码和素材同步到这门课的私有库。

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
- 确认之前先试看动画，逐页调整画面和讲稿。

</details>

## 📁 文件

| 文件 | 用途 |
|---|---|
| [SKILL.md](SKILL.md) | 新课、续课和逐页确认的分工 |
| [agents/openai.yaml](agents/openai.yaml) | Codex 菜单和新对话提示 |
| [scripts/slides.mjs](scripts/slides.mjs) | 开课、编译、检查，打开共用讲师台 |
| [scripts/github.mjs](scripts/github.mjs) | 更新引擎、建私有库、首次上传和恢复 |
| [test/](test/) | 隔离的建课、Git 和 Chrome 测试 |

## ✅ 来源与验证

2026-12-18 按 Jared 确认的工作方式更新。代码以本仓库的 main 为准，本机安装目录用的是同样的四个运行文件。检查范围、复测步骤和限制见 [VERIFY.md](VERIFY.md)。

## 📜 变更记录

| 日期 | 内容 |
|---|---|
| 2026-12-18 | 加入共用引擎更新、独立私有课程库、默认打开备课页。保留本机、离线和只看内容的用法 |
| 2026-12-18 | 接入共用引擎，区分新课和续课 |

---

<div align="center">
<sub>SUMA College · 播放引擎见 <a href="https://github.com/qiwei95/suma-slide-engine">SUMA Slide Engine</a></sub>
</div>
