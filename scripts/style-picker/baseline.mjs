import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const MASTER=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../02-设计母版');
export const CSS_ORDER=['ui-kit/tokens.css','ui-kit/components.css','ui-kit/loaders.css','theme-override.css'];
const ENTRY=CSS_ORDER.map(file=>`@import url("./${file}");`).join('\n')+'\n';
const GUIDE=`# 项目 UI 基线

在应用的公共样式入口加载一次（路径相对 HTML）：

\`\`\`html
<link rel="stylesheet" href="./ui-kit.css">
\`\`\`

也可按以下顺序逐一引入，二者选一：

\`\`\`html
${CSS_ORDER.map(file=>`<link rel="stylesheet" href="./${file}">`).join('\n')}
\`\`\`

业务 CSS 置于基线之后，只写布局与业务状态；不重写按钮、输入、选择控件、分段器、导航项的基础外观。
子页面、Tab、Modal 共用此入口，使用母版 L1–L5 骨架与标准 class。
基础 CSS 是完整快照，禁止逐页手改；升级时重新运行风格选择器并确认。theme-spec.json 的 baseline 记录文件摘要和引入顺序。
保留 ui-kit/assets 的相对位置及字体许可。根 assets/ 只放所选 Logo 和背景。
CSS 不提供业务交互或 Lucide 运行库；图标使用项目已有 Lucide 资源，导航保留标准图标槽位。
Qt 等原生界面须显式映射 Token 与组件状态，再运行截图核验；复制 CSS 不会自动给原生控件换肤。
`;

// 从唯一母版读当前字节，同时收集 CSS 的本地依赖，避免换目录后字体 404。
export async function baselinePackage(){
  const files=[];
  const resources=new Set(['assets/fonts/OFL.txt']);
  for(const name of ['tokens.css','components.css','loaders.css']){
    const data=await readFile(path.join(MASTER,name));
    files.push({path:'ui-kit/'+name,data});
    for(const match of data.toString('utf8').matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)){
      const url=match[1];
      if(url.startsWith('data:')||url.startsWith('#'))continue;
      if(!/^assets\/[\w./-]+$/.test(url)||url.split('/').includes('..'))throw Error('母版含不支持的外部资源：'+url);
      resources.add(url);
    }
  }
  for(const name of resources)files.push({path:'ui-kit/'+name,data:await readFile(path.join(MASTER,...name.split('/')))});
  files.push({path:'ui-kit.css',data:Buffer.from(ENTRY)},{path:'ui-kit/README.md',data:Buffer.from(GUIDE)});
  return {files,manifest:{source:'ui-design/02-设计母版',cssOrder:CSS_ORDER,entry:'ui-kit.css',files:files.map(file=>({path:file.path,sha256:createHash('sha256').update(file.data).digest('hex')}))}};
}
