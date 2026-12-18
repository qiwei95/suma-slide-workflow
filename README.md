# SUMA 逐页协作

这份 Skill 让 Codex 通过 [SUMA Slide Engine](https://github.com/qiwei95/suma-slide-engine) 建立独立课程。讲师决定讲什么，AI 整理本页、制作可播放的 Slide 与分步讲稿。看过动画，改好画面和稿，确认后再做下一页。

## 怎么用

在 Codex 新对话输入下面这句。

> 用 $suma-slide-workflow 做一门新课《课程名称》。用回 SUMA 的讲师台，我来讲第一页。

续课时直接说明课程名、页码和这次要改的部分。先看文案时不提前制作。安装时将本仓库的 SKILL.md、agents 和 scripts 放进同一个技能目录。引擎单独放在工作区的 tools/suma-slide-engine，也可以用 SUMA_SLIDE_ENGINE 指定路径。需要 Node.js 22。声控功能的本机要求见引擎说明。

## 文件

- [SKILL.md](SKILL.md) 记录协作流程、建课、预览和确认。
- [agents/openai.yaml](agents/openai.yaml) 负责菜单和调用提示。
- [scripts/slides.mjs](scripts/slides.mjs) 在运行时找出共享引擎。运行 `node scripts/slides.mjs --help` 查看命令。

## 来源与核对

依据 Jared 的逐页协作方式，2026-12-18 接入共享引擎。测试见 [VERIFY.md](VERIFY.md)。课程、录音和个人修改都保留在各自的项目中。

## 变更记录

2026-12-18 保留技能名称，新增独立课程和既有课程的入口。
