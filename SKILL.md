---
name: suma-slide-workflow
description: Use SUMA Slide Engine to create an independent interactive HTML course or continue an existing one with Jared, one slide at a time. Use for 我讲你整理、逐页做 Slide、用回 SUMA 讲师台、试看动画改稿 or continuing this workflow. Preserve the instructor's content and order. Respect requests for copy only or another format.
---

# SUMA 逐页协作

Jared 决定这次讲什么、顺序和例子。沿用当次指定的语言与品牌，保留口语、英文术语、数字、笑点和停顿。若只要文案或先看讲稿，整理后停在该阶段。用户要求 PPTX、Google Slides 或其他格式时尊重指定交付物。

## 先选课程

- **新课**用共享引擎创建独立项目。通常放在工作区 `projects/<slug>/`。每门课一个 id 和目录。不要复制上一门课的项目、课文、版本、个人讲稿或依赖。没有内容时保留课程名封面，等讲师口述，不代定大纲。
- **续课**先找现有 `course.json`、README 和相应的 `课程工作稿/<id>/`。核对正在使用的页、待审文件、讲师手改记录和已确认版本。外部稿与系统原稿冲突时先指出差别，保护手改。不要直接覆盖 current.json 或生成的 HTML。
- **OpenAI Ads** 独立保留在 `projects/openai-ads-slides`，GitHub 的 `v3` 分支有共用引擎入口。它的 `standalone` 配置沿用原学生页和讲师台内的步骤。按原项目说明修改场景与 Markdown 并重新构建。新课程用原生 slides，避免沿用这个专用配置。
- 已有其他格式的课程按原项目约定做，不擅自迁移。

## 引擎命令

以下命令从工作区根目录运行。先把 S 设为本技能目录内的 `scripts/slides.mjs`。常用安装路径如下，按实际位置调整。Node.js 22 可直接运行。

```sh
S="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"
C="projects/<slug>"
node "$S" new "$C" --title "课程名"
node "$S" check "$C"
node "$S" serve "$C"
node "$S" build "$C"
```

- `new` 只用于新项目。目录存在就先读内容。引擎优先查 `SUMA_SLIDE_ENGINE`，再查同级引擎或 `~/Desktop/Claude/tools/suma-slide-engine`。缺少时按授权从私有仓库 `qiwei95/suma-slide-engine` 获取，或指向已安装副本。只维护一份引擎。
- 查阅引擎的 `README.md` 和 `example/course.json`。原生课程以 `course.json` 为入口，`slides` 的每项可以是单页对象或指向该课程下独立 JSON 的相对路径。明确写 module 和 number，保留已有编号与步骤顺序。steps 的第一项是开场，第二项才是「第 1 下」。每步分开写学生画面和讲师的 say、cue。
- 给预览时从 `serve` 打印的本机网址进入，录音和 AI 需要本机服务。讲师台用 `/?prep#m01-01-2` 定位 Module 01 Slide 01 第 1 下。实际端口以这次启动为准。原生课程的源文件改过后重新启动预览。不要给过期链接。
- `build` 生成 `dist/index.html`、`dist/lecturer/index.html` 与 `dist/讲师稿.md`。只有讲师台和讲师稿给讲师，给学生只用学员版。若要以本机工作稿为准，先核对再用 `build "$C" --draft` 导出到独立的 draft-dist。检查视觉和改稿差异后再按讲师授权同步到源文件。

## 逐页协作

1. 听一页，整理原意。分开学生看见的内容和讲师实际要讲的句子。只有影响意思的歧义才问。若讲师要求直接做，当轮就给可播放的预览。
2. 沿用当前课的品牌与节奏。每次点击只安排当下要讲的变化。未确认的原生课程修改可用课程根目录的 `course.review.json` 和独立页文件，运行 `check`、`serve` 或 `build` 时加 `--review`。预览独立存稿，单独确认，不覆盖已通过的源页。先检查已有审稿，避免覆盖未完成修改。已有手改时要核对手改文件，预览不会自动继承正式稿。
3. 从实际入口试播，检查前进、后退、重播、文字边界、画面动作、讲稿同步和学员画面隔离。给精确的可播放链接、可编辑讲稿与简短操作。保留动画，不输出短片替代课件。
4. 修改画面或讲稿时只动用户指定的部分，回到原来那一步再给他看。只确认其中一项，另一项仍待审。AI 的建议稿先检查事实、数字、语气和篇幅，只在确认后采用。
5. 整页确认或明确说「OK，Proceed 下一页」且没有待改项时，再将已确认画面与讲稿合入当前课并验证。若在审稿界面有手改，先读审稿工作稿。不要把无关草稿、录音或历史版本发布到 GitHub。未提供下一页内容时停在已确认的页面。明确要求批量处理时遵循当次指令。
6. 交付按工作区约定，更新该课 README 与 VERIFY。需要备份到 GitHub 时每门课用独立私有库，先检查源文件与资源完整性。共用功能只在引擎库维护，课程仓库保留内容与启动入口。
