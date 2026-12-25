# 开发与维护

<img src="https://raw.githubusercontent.com/qiwei95/suma-slide-engine/main/src/suma-college.webp" alt="SUMA College" width="200">

![Codex Skill](https://img.shields.io/badge/Codex-Skill-412991)
![Node](https://img.shields.io/badge/node-22-339933?logo=nodedotjs&logoColor=white)
![Platform](https://img.shields.io/badge/platform-macOS-000000?logo=apple&logoColor=white)
![Engine](https://img.shields.io/badge/engine-suma--slide--engine-1f3a68)

## 流程图

```mermaid
flowchart LR
    A["🎤 讲师一次讲完"] --> B["📋 AI 给清单<br/>每页一句话"]
    B --> C["🧠 AI 做完整门<br/>重点页两个版本"]
    C --> D["✅ 选稿页<br/>一次选完"]
    D -- "只改点名的页" --> C
    D -- "没有意见" --> E["🖥️ 讲师台<br/>同步私有库"]
```

## 安全机制与特殊情况

- 新课可以双击课程目录里的 **「启动讲师台.command」**。装了 Workflow 时会先检查 Engine，只有共用引擎的电脑也能打开。旧课原来的启动器保持不变，经 Workflow 续课时才会检查更新。
- 恢复联网后，可以用 [README](../README.md#命令) 里的 `serve` 命令重新检查引擎。旧课的 `serve` 在 GitHub 暂时连不上时，会明确提示改用本机版本。
- 遇到重名、别的 GitHub 账号，或者引擎有本机改动时，会先停下来核对原项目，**不会强制覆盖，也不会自动改成公开**。
- 初次提交或推送中断时，课程目录和 Git 记录会保留。核对后用 `node "$S" resume projects/facebook-ads-slides` 恢复初次备份，只复用这次已核对的仓库。创建请求结果不明时，先确认 GitHub 上有没有同名库。

## 文件

| 文件 | 用途 |
|---|---|
| [SKILL.md](../SKILL.md) | 做课流程、讲师稿和画面的标准 |
| [agents/openai.yaml](../agents/openai.yaml) | Codex 菜单和新对话提示 |
| [scripts/slides.mjs](../scripts/slides.mjs) | 开课、编译、检查，打开选稿页和讲师台 |
| [scripts/github.mjs](../scripts/github.mjs) | 更新引擎、建私有库、首次上传和恢复 |
| [test/](../test/) | 隔离的建课、Git 和 Chrome 测试 |

## 来源与验证

2026-12-23 按 Jared 确认的工作方式更新。代码以本仓库的 main 为准，本机安装目录用的是同样的四个运行文件。检查范围、复测步骤和限制见 [VERIFY.md](../VERIFY.md)。

## 变更记录

| 日期 | 内容 |
|---|---|
| 2026-12-23 | 改成整门一次做、一次选。加入选稿页指令、讲师稿和画面标准。README 和 VERIFY 每个 Module 才更新一次 |
| 2026-12-18 | 加入共用引擎更新、独立私有课程库、默认打开备课页。保留本机、离线和只看内容的用法 |
| 2026-12-18 | 接入共用引擎，区分新课和续课 |
