import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,readFile,writeFile,readdir,rename,symlink,stat} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import vm from 'node:vm';
import {parseArgs,browserCommands,savePackage,startPicker} from './launch.mjs';
import {baselinePackage,CSS_ORDER} from './baseline.mjs';
import {createHash} from 'node:crypto';
import './offline-export.js';
const Theme=globalThis.StyleTheme;
const HERE=path.dirname(fileURLToPath(import.meta.url));
const MASTER=path.resolve(HERE,'../../03-设计母版');
const logo={name:'中文 标识.svg',ext:'svg',mime:'image/svg+xml',data:'data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" rx="8" fill="#4f6d5c"/></svg>').toString('base64')};
const choice=(id='glacier')=>({...Theme.defaultState(),...Theme.PRESETS[id],preset:id,name:'中文 项目',logo});
async function temp(t){
  const dir=await mkdtemp(path.join(os.tmpdir(),'ui-design 风格测试 '));
  t.after(async()=>{const rel=path.relative(os.tmpdir(),dir);assert.ok(rel&&!rel.startsWith('..')&&!path.isAbsolute(rel));await rm(dir,{recursive:true,force:true});});
  return dir;
}
const quiet=()=>{};
function request(picker,route,state,headers={}){return fetch(picker.origin+'/api/'+route,{method:state===undefined?'GET':'POST',headers:{'X-Style-Picker-Token':picker.token,'Content-Type':'application/json',...headers},...(state===undefined?{}:{body:JSON.stringify(state)})});}

