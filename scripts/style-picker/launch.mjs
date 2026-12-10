#!/usr/bin/env node
import http from 'node:http';
import {readFile,writeFile,mkdir,rename,unlink,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomBytes} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import './theme-core.js';
import {baselinePackage} from './baseline.mjs';

const Theme=globalThis.StyleTheme;
const HERE=path.dirname(fileURLToPath(import.meta.url));
const MASTER=path.resolve(HERE,'../../03-设计母版');
const run=promisify(execFile);
const FRONT=new Set(['index.html','picker.css','picker.js','theme-core.js','offline-export.js']);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const BODY_LIMIT=16*1024*1024;
function error(message,status=400){return Object.assign(new Error(message),{status});}
async function stat(file){try{return await lstat(file);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
function within(parent,child){const rel=path.relative(parent,child);return rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel));}

export function parseArgs(args){
  const result={open:true};
  for(let i=0;i<args.length;i++){
    if(args[i]==='--out'){if(!args[i+1]||args[i+1].startsWith('--'))throw error('--out 后需要目标项目或设计目录');result.outDir=args[++i];}
    else if(args[i]==='--no-open')result.open=false;
    else if(args[i]==='--help'||args[i]==='-h')result.help=true;
    else throw error('未知参数：'+args[i]);
  }
  if(!result.help&&!result.outDir)throw error('用法：node launch.mjs --out "目标项目或设计目录"');
  return result;
}
export function browserCommands(url,platform=process.platform){
  if(!/^http:\/\/127\.0\.0\.1:\d+\/scripts\/style-picker\/\?token=[a-f0-9]+$/.test(url))throw error('仅允许启动本次本地工具地址');
  if(platform==='win32')return [
    ['rundll32.exe',['url.dll,FileProtocolHandler',url]],
    ['powershell.exe',['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command',"Start-Process -FilePath '"+url+"'"]]
  ];
  return [[platform==='darwin'?'open':'xdg-open',[url]]];
}
export async function openDefaultBrowser(url){
  let failure;
  for(const [file,args] of browserCommands(url)){
    try{await run(file,args,{windowsHide:true,timeout:10000});return;}catch(e){failure=e;}
  }
  throw failure;
}
function validateImage(file){
  const bytes=file.base64?Buffer.from(file.base64,'base64'):Buffer.from(file.text,'utf8');
  if(file.mime==='image/svg+xml'){
    Theme.validateSVG(bytes.toString('utf8'));
  }else if(file.mime==='image/png'){
    if(bytes.length<24||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw error('PNG 文件内容与格式不符');
  }else if(file.mime==='image/jpeg'){
    if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw error('JPG 文件内容与格式不符');
  }else if(file.mime==='image/webp'){
    if(bytes.length<12||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw error('WebP 文件内容与格式不符');
  }
  return bytes;
}
export async function savePackage(outDir,input,{renameFile=rename}={}){
  let pack,assets;
  try{pack=Theme.createPackage(input);assets=pack.assets.map(file=>({...file,bytes:validateImage(file)}));}catch(e){throw error(e.message);}
  const baseline=await baselinePackage();
  pack.spec.baseline=baseline.manifest;
  await mkdir(outDir,{recursive:true});
  const root=await realpath(outDir),assetDir=path.join(root,'assets');
  const assetStat=await stat(assetDir);
  if(assetStat&&(!assetStat.isDirectory()||assetStat.isSymbolicLink()))throw error('assets 必须是项目内的普通目录');
  await mkdir(assetDir,{recursive:true});
  if(!within(root,await realpath(assetDir)))throw error('素材目录超出目标项目');
  const writes=[];
  async function managedWrite(relative,bytes){
    const dest=path.join(root,...relative.split('/'));
    if(!within(root,dest))throw error('无效的基线路径');
    let current=root;
    for(const part of relative.split('/').slice(0,-1)){
      current=path.join(current,part);
      const info=await stat(current);
      if(info&&(!info.isDirectory()||info.isSymbolicLink()))throw error(relative+' 的上级必须是项目内普通目录');
      await mkdir(current,{recursive:true});
    }
    const info=await stat(dest);
    if(info&&(!info.isFile()||info.isSymbolicLink()))throw error(relative+' 必须是普通文件');
    writes.push({dest,bytes,previous:info?await readFile(dest):null});
  }
  for(const file of assets){
    const dest=path.join(root,...file.path.split('/'));
    if(!within(assetDir,dest)||path.dirname(dest)!==assetDir)throw error('无效的素材路径');
    const info=await stat(dest);
    if(info){if(!info.isFile()||info.isSymbolicLink()||!(await readFile(dest)).equals(file.bytes))throw error('素材文件名已被其他内容占用：'+file.path);}
    else writes.push({dest,bytes:file.bytes,previous:null});
  }
  for(const file of baseline.files)await managedWrite(file.path,file.data);
  await managedWrite('theme-override.css',Buffer.from(pack.css));
  await managedWrite('theme-spec.json',Buffer.from(JSON.stringify(pack.spec,null,2)+'\n'));
  const staged=[],done=[];
  try{
    for(const write of writes){const temp=write.dest+'.style-picker-'+randomBytes(8).toString('hex')+'.tmp';await writeFile(temp,write.bytes,{flag:'wx'});staged.push({...write,temp});}
    for(const item of staged){await renameFile(item.temp,item.dest);done.push(item);}
  }catch(e){
    for(const item of [...done].reverse()){
      if(item.previous===null)await unlink(item.dest).catch(()=>{});
      else await writeFile(item.dest,item.previous).catch(()=>{});
    }
    throw e;
  }finally{for(const item of staged)await unlink(item.temp).catch(()=>{});}
  return {outDir:root,css:path.join(root,'theme-override.css'),spec:path.join(root,'theme-spec.json'),entry:path.join(root,'ui-kit.css'),cssOrder:baseline.manifest.cssOrder,baseline:baseline.manifest.files.map(f=>path.join(root,...f.path.split('/'))),assets:pack.assets.map(f=>path.join(root,...f.path.split('/')))};
}
async function bodyJSON(req){
  let size=0;const chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>BODY_LIMIT)throw error('提交内容过大',413);chunks.push(chunk);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw error('请求不是有效JSON');}
}
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));}
async function staticFile(res,root,relative){
  const dest=path.resolve(root,relative);
  if(!within(root,dest))throw error('禁止访问此路径',403);
  const actual=await realpath(dest).catch(()=>null);
  if(!actual||!within(root,actual))throw error('文件不存在',404);
  const bytes=await readFile(actual);
  res.writeHead(200,{'Content-Type':MIME[path.extname(actual)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(bytes);
}
export async function startPicker({outDir,open=true,log=console.log,port=0}={}){
  if(typeof outDir!=='string'||!outDir.trim())throw error('需要目标目录 --out');
  outDir=path.resolve(outDir);
  const token=randomBytes(24).toString('hex');let origin,url,busy=false,finished=false;
  let resolveClosed;const closed=new Promise(resolve=>resolveClosed=resolve);
  const server=http.createServer(async(req,res)=>{
    try{
      if(req.headers.host!==new URL(origin).host)throw error('无效的本地服务地址',403);
      const parsed=new URL(req.url,origin);let route;
      try{route=decodeURIComponent(parsed.pathname);}catch{throw error('无效的URL路径');}
      if(route.includes('\\')||route.includes('\0'))throw error('无效路径');
      if(route.startsWith('/api/')){
        if(req.headers['x-style-picker-token']!==token||(req.headers.origin&&req.headers.origin!==origin))throw error('无效的会话或请求来源',403);
        if(route==='/api/session'&&req.method==='GET'){json(res,200,{outDir,projectName:path.basename(outDir)});return;}
        if(route==='/api/cancel'&&req.method==='POST'){
          if(busy||finished)throw error('当前操作尚未结束',409);
          finished=true;res.once('finish',()=>setTimeout(()=>close('cancelled'),80));json(res,200,{ok:true,message:'已取消，可关闭窗口'});return;
        }
        if(route==='/api/apply'&&req.method==='POST'){
          if(busy||finished)throw error('正在保存，请勿重复提交',409);
          if(!String(req.headers['content-type']).startsWith('application/json'))throw error('需要JSON请求',415);
          busy=true;
          try{
            const state=await bodyJSON(req),result=await savePackage(outDir,state);finished=true;
            log('已保存整套 UI 基线，可关闭窗口');log('统一入口：'+result.entry);log('CSS 引入顺序：'+result.cssOrder.join(' → '));log('CSS：'+result.css);log('JSON：'+result.spec);for(const file of result.baseline)log('基线：'+file);for(const asset of result.assets)log('素材：'+asset);
            res.once('finish',()=>setTimeout(()=>close('applied',result),100));json(res,200,{ok:true,message:'已保存到项目，可关闭窗口',...result});
          }finally{busy=false;}
          return;
        }
        throw error('接口不存在',404);
      }
      if(req.method!=='GET'&&req.method!=='HEAD')throw error('方法不支持',405);
      if(route==='/'){res.writeHead(302,{Location:'/scripts/style-picker/'});res.end();return;}
      if(route.startsWith('/scripts/style-picker/')){
        const file=route.slice('/scripts/style-picker/'.length)||'index.html';
        if(!FRONT.has(file))throw error('文件不存在',404);
        await staticFile(res,HERE,file);return;
      }
      if(route.startsWith('/03-设计母版/')){
        const file=route.slice('/03-设计母版/'.length);
        if(!['母版预览.html','components-demo.html','tokens.css','components.css','loaders.css'].includes(file)&&!/^assets\/(backgrounds|fonts|icons|states|previews)\/[\w.-]+$/u.test(file))throw error('文件不存在',404);
        await staticFile(res,MASTER,file);return;
      }
      throw error('文件不存在',404);
    }catch(e){if(!res.headersSent)json(res,e.status||500,{ok:false,error:e.message});else res.end();}
  });
  function close(reason='cancelled',result){
    if(!server.listening)return;
    server.close(()=>resolveClosed({reason,result}));server.closeIdleConnections?.();
    const timer=setTimeout(()=>server.closeAllConnections?.(),800);timer.unref();
  }
  server.requestTimeout=30000;server.headersTimeout=10000;
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  origin='http://127.0.0.1:'+server.address().port;url=origin+'/scripts/style-picker/?token='+token;
  log(JSON.stringify({event:'ready',url,outDir}));log('等待用户选择并点击「确认并应用到项目」…');
  if(open)try{await openDefaultBrowser(url);}catch(e){log('自动打开浏览器失败，请手动打开：'+url);log(e.message);}
  return {url,origin,token,outDir,server,closed,close};
}
async function main(){
  const options=parseArgs(process.argv.slice(2));
  if(options.help){console.log('node launch.mjs --out "目标项目或设计目录"\n可选：--no-open（只启动服务）');return;}
  const picker=await startPicker(options);
  const stop=()=>picker.close('cancelled');process.once('SIGINT',stop);process.once('SIGTERM',stop);
  const result=await picker.closed;if(result.reason!=='applied')process.exitCode=2;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
