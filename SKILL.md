---
name: task-tracker
description: 智能任务追踪与自动恢复系统。自动记录任务（语义总结 Action+Context）、心跳检测卡住任务（>20 分钟）、自动恢复执行、发送通知（飞书 + Telegram）。完全在 OpenClaw 会话中执行，不需要外部脚本。
---

# Task Tracker - 智能任务追踪与恢复

## 📋 功能

1. **自动任务记录** - 语义总结 Action 和 Context，不需要预设类型
2. **心跳检测** - 每 10 分钟自动检测卡住任务（>20 分钟未更新）
3. **自动恢复** - 根据 Action+Context 重新执行卡住的任务
4. **通知系统** - 飞书 + Telegram 自动通知
5. **重试限制** - 最多 3 次重试，避免无限循环

---

## 🚀 快速开始

### 安装

```bash
npx skills add <your-username>/task-tracker -g -y
```

### 使用

**1. 任务自动记录**

开始执行任务时，调用 `record` 命令：

```
/task-tracker record 搜索飞书 bot 技能
```

会自动记录：
- Task ID: `TASK-YYYYMMDD-HHMM-描述`
- Action: 自动语义总结（如 `search`）
- Context: 自动提取参数（如 `{"query":"飞书 bot"}`）

**2. 自动检测**

心跳每 10 分钟自动检测，无需手动操作。

**3. 自动恢复**

发现卡住任务后自动恢复执行，无需手动干预。

---

## 📊 任务记录格式

```markdown
| Task ID | Description | Session | Action | Context | Start | Last Update | Status | Retry |
|---------|-------------|---------|--------|---------|-------|-------------|--------|-------|
| TASK-xxx | 搜索技能 | feishu:oc_xxx | search | {"query":"飞书 bot"} | 16:40 | 16:40 | 🟡 | 0 |
```

### 字段说明

| 字段 | 说明 |
|------|------|
| **Task ID** | 唯一标识，格式：`TASK-YYYYMMDD-HHMM-描述` |
| **Description** | 任务描述（自然语言） |
| **Session** | 会话 ID（如 `feishu:oc_xxx`） |
| **Action** | 动作类型（自动语义总结） |
| **Context** | 执行参数（JSON 格式） |
| **Start** | 开始时间 |
| **Last Update** | 最后更新时间 |
| **Status** | 🟡 进行中 / 🟢 正常 / 🔴 卡住 / ✅ 完成 |
| **Retry** | 重试次数（最多 3 次） |

---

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

---

## 📝 配置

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

---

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

### 示例 2：配置任务

**用户：** "配置心跳通知"

**自动记录：**
```markdown
| TASK-20260317-1650-ConfigHeartbeat | 配置心跳通知 | feishu:oc_xxx | configure | {"target":"heartbeat","setting":"notification"} | 16:50 | 16:50 | 🟡 | 0 |
```

---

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

---

## ⚙️ 高级配置

### 修改超时阈值

编辑 `SESSION-STATE.md` 头部：

```markdown
> Auto-monitoring every 10 minutes, tasks stuck >20 min will be auto-recovered
```

改为需要的分钟数（如 30 min）。

### 修改心跳间隔

编辑 `HEARTBEAT.md`：

```markdown
*心跳间隔：10 分钟*
```

改为需要的间隔。

### 禁用自动恢复

在 `SESSION-STATE.md` 中添加：

```markdown
*Auto-Recovery: ❌ Disabled*
```

---

## 📁 文件结构

```
task-tracker/
├── SKILL.md              # 本文件
├── index.js              # 主入口
├── task-tracker.js       # 核心逻辑
├── heartbeat.js          # 心跳集成
└── docs/
    ├── spec.md           # 详细规范
    └── examples.md       # 使用示例
```

---

## 🐛 故障排除

### 任务未被检测

1. 确保任务在"Active Tasks"表格中
2. 检查时间格式：`yyyy-MM-dd HH:mm`
3. 确认表格格式正确（9 列）

### 通知未发送

1. 检查飞书会话权限
2. 检查 Telegram 配置
3. 查看日志文件

### 恢复未执行

1. 检查 Action 和 Context 是否记录
2. 确认重试次数 <3
3. 查看恢复日志

---

## 📊 日志

**心跳日志：** `memory/heartbeat.log`

**恢复日志：** `memory/task-recovery.log`

**查看日志：**
```bash
Get-Content memory/heartbeat.log -Tail 20
Get-Content memory/task-recovery.log -Tail 20
```

---

## 🎓 最佳实践

1. **及时更新** - 长任务每 5-10 分钟更新一次进度
2. **详细描述** - 任务描述包含关键信息，便于恢复
3. **会话记录** - 记录任务所在的会话 ID
4. **完成清理** - 任务完成后移到"Task History"表格

---

*创建时间：2026-03-17*
*版本：1.0.0*