test('twelve presets export both themes and map to fourteen palette colors',async()=>{
  assert.equal(Object.keys(Theme.PRESETS).length,12);assert.equal(Theme.COLORS.length,14);assert.equal(new Set(Theme.COLORS).size,14);
  assert.equal(new Set(Object.values(Theme.PRESETS).map(p=>p.primary)).size,12);
  for(const p of Object.values(Theme.PRESETS))assert.ok(Theme.COLORS.includes(p.primary));
  assert.equal(Theme.BACKGROUNDS.length,17);assert.equal(new Set(Theme.BACKGROUNDS.map(bg=>bg.id)).size,17);
  for(const bg of Theme.BACKGROUNDS){
    assert.equal(bg.svg,await readFile(path.join(MASTER,'assets/backgrounds',bg.id+'.svg'),'utf8'));
    const pack=Theme.createPackage({...Theme.defaultState(),pattern:'image',backgroundId:bg.id});assert.equal(pack.assets.length,1);assert.equal(pack.assets[0].text,bg.svg);assert.ok(pack.css.includes(pack.assets[0].path));
  }
  for(const id of Object.keys(Theme.PRESETS)){
    const pack=Theme.createPackage(choice(id));
    assert.match(pack.css,/\[data-theme="S2"\]/);assert.equal(pack.spec.confirmed,true);
    assert.equal(pack.spec.primary,Theme.PRESETS[id].primary);assert.equal(pack.spec.material,Theme.PRESETS[id].material);
    for(const [key,target] of [['nav','navigation'],['neutral','neutral'],['density','density'],['radius','radius']])assert.equal(pack.spec[target],Theme.PRESETS[id][key]);
    if(Theme.PRESETS[id].pattern==='image'){assert.equal(pack.spec.background.preset,Theme.PRESETS[id].backgroundId);assert.ok(pack.assets.some(a=>a.path===pack.spec.background.path));assert.ok(pack.css.includes(pack.spec.background.path));}
    assert.ok(!/blob:|data:image/.test(pack.css));assert.ok(pack.spec.radii.island>=pack.spec.radii.card);
    assert.ok(pack.css.includes('--h-md: '+pack.spec.controlHeights.md+'px'));
  }
});
test('palette foreground remains readable on normal and hover backgrounds in both themes',()=>{
  const luminance=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
  const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  for(const color of Theme.COLORS){
    const pack=Theme.createPackage({...choice(),preset:'custom',primary:color});
    for(const theme of ['S1','S2']){const tokens=pack.spec.tokens[theme];for(const bg of ['--accent-primary','--accent-hover'])assert.ok(contrast(tokens['--accent-fg'],tokens[bg])>=4.5,color+' '+theme+' '+bg);}
  }
});
test('invalid state, unsafe SVG and oversized upload are rejected',()=>{
  for(const input of [{...choice(),material:'unknown'},{...choice(),primary:'red;}'},{...choice(),strength:Infinity},{...choice(),theme:'S9'}])assert.throws(()=>Theme.createPackage(input));
  assert.throws(()=>Theme.validateSVG('<svg><script>alert(1)</script></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg><rect fill="url(https://evil.test/a)"/></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg><style>@im\\70ort "https://example.invalid/external.css";</style></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg><rect style="fill:u\\72l(https://example.invalid/a)"/></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg xmlns="http://www.w3.org/2000/svg" xmlns:s="http://www.w3.org/2000/svg"><s:script>alert(1)</s:script></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg xmlns="http://www.w3.org/2000/svg" xmlns:名="http://www.w3.org/2000/svg"><名:script>alert(1)</名:script></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg><rect style="fill:&#117;rl(https://example.invalid/a.svg#g)"/></svg>'));
  assert.throws(()=>Theme.validateSVG('<svg xml:base="https://example.invalid/a"><rect fill="url(#g)"/></svg>'));
  Theme.validateSVG('<svg><defs><linearGradient id="g"/></defs><rect fill="url(#g)"/></svg>');
  assert.throws(()=>Theme.createPackage({...choice(),logo:{...logo,data:'data:image/svg+xml;base64,'+Buffer.alloc(2*1024*1024+1).toString('base64')}}));
});
test('CSS strings escape brand-name quotes and HTML delimiters',()=>{
  const pack=Theme.createPackage({...choice(),name:'中文 "品牌" </style>'});
  assert.ok(!pack.css.includes('</style>'));assert.equal(pack.spec.name,'中文 "品牌" </style>');
});
test('Chinese and spaced output paths receive valid CSS, JSON and selected assets',async t=>{
  const dir=await temp(t),out=path.join(dir,'项目 空格','设计目录');
  const result=await savePackage(out,choice());
  const spec=JSON.parse(await readFile(result.spec,'utf8')),css=await readFile(result.css,'utf8');
  assert.equal(spec.name,'中文 项目');assert.equal(spec.logo.originalName,logo.name);assert.equal(spec.assets.length,2);
  for(const rel of spec.assets){assert.ok(rel.startsWith('assets/'));assert.ok((await stat(path.join(out,rel))).isFile());assert.ok(css.includes(rel));}
  assert.equal(await readFile(path.join(out,spec.background.path),'utf8'),Theme.BACKGROUNDS.find(b=>b.id==='glacier').svg);
  assert.equal((await readFile(path.join(out,spec.logo.path))).toString('base64'),logo.data.split(',')[1]);
  assert.ok(!(await readdir(out)).some(name=>name.endsWith('.tmp')));
});
test('custom background and logo are byte-preserved; unrelated project files survive',async t=>{
  const out=await temp(t);await writeFile(path.join(out,'user-file.txt'),'keep');
  const input={...choice('forest'),background:{...logo,name:'自定义 背景.svg'}};
  const result=await savePackage(out,input),spec=JSON.parse(await readFile(result.spec,'utf8'));
  assert.equal(spec.background.source,'upload');assert.equal(await readFile(path.join(out,spec.background.path),'utf8'),Buffer.from(logo.data.split(',')[1],'base64').toString('utf8'));
  await savePackage(out,choice('professional'));assert.equal(await readFile(path.join(out,'user-file.txt'),'utf8'),'keep');
});
test('complete baseline preserves master bytes, relative dependencies, licenses and import order',async t=>{
  const out=await temp(t),result=await savePackage(out,choice('forest'));
  const spec=JSON.parse(await readFile(result.spec,'utf8'));
  assert.deepEqual(result.cssOrder,CSS_ORDER);assert.deepEqual(spec.baseline.cssOrder,CSS_ORDER);
  const baseline=await baselinePackage();
  for(const file of baseline.files){
    const bytes=await readFile(path.join(out,file.path));assert.deepEqual(bytes,file.data);
    assert.equal(spec.baseline.files.find(f=>f.path===file.path).sha256,createHash('sha256').update(bytes).digest('hex'));
  }
  for(const name of ['tokens.css','components.css','loaders.css'])assert.deepEqual(await readFile(path.join(out,'ui-kit',name)),await readFile(path.join(MASTER,name)));
  assert.equal(await readFile(result.entry,'utf8'),CSS_ORDER.map(file=>`@import url("./${file}");`).join('\n')+'\n');
  assert.ok((await stat(path.join(out,'ui-kit/assets/fonts/Inter-latin-1.woff2'))).isFile());
  assert.ok((await readFile(path.join(out,'ui-kit/assets/fonts/OFL.txt'),'utf8')).includes('SIL OPEN FONT LICENSE'));
});
test('baseline update rolls back all replaced files and preserves unrelated ui-kit files',async t=>{
  const out=await temp(t);await mkdir(path.join(out,'ui-kit'));await writeFile(path.join(out,'ui-kit/components.css'),'existing-baseline');await writeFile(path.join(out,'ui-kit/custom.txt'),'keep');await writeFile(path.join(out,'ui-kit.css'),'existing-entry');
  await assert.rejects(savePackage(out,choice(),{renameFile:async(from,to)=>{if(to.endsWith('theme-spec.json'))throw Error('late failure');return rename(from,to);}}));
  assert.equal(await readFile(path.join(out,'ui-kit/components.css'),'utf8'),'existing-baseline');assert.equal(await readFile(path.join(out,'ui-kit.css'),'utf8'),'existing-entry');
  assert.equal(await readFile(path.join(out,'ui-kit/custom.txt'),'utf8'),'keep');assert.deepEqual(await readdir(path.join(out,'ui-kit/assets/fonts')),[]);
  await savePackage(out,choice('professional'));assert.equal(await readFile(path.join(out,'ui-kit/custom.txt'),'utf8'),'keep');
});
test('baseline refuses linked directories and nested resource junctions without touching outside files',async t=>{
  const dir=await temp(t),out=path.join(dir,'project'),outside=path.join(dir,'outside');await mkdir(out);await mkdir(outside);await writeFile(path.join(outside,'components.css'),'keep');
  try{await symlink(outside,path.join(out,'ui-kit'),process.platform==='win32'?'junction':'dir');}catch(e){if(['EPERM','EACCES'].includes(e.code)){t.skip('环境不允许创建测试链接');return;}throw e;}
  await assert.rejects(savePackage(out,choice()),/普通目录/);assert.equal(await readFile(path.join(outside,'components.css'),'utf8'),'keep');
  const other=path.join(dir,'other');await mkdir(other);await mkdir(path.join(other,'ui-kit'));await symlink(outside,path.join(other,'ui-kit/assets'),process.platform==='win32'?'junction':'dir');
  await assert.rejects(savePackage(other,choice()),/普通目录/);assert.equal(await readFile(path.join(outside,'components.css'),'utf8'),'keep');
});
test('failed final rename rolls back both existing outputs and newly staged assets',async t=>{
  const out=await temp(t);await writeFile(path.join(out,'theme-override.css'),'old-css');await writeFile(path.join(out,'theme-spec.json'),'old-json');
  await assert.rejects(savePackage(out,choice(),{renameFile:async(from,to)=>{if(to.endsWith('theme-spec.json'))throw Error('模拟最终文件占用');return rename(from,to);}}));
  assert.equal(await readFile(path.join(out,'theme-override.css'),'utf8'),'old-css');assert.equal(await readFile(path.join(out,'theme-spec.json'),'utf8'),'old-json');
  assert.deepEqual(await readdir(path.join(out,'assets')),[]);assert.ok(!(await readdir(out)).some(name=>name.endsWith('.tmp')));
});
test('reject assets junction/symlink and protect outside sentinel',async t=>{
  const dir=await temp(t),outside=path.join(dir,'outside'),out=path.join(dir,'project');await mkdir(out);await mkdir(outside);await writeFile(path.join(outside,'sentinel'),'keep');
  try{await symlink(outside,path.join(out,'assets'),process.platform==='win32'?'junction':'dir');}catch(e){if(['EPERM','EACCES'].includes(e.code)){t.skip('环境不允许创建测试链接');return;}throw e;}
  await assert.rejects(savePackage(out,choice()),/普通目录/);assert.equal(await readFile(path.join(outside,'sentinel'),'utf8'),'keep');
});
test('service serves only public resources and rejects foreign sessions/origins',async t=>{
  const out=await temp(t),picker=await startPicker({outDir:out,open:false,log:quiet});t.after(()=>picker.close());
  assert.equal((await request(picker,'session')).status,200);
  assert.equal((await request(picker,'session',undefined,{'X-Style-Picker-Token':'bad'})).status,403);
  assert.equal((await request(picker,'apply',choice(),{Origin:'https://other.test'})).status,403);
  for(const route of ['/scripts/style-picker/','/scripts/style-picker/picker.js','/03-%E8%AE%BE%E8%AE%A1%E6%AF%8D%E7%89%88/%E6%AF%8D%E7%89%88%E9%A2%84%E8%A7%88.html'])assert.equal((await fetch(picker.origin+route)).status,200);
  for(const route of ['/SKILL.md','/scripts/style-picker/launch.mjs','/scripts/style-picker/%2e%2e/%2e%2e/SKILL.md','/03-%E8%AE%BE%E8%AE%A1%E6%AF%8D%E7%89%88/../SKILL.md'])assert.notEqual((await fetch(picker.origin+route)).status,200);
});
test('HTTP apply succeeds, confirms real output and shuts down the service',async t=>{
  const out=await temp(t),picker=await startPicker({outDir:out,open:false,log:quiet});t.after(()=>picker.close());
  const response=await request(picker,'apply',choice()),saved=await response.json();assert.equal(response.status,200);assert.equal(saved.ok,true);
  assert.equal(JSON.parse(await readFile(saved.spec,'utf8')).confirmed,true);
  assert.equal((await picker.closed).reason,'applied');await assert.rejects(fetch(picker.url));
});
test('cancelling a session does not create a project directory or partial baseline',async t=>{
  const dir=await temp(t),out=path.join(dir,'尚未确认');
  const picker=await startPicker({outDir:out,open:false,log:quiet});t.after(()=>picker.close());
  assert.equal((await request(picker,'cancel',{})).status,200);assert.equal((await picker.closed).reason,'cancelled');
  await assert.rejects(stat(out),{code:'ENOENT'});
});
test('failed apply remains retryable and leaves old outputs untouched',async t=>{
  const out=await temp(t);await writeFile(path.join(out,'assets'),'existing-file');await writeFile(path.join(out,'theme-override.css'),'keep');
  const picker=await startPicker({outDir:out,open:false,log:quiet});t.after(()=>picker.close());
  assert.equal((await request(picker,'apply',choice())).status,400);assert.equal(await readFile(path.join(out,'theme-override.css'),'utf8'),'keep');
  await rename(path.join(out,'assets'),path.join(out,'keep-assets-file'));assert.equal((await request(picker,'apply',choice())).status,200);await picker.closed;
});
test('CLI parsing and Windows browser command keep out-path out of shell arguments',()=>{
  assert.equal(parseArgs(['--out','D:/中文 项目/设计']).outDir,'D:/中文 项目/设计');assert.throws(()=>parseArgs(['--out']));
  const url='http://127.0.0.1:32123/scripts/style-picker/?token=abcdef';const commands=browserCommands(url,'win32');
  assert.equal(commands[0][0],'rundll32.exe');assert.deepEqual(commands[0][1],['url.dll,FileProtocolHandler',url]);assert.throws(()=>browserCommands('https://example.com','win32'));
});
test('CLI launched from unrelated cwd saves Chinese-space path and exits zero',async t=>{
  const dir=await temp(t),out=path.join(dir,'命令行 项目');const child=spawn(process.execPath,[path.join(HERE,'launch.mjs'),'--out',out,'--no-open'],{cwd:os.tmpdir(),windowsHide:true,stdio:['ignore','pipe','pipe']});
  t.after(()=>{if(child.exitCode===null)child.kill();});let stdout='',stderr='';child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');child.stderr.on('data',text=>stderr+=text);
  const ready=await new Promise((resolve,reject)=>{child.stdout.on('data',text=>{stdout+=text;const line=stdout.split('\n').find(s=>s.startsWith('{"event":"ready"'));if(line)resolve(JSON.parse(line));});child.once('error',reject);child.once('exit',code=>{if(code)reject(Error(stderr));});});
  const exit=once(child,'exit'),url=new URL(ready.url),token=url.searchParams.get('token');
  const response=await fetch(url.origin+'/api/apply',{method:'POST',headers:{'Content-Type':'application/json','X-Style-Picker-Token':token},body:JSON.stringify(choice())});assert.equal(response.status,200);
  const [code]=await exit;assert.equal(code,0,stderr);assert.ok(stdout.includes(out));assert.ok(stdout.includes(CSS_ORDER.join(' → ')));assert.ok(stdout.includes('ui-kit.css'));assert.equal(JSON.parse(await readFile(path.join(out,'theme-spec.json'),'utf8')).name,'中文 项目');
});
test('offline ZIP contains byte-identical CSS, JSON and both image assets',()=>{
  const pack=Theme.createPackage(choice()),zip=Buffer.from(StylePickerZip.zip(StylePickerZip.packageFiles(pack))),entries=new Map();let offset=0;
  while(zip.readUInt32LE(offset)===0x04034b50){const size=zip.readUInt32LE(offset+18),n=zip.readUInt16LE(offset+26),extra=zip.readUInt16LE(offset+28),name=zip.toString('utf8',offset+30,offset+30+n),start=offset+30+n+extra;entries.set(name,zip.subarray(start,start+size));offset=start+size;}
  assert.equal(entries.get('theme-override.css').toString(),pack.css);assert.deepEqual(JSON.parse(entries.get('theme-spec.json')),pack.spec);
  assert.equal(entries.size,4);assert.equal(entries.get(pack.spec.logo.path).toString('base64'),logo.data.split(',')[1]);assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
});
test('actual template bridge replies to opaque file origins and ignores other senders',async()=>{
  const html=await readFile(path.join(MASTER,'母版预览.html'),'utf8');
  const code=html.slice(html.lastIndexOf('// 仅独立风格选择器')).split('</script>')[0];
  for(const protocol of ['file:','http:']){
    const origin=protocol==='file:'?'file://':'http://127.0.0.1:12345',sent=[],listeners={};
    const parent={postMessage:(data,target)=>sent.push({data,target})};
    const root={dataset:{theme:'S1'},classList:{add(){}},style:{setProperty(){}}};
    const window={parent,addEventListener:(name,handler)=>listeners[name]=handler};
    const document={documentElement:root,createElement:()=>({}),head:{append(){}},querySelectorAll:()=>[],querySelector:()=>({id:'pane-l1'})};
    vm.runInNewContext(code,{URLSearchParams,window,document,location:{search:'?style-picker-preview=1',origin,protocol},applyMasterTheme:theme=>root.dataset.theme=theme,switchView:()=>{},applyL4Typography:()=>{}});
    assert.equal(sent[0].data.type,'ui-design-style-preview-ready');assert.equal(sent[0].target,protocol==='file:'?'*':origin);
    const payload={type:'ui-design-style-preview',id:7,view:'l1',...Theme.preview(choice())};
    listeners.message({source:{},origin:'https://other.test',data:payload});assert.equal(sent.length,1);
    listeners.message({source:parent,origin:protocol==='file:'?'null':origin,data:payload});
    assert.equal(sent[1].data.type,'ui-design-style-preview-applied');assert.equal(sent[1].data.id,7);
  }
});
