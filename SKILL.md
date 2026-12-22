---
name: suma-slide-workflow
description: Use for “SUMA Slide Workflow”, 用回 SUMA 讲师台、开新课、把讲课内容做成整门 Slide、选稿、改一页 Slide or resuming a SUMA HTML course. Builds a whole course from one briefing, then collects every choice on one selection page. Only an explicit new course starts an independent private GitHub repository. Keep copy-only requests and other presentation formats separate.
---

# SUMA 整门课协作

**Jared 一次讲完，AI 一次做完，Jared 一次选完。** 他决定讲什么、顺序和例子。沿用当次指定的语言与品牌，保留口语、英文术语、数字、笑点和停顿。只要文案或先看讲稿时，整理后停在该阶段。用户要求 PPTX、Google Slides 或其他格式时尊重指定交付物。

## 新对话先判断这次要做什么

- 只提到工作流程或询问用法时，先回答问题。只要内容、讲稿、Prompt 或不确定要开哪一课时，不创建目录或仓库。
- 明确开新课：课名先从口述或文件找，仍无法判断才问。按课名选简短的英文小写目录名，如 `facebook-ads-slides`，先在工作区 `projects/` 核对有没有同名课程，再执行 `new --no-serve`。不用 Jared 再交代更新、建库或上传。还没有内容就请他一次讲完整门，或先讲完一个 Module。
- 继续旧课：先核对项目 README、course.json、`课程工作稿/`、待审页和手改，复用对应课程和仓库。只改指定范围。不要重复建库、复制别的课程或覆盖 current.json。只在 GitHub 有旧课时，核对账号、仓库和目标文件夹再取回。
- OpenAI Ads 的正式项目为 `projects/openai-ads-slides`，以私有库 `qiwei95/openai-ads-slides` 的 main 为准。保留 standalone 的动画和分步稿，按课程 README 重建。避免发旧的 V3 离线入口或试讲快照。

## 做一门课

1. **给清单。** 口述原文存进 `课程工作稿/口述.md`，只留本机。回他一份清单，每页一行，写这一页要学生记住的一句话。约每 6 页挑 1 页最难懂或最重要的标 ★。只有影响意思的疑问才问，集中问一次。等他点头。
2. **一次做完。** 先建好全部 `.md`，再做画面。★ 页做 A、B 两版，用两种不同的比喻或讲法，不是换颜色。中途不停下来等确认，也不逐页汇报。中断时从已有文件接着做。
3. **自己检查一轮。** 运行 `check`，再用真浏览器把整门的每一步走一遍。看有没有报错、文字切掉或重叠、图片影片打不开。只重查改过的页。
4. **开选稿页。** 运行 `pick`，请他看完按「复制结果」贴回来。只说有几页、哪几页要选，不逐页介绍。
5. **照结果改。** 只动他点名的页和步骤。没写意见的页就是确认。选定后 `scene:` 只留选中的文件名。改完再开 `pick`，只有改过的页会重新问他。只确认其中一项时，另一项仍待审。
6. **交付。** 没有意见后用 `serve` 开讲师台，核对前进、后退、讲稿和投影同步，再同步仓库。

他明确要一页一页来时照做，每页用讲师台给他试播和确认。

## 讲师稿

- 写他站在台上会讲出口的整句话，不写提纲。先读他已确认的课学语气。
- 他的课每页大约 420 字。`pick` 会列出少于 300 字的页，过场页可以短，其他要补够。
- 每页要有具体例子，优先用他讲过的。用问题带学生想，问完留停顿。假设的例子讲明是假设，不编造数字、学员故事或产品功能，会变的事实先查证。
- **画面不可以抢先讲出答案。** 提问那一步只放问题，答案放下一步。
- `>` 提示只写动作：指哪里、停多久、等谁回答。

## 画面

- 先读引擎的 [FORMAT.md](https://github.com/qiwei95/suma-slide-engine/blob/main/FORMAT.md)，`new` 会显示它在本机的位置。
- 每页单独设计，不套版式。先想这件事真的发生时看起来像什么，让画面演出来。不要把讲稿缩成三栏卡片或图标配字，相邻两页不用同一种构图。
- 每次点击只出现当下要讲的变化。字要让最后一排看得到。
- 用付费工具做图片、影片或配音前先问。

## 命令

从工作区根目录使用 Node.js 22，按实际安装位置设置 S。不要直接调用底层引擎建课，那会跳过 GitHub 操作。

```sh
S="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"
node "$S" new projects/facebook-ads-slides --title "Facebook Ads" --no-serve
node "$S" check projects/facebook-ads-slides
node "$S" pick projects/facebook-ads-slides
node "$S" serve projects/facebook-ads-slides
```

- `new` 和 `serve` 先核对 qiwei95/suma-slide-engine 的 main，缺失时下载，有更新时只做安全的快进更新。已有修改、不同分支、来源不符或分叉时先处理差异，不强制切换或重置。续课网络不通时会明确提示使用现有引擎。
- `new` 核对 qiwei95 账号与同名库后，建立独立项目和私有库 `qiwei95/<slug>-slides`，只推送初始封面、说明、启动器及忽略配置。若已有同名仓库，不认领或写入，先检查是否属于原课。初次备份中断，核对记录后运行 `resume projects/<目录名>`，不要另建重名库。他只要本机版时加 `--local-only`，明确离线时再加 `--offline`。
- `pick` 生成 `dist/pick/index.html` 并在后台打开。它含讲师稿，不发给学生。旧课也能用它整门复查。
- `serve` 打开共用讲师台。保持服务运行，确认本次输出的 `http://127.0.0.1:端口/?prep` 可用，给他可点击的入口。`/?prep#m01-01-2` 直达指定步骤。无人值守时加 `--no-open`，勿抢焦点。
- `build` 生成 dist 下的学员 index.html、讲师台 lecturer/index.html 和讲师稿.md。只发学员版给学生。
- 讲师台的手改存在 `课程工作稿/<id>/`。改稿前先读，`build --draft` 单独导出核对，再合入确认内容。
- 改已经确认过的课，可用 `course.review.json` 和独立页文件，命令加 `--review`，不覆盖正式页。先检查已有审稿，避免覆盖未完成修改。

## 同步和记录

- 他选完并确认后，把源页、讲稿、用到的素材和必要说明同步到该课的私有仓库，核对仓库身份、私有状态和远端提交。只提交已核对的文件，避免整目录提交。没选中的版本、备课记录、录音、账号资料、缓存和待审内容留在本机。他要求只在本机做或暂不上传时遵从。共用功能在引擎库维护。
- README 和 VERIFY 每个 Module 只更新一次，整门一起确认就只更新一次。不为单页另写记录，需要留的检查结果写进提交说明。他要求提早更新，或本次改动会让 README 的启动、重建步骤失效时，当次就更新。
