# SUMA 逐页协作验证

2026-12-18，接入 SUMA Slide Engine 1.0。

- 对仓库和本机安装目录分别运行 skill-creator 的 quick_validate.py，均通过。核对 SKILL.md、agents/openai.yaml 和 scripts/slides.mjs 的内容一致。
- 从本机已安装的 [调用脚本](scripts/slides.mjs) 创建两门临时课程，核对建课、检查、构建与独立审稿输出。使用同一入口正确读出既有课程的 23 页和 115 步。新项目只含独立课程和启动入口，没有复制旧课程和模型。
- 浏览器及双屏验证范围见[引擎验证](https://github.com/qiwei95/suma-slide-engine/blob/main/VERIFY.md)。没有在全新 Codex 对话中测试隐式触发。建议直接点名 $suma-slide-workflow。

2026-12-17，第一版已核对「先看稿」「只改动画」「整页确认后继续」三个场景。
