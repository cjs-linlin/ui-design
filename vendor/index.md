# 第三方技能与设计工具

按[双任务入口](../SKILL.md)读取本次手册，再按需使用工具与参考；源码版本和许可证见[来源清单](skill-sources.json)。

## 核心资源

| 资源 | 用途 | 本机入口 |
| --- | --- | --- |
| Awesome DESIGN.md（`awesome-design-md`） | 查找成熟产品与设计参考。由本机 `references/catalog.md` 定位相关案例，优先查看实际工作界面 | `C:\Users\Lenovo\.codex\skills\awesome-design-md\SKILL.md` |
| Interface Design（`interface-design`） | 工作区布局、导航、层级及通用界面设计 | [SKILL.md](interface-design/SKILL.md) |
| UI/UX Pro Max（`ui-ux-pro-max`） | 查找样式建议、色彩、字体、Token 与组件规范。按需使用本机 `scripts/search.py` 的实际参数 | [SKILL.md](ui-ux-pro-max/SKILL.md) |
| Emil Design Engineering（`emil-design-eng`） | 动效决策、组件状态、手势、性能和无障碍。用于按需沉淀已确认的交互偏好 | [SKILL.md](emil-design-eng/SKILL.md) |
| Impeccable（`impeccable`） | 视觉审查、细节打磨和复用资产提取。按需读取 [audit](impeccable/reference/audit.md)、[polish](impeccable/reference/polish.md) 与 [extract](impeccable/reference/extract.md) | [SKILL.md](impeccable/SKILL.md) |

Impeccable 的 Windows 启动器位于本机 `scripts/impeccable.cmd`。执行前核对已有引擎、版本和实际命令。引擎不可用时照实记录，依[设计审查手册](../02-设计流程/01-直接优化.md#交付必查)用真实界面完成可用的检查。

## 图像生成工具

轻量风格探索直接使用当前宿主已提供的图像生成工具。数量、页面范围和视觉检查见[轻量风格探索](../02-设计流程/02-Pen高保真原型.md#可选六套风格探索)。工具可用性以当次会话为准。

## 动态交互调度

- 读取 Emil 的 Animation Decision Framework、Component Building Principles，按场景参考 Gesture and Drag Interactions、Performance Rules 和 Accessibility。用实际动作检查触发、反馈、期间可打断性、焦点和减少动效。
- 在[动态交互手册](../02-设计流程/02-Pen高保真原型.md#3-html-交互)中制作和核对可操作预览。用 [ego-browser](../../software-development/tools/ego-browser.md) 验证网页交互。Impeccable 的 [animate](impeccable/reference/animate.md) 和 [distill](impeccable/reference/distill.md) 可辅助动效检查与精简。
- 按需浏览[动效参考和许可记录](../03-案例与参考/交互与动效/参考索引.md)，记忆候选、合并和回执遵守 [SKILL.md](../SKILL.md#记忆写入与合并强制)。

## Pencil MCP

用于设计变量、组件库、Pen 页面及实际渲染检查。先读取 Pencil 本机工具文档，确认目标、结构和接口。按当前工具操作变量、组件、实例和渲染，保存后读回。跨文件同步遵循[样式定义手册](../02-设计流程/02-Pen高保真原型.md#1-pen-稿)。实际无法操作的 Pen 项按未完成记录。
