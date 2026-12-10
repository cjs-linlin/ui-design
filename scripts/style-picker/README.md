# 独立风格选择器

运行环境：Node.js 18.2 或更新版本；仅使用内置模块，无需安装 npm 包。

```powershell
node "E:\AI-Workspace\Skills\ui-design\scripts\style-picker\launch.mjs" --out "E:\AI-Workspace\Projects\中文 项目\design"
```

- 可从任意目录启动；`--out` 支持相对路径、中文和空格，相对路径按启动时目录解析。
- 自动打开系统默认浏览器；Windows 使用独立参数调用系统 URL 处理器，失败时回退 PowerShell，并在终端提供本次地址。
- 服务仅监听本机随机端口；保留终端，等待用户点「确认并应用到项目」。测试时可加 `--no-open` 只启动服务。
- 用户明确沿用默认／已有皮肤可跳过选型；已有 Pen 或页面代码不自动运行本工具。

| 页面区域 | 操作 |
| --- | --- |
| 配置 | 预设／色彩／质感三Tab；12套完整名称双列预设、Logo名称同行、14色+自定义5×3、中性底色2×2、17张背景统一网格（每页最多两列七行）、库末尾上传；色彩顶部固定、背景单独滚动、强度贴底；四组质感分段器 |
| 预览 | 迷你工作台／完整 L1–L5；S1／S2实时同步；工具配置区保持稳定浅色 |
| 确认 | 整套基线与主题一起写入项目；终端打印入口、引入顺序、文件路径并退出0 |
| 取消 | 不写项目，关闭服务并退出2；直接关闭页面不等于取消，仍可在终端 Ctrl+C 结束 |
| 离线 | 直接打开[index.html](index.html)只导出主题变量与素材；完整基线须用上述 Node 启动器落盘 |

| 目标目录产物 | 用途 |
| --- | --- |
| theme-override.css | 同时包含S1／S2变量；在三份基础CSS之后引入 |
| theme-spec.json | 已确认状态、选型参数、Pen映射取值、背景与Logo相对路径 |
| assets/style-picker-… | 所选背景、上传Logo；自动按内容命名并保留原字节 |
| ui-kit/tokens.css、components.css、loaders.css | 三份母版 CSS 当前字节的完整副本，包含全部布局与控件 |
| ui-kit/assets/fonts/ | CSS 引用的本地字体与 OFL 许可，保留相对路径 |
| ui-kit/README.md | 项目内引用说明、样式与交互边界 |
| ui-kit.css | 按标准顺序加载四份 CSS 的统一入口 |

在应用公共入口加载一次，所有子页面和弹窗共用：

```html
<link rel="stylesheet" href="./ui-kit.css">
```

也可分别引入（与上面二选一）：

```html
<link rel="stylesheet" href="./ui-kit/tokens.css">
<link rel="stylesheet" href="./ui-kit/components.css">
<link rel="stylesheet" href="./ui-kit/loaders.css">
<link rel="stylesheet" href="./theme-override.css">
```

`theme-spec.json.baseline` 记录引入顺序、入口与所有基线文件 SHA-256，供验收核对真实落盘。业务 CSS 只写业务布局和状态。直接复用[母版手册](../../03-设计母版/母版手册.md)的准确类名；[控件演示](../../03-设计母版/components-demo.html)可操作检查各状态。CSS 不含 Lucide 运行库和业务交互，继续使用项目已有图标资源。

保存只更新上述受管文件和本次素材，不清理项目其他文件（含 ui-kit 内其他文件）；重复确认会替换基线快照与旧主题配置，同名素材内容不一致时拒绝覆盖。ui-kit 及其资源路径不允许符号链接／Junction。图片仅支持PNG／JPG／WebP和保守静态子集的SVG（用fill、stroke等图形属性，不含CSS、脚本、前缀元素、数字／自定义实体或外部引用）；Logo限2MB，背景限8MB。全部受管文件先暂存再替换，常规失败回滚已有文件；可能留下空目录，不支持多个进程同时写同一目标目录。

离线模式只下载主题变量和素材，不含 ui-kit，不能作为完整基线接入完成的证据。Qt 等原生项目需另外把 Token、标准组件与状态映射到原生控件并运行核验，复制 CSS 不会自动生效。普通打开母版仍只有模板、组件、图标与插画三类；只有选择器iframe使用临时预览消息，不改母版基线或资源。

```powershell
node --test "E:\AI-Workspace\Skills\ui-design\scripts\style-picker\style-picker.test.mjs"
```

测试在系统临时目录验证配置导出、素材、中文路径、失败回滚、服务边界、CLI退出和离线ZIP；浏览器操作需另行实测。

本次升级的实测范围、独立审查与证据见[验证记录](验证记录.md)。
