# 保留的第三方设计工具

日常按 [UI 设计路由](../SKILL.md#三条任务路由)使用正式母版；仅在用户明确点名时读取对应外部工具，不批量遍历。

## 工具与来源

| 工具 | 按需用途 | 入口 |
| --- | --- | --- |
| Impeccable | 视觉审查、细节打磨与资产提取 | [SKILL.md](impeccable/SKILL.md)；[audit](impeccable/reference/audit.md)；[polish](impeccable/reference/polish.md)；[extract](impeccable/reference/extract.md) |
| Emil Design Engineering | 组件状态、手势、动效性能与无障碍 | [SKILL.md](emil-design-eng/SKILL.md) |

两套工具仍被 `quality-review` 显式引用；固定版本与许可证见[来源清单](skill-sources.json)，原许可证随包保留。

## 动态交互调度

- 已有动效优先使用母版 Token；按需要判断是否保留运动、能否打断、焦点如何归还与减少动效。
- 被明确点名时，可采用 Impeccable 的 [animate](impeccable/reference/animate.md)、[distill](impeccable/reference/distill.md) 或 Emil 的组件与动效方法；建议必须匹配软件任务。
- 公开示范及许可边界见[参考案例](../04-参考案例/README.md#动效参考与许可)；HTML 按[交互流程](../02-设计流程/02-Pen高保真原型.md#3-html-交互)制作，并用 [ego-browser](../../software-development/tools/ego-browser.md)实测。

## 执行边界

Impeccable 启动器为 `impeccable/scripts/impeccable.cmd`；执行前核对已有引擎、版本和实际命令，无法执行时如实记录，并按[交付必查](../02-设计流程/01-直接优化.md#交付必查)完成可用验证。风格未定时按[Pen 流程](../02-设计流程/02-Pen高保真原型.md)处理，记忆写入遵守 [SKILL.md](../SKILL.md#记忆写入与合并强制)。
