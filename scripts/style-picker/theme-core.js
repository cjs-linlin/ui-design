/* 与已验收母版同源的主题计算；浏览器与 Node 共用，无第三方依赖。 */
(function(root){
"use strict";
  const BACKGROUNDS=[{"id":"glacier","label":"冰川弥散光","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>冰川弥散光</title><defs><radialGradient id=\"a\"><stop stop-color=\"#a4c6ed\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#a4c6ed\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"b\"><stop stop-color=\"#ffffff\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#ffffff\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"c\"><stop stop-color=\"#bfd8dd\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#bfd8dd\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"1600\" height=\"1000\" fill=\"#edf3fa\"/><ellipse cx=\"250\" cy=\"200\" rx=\"800\" ry=\"650\" fill=\"url(#a)\"/><ellipse cx=\"1150\" cy=\"350\" rx=\"950\" ry=\"800\" fill=\"url(#b)\"/><ellipse cx=\"1000\" cy=\"1000\" rx=\"1000\" ry=\"350\" fill=\"url(#c)\"/></svg>"},{"id":"silver","label":"银灰光影","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>极简银灰光影</title><defs><radialGradient id=\"a\"><stop stop-color=\"#bbc0c9\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#bbc0c9\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"b\"><stop stop-color=\"#ffffff\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#ffffff\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"c\"><stop stop-color=\"#cdd0d6\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#cdd0d6\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"1600\" height=\"1000\" fill=\"#eff0f2\"/><ellipse cx=\"100\" cy=\"100\" rx=\"950\" ry=\"600\" fill=\"url(#a)\"/><ellipse cx=\"1000\" cy=\"100\" rx=\"900\" ry=\"1000\" fill=\"url(#b)\"/><ellipse cx=\"1500\" cy=\"900\" rx=\"850\" ry=\"550\" fill=\"url(#c)\"/></svg>"},{"id":"violet","label":"柔雾紫蓝","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>柔雾紫蓝渐变</title><defs><radialGradient id=\"a\"><stop stop-color=\"#b5a5d8\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#b5a5d8\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"b\"><stop stop-color=\"#b2cee3\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#b2cee3\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"c\"><stop stop-color=\"#ffffff\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#ffffff\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"1600\" height=\"1000\" fill=\"#f0edf7\"/><ellipse cx=\"100\" cy=\"700\" rx=\"950\" ry=\"800\" fill=\"url(#a)\"/><ellipse cx=\"1200\" cy=\"50\" rx=\"850\" ry=\"700\" fill=\"url(#b)\"/><ellipse cx=\"900\" cy=\"700\" rx=\"700\" ry=\"500\" fill=\"url(#c)\"/></svg>"},{"id":"forest","label":"森绿晨雾","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>森绿晨雾</title><defs><radialGradient id=\"a\"><stop stop-color=\"#9eb6aa\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#9eb6aa\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"b\"><stop stop-color=\"#d1e0d8\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#d1e0d8\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"c\"><stop stop-color=\"#ffffff\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#ffffff\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"1600\" height=\"1000\" fill=\"#ecf1ef\"/><ellipse cx=\"100\" cy=\"950\" rx=\"1100\" ry=\"800\" fill=\"url(#a)\"/><ellipse cx=\"1400\" cy=\"700\" rx=\"1000\" ry=\"900\" fill=\"url(#b)\"/><ellipse cx=\"900\" cy=\"50\" rx=\"1100\" ry=\"700\" fill=\"url(#c)\"/></svg>"},{"id":"paper","label":"微粒纸张","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>微粒纸张肌理</title><defs><filter id=\"grain\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".7\" numOctaves=\"2\" stitchTiles=\"stitch\"/><feColorMatrix type=\"saturate\" values=\"0\"/></filter></defs><rect width=\"1600\" height=\"1000\" fill=\"#f3f3f0\"/><rect width=\"1600\" height=\"1000\" filter=\"url(#grain)\" opacity=\".11\"/></svg>"},{"id":"grid","label":"建筑网格","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>极细建筑网格</title><defs><pattern id=\"small\" width=\"32\" height=\"32\" patternUnits=\"userSpaceOnUse\"><path d=\"M32 0H0V32\" fill=\"none\" stroke=\"#8c99a9\" stroke-opacity=\".26\" stroke-width=\".7\"/></pattern><pattern id=\"large\" width=\"160\" height=\"160\" patternUnits=\"userSpaceOnUse\"><path d=\"M160 0H0V160\" fill=\"none\" stroke=\"#7b8b9d\" stroke-opacity=\".18\" stroke-width=\"1\"/></pattern></defs><rect width=\"1600\" height=\"1000\" fill=\"#f0f3f6\"/><rect width=\"1600\" height=\"1000\" fill=\"url(#small)\"/><rect width=\"1600\" height=\"1000\" fill=\"url(#large)\"/></svg>"},{"id":"space","label":"深空流光","svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"1600\" height=\"1000\" viewBox=\"0 0 1600 1000\"><title>深空暗调流光</title><defs><radialGradient id=\"a\"><stop stop-color=\"#304562\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#304562\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"b\"><stop stop-color=\"#66557c\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#66557c\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"c\"><stop stop-color=\"#527a7d\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#527a7d\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"1600\" height=\"1000\" fill=\"#10151f\"/><ellipse cx=\"300\" cy=\"900\" rx=\"1000\" ry=\"500\" fill=\"url(#a)\"/><ellipse cx=\"1350\" cy=\"150\" rx=\"900\" ry=\"500\" fill=\"url(#b)\"/><ellipse cx=\"1550\" cy=\"900\" rx=\"750\" ry=\"300\" fill=\"url(#c)\"/></svg>"}];
  const PRESETS={
    cold:{label:'极简冷白浮岛',primary:'#18181B',material:'island',nav:'light',neutral:'cold',density:'standard',radius:'standard',pattern:'solid',backgroundId:'silver',strength:.2},
    sky:{label:'晴空现代工作台',primary:'#3164D5',material:'island',nav:'light',neutral:'cold',density:'standard',radius:'standard',pattern:'image',backgroundId:'glacier',strength:.32},
    glacier:{label:'冰川磨砂玻璃',primary:'#4F7F9B',material:'glass',nav:'gray',neutral:'blue',density:'standard',radius:'round',pattern:'image',backgroundId:'glacier',strength:.55},
    mint:{label:'青瓷薄荷空间',primary:'#438F80',material:'glass',nav:'light',neutral:'cold',density:'standard',radius:'round',pattern:'image',backgroundId:'forest',strength:.45},
    professional:{label:'专业深栏蓝灰',primary:'#3F536D',material:'island',nav:'dark',neutral:'blue',density:'compact',radius:'standard',pattern:'image',backgroundId:'silver',strength:.18},
    terracotta:{label:'陶土红砖工坊',primary:'#AD5C4C',material:'island',nav:'light',neutral:'stone',density:'standard',radius:'standard',pattern:'image',backgroundId:'paper',strength:.35},
    geek:{label:'极客线框高密',primary:'#5A626D',material:'outline',nav:'gray',neutral:'slate',density:'compact',radius:'sharp',pattern:'image',backgroundId:'grid',strength:.45},
    indigo:{label:'靛青智能画布',primary:'#5C5BD6',material:'outline',nav:'gray',neutral:'slate',density:'standard',radius:'sharp',pattern:'image',backgroundId:'violet',strength:.3},
    forest:{label:'森绿纸感工作台',primary:'#4F6D5C',material:'island',nav:'gray',neutral:'stone',density:'relaxed',radius:'round',pattern:'image',backgroundId:'paper',strength:.55},
    oat:{label:'冷咖燕麦笔记',primary:'#786B63',material:'island',nav:'gray',neutral:'stone',density:'relaxed',radius:'standard',pattern:'image',backgroundId:'paper',strength:.65},
    dusk:{label:'暮紫创意空间',primary:'#796883',material:'glass',nav:'dark',neutral:'slate',density:'relaxed',radius:'round',pattern:'image',backgroundId:'violet',strength:.55},
    rose:{label:'豆沙雾粉轻奢',primary:'#AD7C93',material:'glass',nav:'gray',neutral:'slate',density:'relaxed',radius:'round',pattern:'image',backgroundId:'violet',strength:.35}
  };
  const NEUTRALS={
    cold:{light:['#F5F6F8','#FFFFFF','#F3F4F6','#EBEDF0'],dark:['#0B0C0E','#14161A','#1C1F24','#242830']},
    blue:{light:['#F0F4F8','#FCFDFF','#E9EFF5','#DFE7F0'],dark:['#0C1118','#141C26','#1C2734','#273446']},
    stone:{light:['#F5F5F2','#FFFFFD','#EFEFED','#E7E7E3'],dark:['#121311','#1A1C18','#242620','#30332C']},
    slate:{light:['#EFF0F3','#FBFBFD','#E8E9EE','#DEDFE7'],dark:['#101116','#191A22','#242531','#30313F']}
  };
  const DENSITIES={compact:[24,32,38,8,16,16,6,46],standard:[28,36,42,12,20,20,8,54],relaxed:[32,42,48,16,24,28,10,62]};
  const RADII={sharp:['8px','6px','4px'],standard:['16px','12px','8px'],round:['24px','16px','12px']};
  const COLORS=['#18181B','#3164D5','#438F80','#5C5BD6','#AD5C4C','#AD7C93','#786B63','#4F7F9B','#3F536D','#5A626D','#4F6D5C','#796883','#417E8B','#6B7280'];
  const hexRgb=hex=>hex.slice(1).match(/../g).map(value=>parseInt(value,16));
  const rgbHex=rgb=>'#'+rgb.map(value=>Math.round(value).toString(16).padStart(2,'0')).join('').toUpperCase();
  const mix=(hex,target,amount)=>rgbHex(hexRgb(hex).map((value,index)=>value+(hexRgb(target)[index]-value)*amount));
  const rgba=(hex,alpha)=>'rgba('+hexRgb(hex).join(',')+','+alpha+')';
  const luminance=hex=>hexRgb(hex).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,index)=>sum+v*[.2126,.7152,.0722][index],0);
  function accentForeground(hex){const value=luminance(hex),dark=(value+.05)/(luminance('#111827')+.05),light=1.05/(value+.05);if(Math.max(dark,light)<4.5)return '#000000';return dark>=light?'#111827':'#FFFFFF';}
  const cssString=value=>JSON.stringify(String(value)).replace(/\u007f/g,'').replace(/</g,'\\3C ');
  function scheme(brand,theme,paths){
    const dark=theme==='S2',neutral=NEUTRALS[brand.neutral],base=neutral[dark?'dark':'light'];
    const [canvas,island,subtle,hover]=base,[islandRadius,cardRadius,controlRadius]=RADII[brand.radius];
    const isDefault=brand.primary==='#18181B',accent=isDefault?(dark?'#F4F4F5':'#18181B'):(dark?mix(brand.primary,'#FFFFFF',.60):brand.primary);
    const foreground=accentForeground(accent),accentHover=isDefault?(dark?'#E4E4E7':'#27272A'):mix(accent,foreground==='#FFFFFF'?'#000000':'#FFFFFF',.1);
    const glass=brand.material==='glass',outline=brand.material==='outline';
    const values={
      '--accent-primary':accent,'--accent':'var(--accent-primary)','--accent-hover':accentHover,'--accent-fg':foreground,
      '--focus-ring':rgba(accent,dark?.14:.08),'--selection-bg':isDefault&&dark?'rgba(255,255,255,.18)':rgba(accent,dark?.18:.12),'--selection-text':'var(--text-primary)',
      '--bg-canvas':canvas,'--bg-island':glass?rgba(island,dark?.76:.70):island,'--bg-subtle':subtle,'--bg-hover':hover,
      '--border-hairline':dark?'rgba(255,255,255,'+(outline?'.20':'.07')+')':'rgba(0,0,0,'+(outline?'.16':'.06')+')',
      '--border-subtle':dark?'rgba(255,255,255,.12)':'rgba(0,0,0,.08)',
      '--surface-blur':glass?'16px':'0px',
      '--shadow-island':outline?'none':dark?'0 2px 12px rgba(0,0,0,.28)':glass?'0 8px 28px rgba(42,57,78,.07)':'0 2px 10px rgba(15,23,42,.03),0 1px 2px rgba(15,23,42,.03)',
      '--shadow-card':outline?'none':dark?'0 2px 8px rgba(0,0,0,.22)':'0 2px 8px rgba(15,23,42,.045)',
      '--shadow-card-hover':outline?'none':dark?'0 10px 24px rgba(0,0,0,.40)':'0 10px 24px rgba(15,23,42,.08)',
      '--shadow-popover':outline?'none':dark?'0 14px 36px rgba(0,0,0,.52)':'0 10px 30px rgba(15,23,42,.08),0 2px 6px rgba(15,23,42,.04)',
      '--shadow-modal':outline?'none':dark?'0 14px 36px rgba(0,0,0,.52)':'0 10px 30px rgba(15,23,42,.12)',
      '--glass-bg':rgba(island,dark?.78:.72),'--glass-blur':glass?'16px':'0px',
      '--radius-island':islandRadius,'--radius-card':cardRadius,'--radius-control':controlRadius,
      '--nav-bg':brand.nav==='dark'?(dark?'#101620':'#202A38'):brand.nav==='gray'?subtle:(glass?rgba(island,.70):island),
      '--nav-text':brand.nav==='dark'?'#BBC5D3':dark?'#A7AFBC':'#5D6878',
      '--nav-active-bg':brand.nav==='dark'?'#354458':hover,'--nav-active-text':brand.nav==='dark'?'#F5F7FA':dark?'#F3F4F6':'#111827',
      '--nav-border':brand.nav==='dark'?'rgba(255,255,255,.08)':dark?'rgba(255,255,255,.07)':'rgba(0,0,0,.06)',
      '--background-image':brand.pattern==='image'?'url('+cssString((paths.background||''))+')':'none','--background-strength':String(brand.strength),
      '--canvas-background':'none','--canvas-background-size':'auto'
    };
    const densityKeys=['--h-sm','--h-md','--h-lg','--gap-island','--pad-panel','--gap-section','--gap-inline','--h-row'];
    densityKeys.forEach((key,index)=>values[key]=DENSITIES[brand.density][index]+'px');
    if(brand.pattern==='image'){
      const wash='color-mix(in srgb,var(--bg-canvas) calc((1 - var(--background-strength)) * 100%),transparent)';
      values['--canvas-background']='linear-gradient('+wash+','+wash+'),var(--background-image)';values['--canvas-background-size']='cover';
    }else if(brand.pattern==='dots'){
      values['--canvas-background']='radial-gradient(var(--dot-grid) 1px,transparent 1px)';values['--canvas-background-size']='20px 20px';
    }else if(brand.pattern==='gradient')values['--canvas-background']='linear-gradient(135deg,'+rgba(accent,.08)+',transparent 70%)';
    return values;
  }

  const MIME={png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml'};
  const defaultState=()=>({...PRESETS.cold,preset:'cold',name:'我的工作台',theme:'S1',logo:null,background:null});
  function need(ok,message){if(!ok)throw new Error(message);}
  function normalizeState(input){
    need(input&&typeof input==='object'&&!Array.isArray(input),'风格参数必须是对象');
    const value={...defaultState(),...input};
    const enums={preset:[...Object.keys(PRESETS),'custom'],material:['island','glass','outline'],nav:['light','gray','dark'],neutral:Object.keys(NEUTRALS),density:Object.keys(DENSITIES),radius:Object.keys(RADII),pattern:['solid','dots','gradient','image'],theme:['S1','S2'],backgroundId:BACKGROUNDS.map(b=>b.id)};
    for(const [key,allowed] of Object.entries(enums))need(allowed.includes(value[key]),'无效的风格选项：'+key);
    need(typeof value.name==='string'&&value.name.trim().length>0&&value.name.length<=64&&!/[\x00-\x1f\x7f]/.test(value.name),'系统名称须为1–64个有效字符');
    need(typeof value.primary==='string'&&/^#[0-9a-f]{6}$/i.test(value.primary),'主色须为六位Hex色值');
    need(typeof value.strength==='number'&&Number.isFinite(value.strength)&&value.strength>=0&&value.strength<=1,'背景强度须在0–1之间');
    const result={};for(const key of [...Object.keys(enums),'name','primary','strength'])result[key]=value[key];
    result.primary=value.primary.toUpperCase();result.name=value.name.trim();
    for(const [key,max] of [['logo',2],['background',8]]){
      const file=value[key];if(!file){result[key]=null;continue;}
      need(typeof file==='object'&&typeof file.name==='string'&&file.name.length<=255,'无效的上传文件');
      need(Object.hasOwn(MIME,file.ext)&&file.mime===MIME[file.ext],'只支持PNG、JPG、WebP或SVG');
      need(typeof file.data==='string'&&file.data.startsWith('data:'+file.mime+';base64,'),'无效的图片数据');
      const base64=file.data.slice(file.data.indexOf(',')+1);
      need(base64.length>0&&/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64),'无效的图片编码');
      need(base64.length/4*3-(base64.endsWith('==')?2:base64.endsWith('=')?1:0)<=max*1024*1024,'上传图片超出'+max+'MB限制');
      result[key]={name:file.name,ext:file.ext,mime:file.mime,data:file.data};
    }
    return result;
  }
  function hash(text){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return(h>>>0).toString(16).padStart(8,'0');}
  function svgURL(svg){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);}
  function validateSVG(text){
    const tags=new Set('svg g defs title desc path rect circle ellipse line polyline polygon text tspan lineargradient radialgradient stop pattern clippath mask filter feblend fecolormatrix fecomponenttransfer fecomposite feconvolvematrix fediffuselighting fedisplacementmap fedistantlight fedropshadow feflood fefunca fefuncb fefuncg fefuncr fegaussianblur femerge femergenode femorphology feoffset fepointlight fespecularlighting fespotlight fetile feturbulence'.split(' '));
    for(const tag of text.matchAll(/<\s*\/?\s*([^\s/>!?]+)/g))need(tags.has(tag[1].toLowerCase()),'SVG 仅允许标准静态图形元素');
    need(!text.includes('\\')&&!/<\s*style\b|\bstyle\s*=|&(?!(?:amp|lt|gt|quot|apos);)|\bxml:base\s*=/i.test(text),'SVG 请使用无 CSS、前缀元素或自定义实体的静态图形');
    need(/<svg[\s>]/i.test(text)&&!/<\s*(?:script|foreignObject|iframe|object|embed|image|use|animate\w*|set)\b/i.test(text)&&!(/\bon\w+\s*=|\b(?:href|src)\s*=|@import|<!ENTITY|<!DOCTYPE/i.test(text)),'SVG 仅允许无脚本、无外部引用的静态图形');
    for(const match of text.matchAll(/url\s*\(([^)]*)\)/gi))need(/^["']?#[\w.-]+["']?$/.test(match[1].trim()),'SVG 不允许外部图片或字体引用');
  }
  function recordsFor(state){
    const files=[],paths={logo:null,background:null};
    if(state.logo){const f=state.logo;paths.logo='assets/style-picker-logo-'+hash(f.data)+'.'+f.ext;files.push({path:paths.logo,mime:f.mime,base64:f.data.split(',')[1]});}
    if(state.pattern==='image'){
      if(state.background){const f=state.background;paths.background='assets/style-picker-background-'+hash(f.data)+'.'+f.ext;files.push({path:paths.background,mime:f.mime,base64:f.data.split(',')[1]});}
      else{const bg=BACKGROUNDS.find(b=>b.id===state.backgroundId);paths.background='assets/style-picker-'+bg.id+'-'+hash(bg.svg)+'.svg';files.push({path:paths.background,mime:'image/svg+xml',text:bg.svg});}
    }
    return {files,paths};
  }
  function common(state,paths){return {'--brand-name':cssString(state.name),'--brand-logo':paths.logo?'url('+cssString(paths.logo)+')':'none','--brand-symbol':paths.logo?'""':'"UI"','--brand-logo-surface':paths.logo?'transparent':'var(--accent)'};}
  function exportCSS(state,paths){
    const block=(selector,values)=>[selector+' {',...Object.entries(values).map(([key,value])=>'  '+key+': '+value+';'),'}'];
    return [...block(':root',common(state,paths)),...block(':root, [data-theme="S1"]',scheme(state,'S1',paths)),...block('[data-theme="S2"]',scheme(state,'S2',paths)),''].join('\n');
  }
  function preview(input){
    const state=normalizeState(input),paths={logo:state.logo?.data||null,background:state.pattern==='image'?(state.background?.data||svgURL(BACKGROUNDS.find(b=>b.id===state.backgroundId).svg)):null};
    return {name:state.name,theme:state.theme,common:common(state,paths),schemes:{S1:scheme(state,'S1',paths),S2:scheme(state,'S2',paths)}};
  }
  function createPackage(input,confirmedAt=new Date().toISOString()){
    const state=normalizeState(input),{files,paths}=recordsFor(state),schemes={S1:scheme(state,'S1',paths),S2:scheme(state,'S2',paths)};
    const spec={schemaVersion:1,confirmed:true,confirmedAt,name:state.name,preset:state.preset,presetName:PRESETS[state.preset]?.label||'自定义风格',theme:state.theme,
      primary:state.primary,neutral:state.neutral,material:state.material,navigation:state.nav,density:state.density,radius:state.radius,
      radii:{island:parseInt(RADII[state.radius][0]),card:parseInt(RADII[state.radius][1]),control:parseInt(RADII[state.radius][2]),pill:999},
      controlHeights:{sm:DENSITIES[state.density][0],md:DENSITIES[state.density][1],lg:DENSITIES[state.density][2]},
      spacing:{island:DENSITIES[state.density][3],panel:DENSITIES[state.density][4],section:DENSITIES[state.density][5],inline:DENSITIES[state.density][6]},
      neutralSurfaces:NEUTRALS[state.neutral],
      background:{type:state.pattern,preset:state.backgroundId,strength:state.strength,path:paths.background,source:state.background?'upload':'preset',originalName:state.background?.name||null},
      logo:state.logo?{path:paths.logo,originalName:state.logo.name}:null,
      assets:files.map(f=>f.path),tokens:schemes,
      selection:Object.fromEntries(Object.entries(state).filter(([key])=>!['logo','background'].includes(key))),
      files:{css:'theme-override.css',spec:'theme-spec.json'}};
    return {state,css:exportCSS(state,paths),spec,assets:files};
  }
  root.StyleTheme=Object.freeze({PRESETS,BACKGROUNDS,NEUTRALS,DENSITIES,RADII,COLORS,MIME,defaultState,normalizeState,scheme,createPackage,preview,svgURL,validateSVG});
})(globalThis);
