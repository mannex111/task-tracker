# Task Tracker 详细规范

## 📋 概述

Task Tracker 是一个智能任务追踪与自动恢复系统，完全在 OpenClaw 会话中执行。

---

## 🎯 核心功能

### 1. 任务自动记录

**输入：** 用户自然语言指令

**处理：**
1. 语义分析提取关键信息
2. 自动总结 Action 类型
3. 提取 Context 参数
4. 生成唯一 Task ID

**输出：** SESSION-STATE.md 中的任务记录

### 2. 心跳检测

**触发：** 每 10 分钟（可配置）

**处理：**
1. 读取 SESSION-STATE.md
2. 解析 Active Tasks 表格
3. 计算每个任务的未更新时长
4. 标记 >20 分钟的任务为卡住

**输出：** 卡住任务列表

### 3. 自动恢复

**触发：** 发现卡住任务

**处理：**
1. 发送通知（飞书 + Telegram）
2. 读取 Action 和 Context
3. 根据 Action 重新执行
4. 更新任务状态

**输出：** 恢复执行结果

---

## 📊 数据格式

### SESSION-STATE.md 结构

```markdown
# Task Tracker - Smart Recovery

> Auto-monitoring every 10 minutes, tasks stuck >20 min will be auto-recovered

## Active Tasks

| Task ID | Description | Session | Action | Context | Start | Last Update | Status | Retry |
|--------|------|------|------|------|---------|---------|------|-------|
| TASK-xxx | 描述 | feishu:oc_xxx | search | {"query":"xx"} | 16:40 | 16:40 | 🟡 | 0 |

---

## Paused Tasks

...

---

## Task History

...
```

### Task ID 格式

```
TASK-YYYYMMDD-HHMM-简短描述
```

示例：`TASK-20260317-1640-SearchSkills`

### Action 类型（自动总结）

不预设固定类型，根据语义自动提取：

- `search` - 搜索
- `create` - 创建
- `configure` - 配置
- `send` - 发送
- `update` - 更新
- `delete` - 删除
- 其他任意类型

### Context 格式

JSON 对象，包含执行所需的所有参数：

```json
{
  "query": "飞书 bot",
  "tool": "skills"
}
```

---

## 🔄 恢复执行逻辑

### 通用流程

```
读取 Action 和 Context
    ↓
根据 Action 调用对应工具
    ↓
等待执行结果
    ↓
成功 → 更新状态为 🟢
失败 → Retry++，最多 3 次
```

### Action 处理示例

**search:**
```javascript
recover(task) {
    const { query, tool } = task.context;
    // Call search tool
    const result = await skills.find(query);
    return result;
}
```

**create:**
```javascript
recover(task) {
    const { type, title, content } = task.context;
    // Call create tool
    const result = await docx.create({ title, content });
    return result;
}
```

**send:**
```javascript
recover(task) {
    const { to, content, channel } = task.context;
    // Call send tool
    const result = await im.send({ to, content });
    return result;
}
```

---

## ⚙️ 配置项

### 超时阈值

默认：20 分钟

配置位置：SESSION-STATE.md 头部注释

### 心跳间隔

默认：10 分钟

配置位置：HEARTBEAT.md

### 最大重试次数

默认：3 次

配置位置：代码常量

### 通知渠道

- 飞书：默认启用
- Telegram：需要配置 token

---

## 📝 日志

### 心跳日志

文件：`memory/heartbeat.log`

格式：
```
[2026-03-17 16:40:00] [INFO] === Heartbeat Started ===
[2026-03-17 16:40:00] [INFO] Checking for stuck tasks...
[2026-03-17 16:40:00] [WARN] Found 1 stuck tasks
[2026-03-17 16:40:00] [INFO] === Heartbeat Complete ===
```

### 恢复日志

文件：`memory/task-recovery.log`

格式：
```
[2026-03-17 16:40:00] [INFO] Recovering: TASK-xxx
[2026-03-17 16:40:00] [INFO] Action: search
[2026-03-17 16:40:01] [INFO] ✅ Recovered
```

---

## 🐛 错误处理

### 任务解析失败

**原因：** 表格格式不正确

**处理：** 跳过该行，记录警告日志

### Action 执行失败

**原因：** 工具调用失败

**处理：** Retry++，超过 3 次标记为需要手动处理

### 通知发送失败

**原因：** API 限流或权限问题

**处理：** 记录错误日志，继续执行恢复

---

## 🎓 最佳实践

1. **及时更新** - 长任务定期更新 Last Update
2. **详细 Context** - 记录足够的恢复参数
3. **合理超时** - 根据任务类型设置超时阈值
4. **清理历史** - 定期归档已完成任务

---

*版本：1.0.0*
*更新时间：2026-03-17*
