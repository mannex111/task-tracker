# Task Tracker - 智能任务追踪与自动恢复系统

[![Skills.sh](https://img.shields.io/badge/skills.sh-task--tracker-blue)](https://skills.sh/)
[![OpenClaw](https://img.shields.io/badge/OpenClaw-Skill-green)](https://openclaw.ai/)

> 🤖 智能任务追踪与自动恢复系统 - 让 AI 助手不再卡住！

## ✨ 功能特性

- 📝 **自动任务记录** - 语义总结 Action 和 Context，不需要预设类型
- ⏰ **心跳检测** - 每 10 分钟自动检测卡住任务（>20 分钟未更新）
- 🔄 **自动恢复** - 根据 Action+Context 重新执行卡住的任务
- 📢 **智能通知** - 飞书 + Telegram 自动通知
- 🎯 **灵活扩展** - 支持任意任务类型，无需预设

## 🚀 快速开始

### 安装

```bash
npx skills add <your-username>/task-tracker -g -y
```

### 使用

**1. 记录任务**

开始执行任务时自动记录：

```
/task-tracker record 搜索飞书 bot 相关的技能
```

**2. 自动检测**

心跳每 10 分钟自动检测，无需手动操作。

**3. 自动恢复**

发现卡住任务后自动恢复执行，无需手动干预。

## 📊 任务记录格式

```markdown
| Task ID | Description | Session | Action | Context | Start | Last Update | Status | Retry |
|---------|-------------|---------|--------|---------|-------|-------------|--------|-------|
| TASK-xxx | 搜索技能 | feishu:oc_xxx | search | {"query":"飞书 bot"} | 16:40 | 16:40 | 🟡 | 0 |
```

## 🔄 恢复执行流程

```
心跳触发（每 10 分钟）
    ↓
检测 SESSION-STATE.md
    ↓
发现卡住任务（>20 分钟）
    ↓
发送飞书 + Telegram 通知
    ↓
读取 Action 和 Context
    ↓
重新执行任务
    ↓
成功 → 🟢 Normal
失败 → Retry++（最多 3 次）
```

## 📁 文件结构

```
task-tracker/
├── SKILL.md              # Skill 说明和使用指南
├── index.js              # 核心逻辑
└── docs/
    └── spec.md           # 详细规范文档
```

## ⚙️ 配置

### SESSION-STATE.md

任务追踪数据存储在 `SESSION-STATE.md` 中。

### 通知配置

**飞书通知：** 自动通过当前会话发送。

**Telegram 通知：** 需要在 `openclaw.json` 中配置：

```json
{
  "channels": {
    "telegram": {
      "enabled": true,
      "botToken": "YOUR_BOT_TOKEN",
      "allowFrom": [123456789]
    }
  }
}
```

## 💡 使用示例

### 示例 1：搜索任务

**用户：** "帮我搜索飞书 bot 相关的技能"

**自动记录：**
```markdown
| TASK-20260317-1640-SearchSkills | 搜索飞书 bot 技能 | feishu:oc_xxx | search | {"query":"飞书 bot","tool":"skills"} | 16:40 | 16:40 | 🟡 | 0 |
```

**卡住后恢复：**
```
检测到卡住（17:05，25 分钟未更新）
    ↓
读取 Action=search, Context={"query":"飞书 bot"}
    ↓
重新执行搜索
    ↓
成功 → 更新为 🟢
```

## 🎯 Action 类型（自动总结）

不需要预设类型，根据语义自动提取：

| 用户指令 | 自动总结的 Action |
|---------|-----------------|
| "搜索 XX" | `search` |
| "创建 XX" | `create` |
| "配置 XX" | `configure` |
| "发送 XX" | `send` |
| "更新 XX" | `update` |
| "删除 XX" | `delete` |
| 任意任务 | 自动提取关键信息 |

## 📖 文档

- [详细规范](docs/spec.md)
- [使用示例](SKILL.md#-使用示例)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- [OpenClaw](https://openclaw.ai/) - AI 助手框架
- [Skills.sh](https://skills.sh/) - Skill 包管理平台

---

**Made with ❤️ by 戴总 & 公司虾**
