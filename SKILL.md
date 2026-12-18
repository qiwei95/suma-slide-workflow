---
name: suma-slide-workflow
description: Use for “SUMA Slide Workflow”, 用回 SUMA 讲师台、开新课、逐页做 Slide、试看动画改稿 or resuming a SUMA HTML course. Check the shared engine and open its instructor console. Only an explicit new course starts an independent private GitHub repository. Keep copy-only requests and other presentation formats separate.
---

# SUMA 逐页协作

Jared 决定这次讲什么、顺序和例子。沿用当次指定的语言与品牌，保留口语、英文术语、数字、笑点和停顿。若只要文案或先看讲稿，整理后停在该阶段。用户要求 PPTX、Google Slides 或其他格式时尊重指定交付物。

## 新对话先判断这次要做什么

- 只提到工作流程或询问用法时，先回答问题。只要内容、讲稿、Prompt 或不确定要开哪一课时，不创建目录或仓库。明确开新课但缺少课名时，先从口述或相关文件找，仍无法判断才问课名。
- 明确开新课时，按课名选一个简短的英文小写目录名，如 `facebook-ads-slides`。先在工作区 `projects/` 核对同名课程。执行下面的 `new`，不用 Jared 再交代更新、建库、上传或开讲师台。没有第一页内容就保留课名封面，等他口述。
- 继续旧课时，先核对项目 README、course.json、`课程工作稿/<id>/`、待审页和手改。复用对应课程和仓库，执行 `serve`。只改指定范围。不要重复建库、复制别的课程或覆盖 current.json。只在 GitHub 有旧课时核对账号、仓库和目标文件夹，再取回旧课。
- OpenAI Ads 的正式项目为 `projects/openai-ads-slides`，以私有库 `qiwei95/openai-ads-slides` 的 main 为准。保留 standalone 的动画和分步稿，遵循课程 README 重建。日常使用共用讲师台，避免发旧的 V3 离线入口或试讲快照。其他格式按原项目约定。

## 启动课程

从工作区根目录使用 Node.js 22，按实际安装位置设置 S。下面两条命令按情况选一条。不要直接调用底层引擎建课，那会跳过 GitHub 操作。

```sh
S="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"
node "$S" new projects/facebook-ads-slides --title "Facebook Ads"
node "$S" serve projects/openai-ads-slides
```

- `new` 和 `serve` 先核对 qiwei95/suma-slide-engine 的 main，缺失时下载，有更新时只做安全的快进更新。已有修改、不同分支、来源不符或分叉时先处理差异，不强制切换或重置。续课网络不通时会明确提示使用现有引擎。
- `new` 在核对 qiwei95 账号与同名库后建立独立项目和私有库 `qiwei95/<slug>-slides`。已有 -slides 后缀时不重复。只推送初始封面、说明、启动器及忽略配置，核对私有状态与 main 提交。初次备份中断，核对记录后可运行 `node "$S" resume projects/<目录名>`，不要另建重名库。若 github.com 已有同名仓库，不认领或写入，先检查是否属于原课。
- 默认打开共用讲师台的备课页。保持本机服务运行，确认本次输出的 `http://127.0.0.1:端口/?prep` 可用，给 Jared 可点击的讲师台入口和课程仓库链接。无人值守时用 `--no-open` 并在后台打开本机备课页核对，勿抢焦点。若他只要本机版，建课加 `--local-only`。明确离线时再加 `--offline`。只创建不启动加 `--no-serve`。
- 原生课程参考引擎 README 和 example/course.json。course.json 的 slides 可用对象或课内 JSON 路径。第一步是开场，第二步才是「第 1 下」。每步分开填写画面和讲师的 say、cue。修改后用 `node "$S" check "$C"` 核对并重启预览。C 为课程目录。用 `/?prep#m01-01-2` 直达指定步骤。
- `node "$S" build "$C"` 生成 dist 下的学员 index.html、讲师台 lecturer/index.html 和讲师稿.md。只发学员版给学生。工作稿要用 `--draft` 单独导出到 draft-dist，核对差异后再合入确认内容。

## 逐页协作

1. 听一页，整理原意。分开学生看见的内容和讲师实际要讲的句子。只有影响意思的歧义才问。若讲师要求直接做，当轮就给可播放的预览。
2. 沿用当前课的品牌与节奏。每次点击只安排当下要讲的变化。未确认的原生课程修改可用课程根目录的 `course.review.json` 和独立页文件，运行 `check`、`serve` 或 `build` 时加 `--review`。预览独立存稿，单独确认，不覆盖已通过的源页。先检查已有审稿，避免覆盖未完成修改。已有手改时要核对手改文件，预览不会自动继承正式稿。
3. 从实际入口试播，检查前进、后退、重播、文字边界、画面动作、讲稿同步和学员画面隔离。给精确的可播放链接、可编辑讲稿与简短操作。保留动画，不输出短片替代课件。
4. 修改画面或讲稿时只动用户指定的部分，回到原来那一步再给他看。只确认其中一项，另一项仍待审。AI 的建议稿先检查事实、数字、语气和篇幅，只在确认后采用。
5. 整页确认或明确说「OK，Proceed 下一页」且没有待改项时，再将已确认画面与讲稿合入当前课并验证。若在审稿界面有手改，先读审稿工作稿。不要把无关草稿、录音或历史版本发布到 GitHub。未提供下一页内容时停在已确认的页面。明确要求批量处理时遵循当次指令。
6. 新课首次自动保存的是初始版本。整页确认后把本次确认的源页、讲稿、依赖素材和必要说明同步到该课的私有仓库，核对仓库身份、私有状态和远端提交。只提交已核对的文件，避免整目录提交。个人备课记录、录音、账号资料、缓存和待审内容留在本机。用户要求只在本机做或暂不上传时遵从。更新该课 README 和 VERIFY。共用功能在引擎库维护。
