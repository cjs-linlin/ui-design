(function(){
  'use strict';
  const Theme=globalThis.StyleTheme,$=id=>document.getElementById(id);
  const token=new URLSearchParams(location.search).get('token');
  let online=location.protocol!=='file:'&&!!token,connected=!online,saving=false,saved=false,pending=0,toastTimer;
  let state=Theme.defaultState(),mode='mini',view='l1',frameLoaded=false,frameCanReceive=false,frameReady=false,requestId=0;
  const uploadRequests={logo:0,background:0};
  const labels={material:{island:'标准浮岛',glass:'磨砂玻璃',outline:'极简线框'},nav:{light:'全浅统一',gray:'微灰区隔',dark:'深色侧栏'},density:{compact:'紧凑专业',standard:'标准舒适',relaxed:'宽松呼吸'}};
  function toast(message){$('pickerToast').textContent=message;$('pickerToast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('pickerToast').classList.remove('show'),2500);}
  function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
  function press(button,on){button.setAttribute('aria-pressed',String(on));button.classList.toggle('active',on);}
  function variables(target,values){for(const [key,value] of Object.entries(values))target.style.setProperty(key,value);}
  function currentPreview(){return Theme.preview(state);}
  function sendPreview(){
    if(!frameCanReceive)return;
    const payload={type:'ui-design-style-preview',id:++requestId,view,...currentPreview()};
    $('templateFrame').contentWindow.postMessage(payload,location.protocol==='file:'?'*':location.origin);
  }
  function scalePreviews(){
    const mini=$('miniViewport'),width=mini.clientWidth,height=mini.clientHeight;
    if(!mini.hidden&&width>0&&height>0){
      const scale=Math.min(1,width/860,height/520);
      variables(mini,{'--mini-width':width/scale+'px','--mini-height':height/scale+'px','--mini-scale':String(scale)});
    }
    const box=$('frameShell');if(!box.hidden)box.style.setProperty('--preview-scale',String(Math.max(.1,Math.min(box.clientWidth/1440,box.clientHeight/900))));
  }
  new ResizeObserver(scalePreviews).observe($('previewStage'));
  const BACKGROUNDS_PER_PAGE=14,backgroundButtons=[];let backgroundPage=0;
  function revealBackground(){backgroundPage=Math.floor(Math.max(0,Theme.BACKGROUNDS.findIndex(bg=>bg.id===state.backgroundId))/BACKGROUNDS_PER_PAGE);}
  function renderBackgroundGrid(){
    const locked=saving||saved,focused=document.activeElement,prev=$('backgroundPrev'),next=$('backgroundNext'),pages=Math.ceil((backgroundButtons.length+1)/BACKGROUNDS_PER_PAGE);
    backgroundPage=Math.max(0,Math.min(backgroundPage,pages-1));
    backgroundButtons.forEach((button,index)=>button.hidden=Math.floor(index/BACKGROUNDS_PER_PAGE)!==backgroundPage);
    $('backgroundUpload').hidden=Math.floor(backgroundButtons.length/BACKGROUNDS_PER_PAGE)!==backgroundPage;
    $('backgroundPageLabel').textContent=(backgroundPage+1)+' / '+pages;$('strengthInput').disabled=locked||state.pattern!=='image';$('backgroundClear').disabled=locked||(state.pattern!=='image'&&!state.background);
    prev.disabled=locked||backgroundPage===0;next.disabled=locked||backgroundPage===pages-1;
    if(focused===prev&&prev.disabled&&!next.disabled)next.focus();else if(focused===next&&next.disabled&&!prev.disabled)prev.focus();
  }
  function render(send=true){
    const model=currentPreview();$('miniPreview').dataset.theme=state.theme;variables($('configSidebar'),{'--picker-accent':state.primary});
    variables($('miniPreview'),{...model.common,...model.schemes[state.theme]});$('miniTitle').setAttribute('aria-label',state.name);
    if(document.activeElement!==$('nameInput'))$('nameInput').value=state.name;
    document.querySelectorAll('[data-key]').forEach(b=>press(b,state[b.dataset.key]===b.dataset.value));
    document.querySelectorAll('[data-preset]').forEach(b=>press(b,state.preset===b.dataset.preset));
    document.querySelectorAll('[data-color]').forEach(b=>press(b,state.primary===b.dataset.color));
    document.querySelectorAll('[data-background]').forEach(b=>press(b,state.pattern==='image'&&!state.background&&state.backgroundId===b.dataset.background));
    document.querySelectorAll('#themeModes [data-theme]').forEach(b=>press(b,state.theme===b.dataset.theme));
    document.querySelectorAll('[data-view]').forEach(b=>{const on=b.dataset.view===view;press(b,on);b.setAttribute('aria-selected',String(on));});
    $('backgroundOptions').hidden=false;$('strengthInput').value=Math.round(state.strength*100);$('strengthOutput').textContent=Math.round(state.strength*100)+'%';$('colorInput').value=state.primary;
    for(const key of ['logo','background']){
      const file=state[key],thumb=$(key==='logo'?'logoThumb':'backgroundThumb');$(key+'Remove').hidden=!file;thumb.hidden=!file;
      if(file)thumb.src=file.data;else thumb.removeAttribute('src');
    }
    $('logoFallback').hidden=!!state.logo;$('logoUpload').title=state.logo?state.logo.name+'（点击更换）':'上传 Logo';
    $('logoUpload').setAttribute('aria-label',state.logo?'更换 Logo':'上传 Logo');
    $('backgroundUploadIcon').hidden=!!state.background;$('backgroundUploadLabel').textContent=state.background?'自定义背景':'上传背景';
    $('backgroundUpload').title=state.background?state.background.name+'（点击更换）':'上传背景图';$('backgroundUpload').setAttribute('aria-label',state.background?'自定义背景，点击更换':'上传背景图');press($('backgroundUpload'),!!state.background&&state.pattern==='image');
    $('selectionSummary').textContent=(Theme.PRESETS[state.preset]?.label||'自定义风格')+' · '+labels.material[state.material]+' · '+labels.nav[state.nav]+' · '+labels.density[state.density];
    renderBackgroundGrid();$('applyBtn').disabled=saving||saved||pending>0||!connected;
    if(send)sendPreview();
  }
  const configButtons=[...document.querySelectorAll('[data-config-tab]')],configScroll=new Map();let configTab='presets';
  function setConfigTab(id,focus=false){
    const button=configButtons.find(b=>b.dataset.configTab===id);if(!button)return;
    const previous=$('config-panel-'+configTab);configScroll.set(configTab,previous.scrollTop);configTab=id;
    configButtons.forEach(b=>{const on=b===button;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
    document.querySelectorAll('[data-config-panel]').forEach(panel=>panel.hidden=panel.dataset.configPanel!==id);
    $('config-panel-'+id).scrollTop=configScroll.get(id)||0;if(focus)button.focus();
  }
  $('configTabs').addEventListener('click',event=>{const b=event.target.closest('[data-config-tab]');if(b)setConfigTab(b.dataset.configTab);});
  $('configTabs').addEventListener('keydown',event=>{
    const b=event.target.closest('[data-config-tab]');if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();
    const index=configButtons.indexOf(b),next=event.key==='Home'?0:event.key==='End'?configButtons.length-1:(index+(event.key==='ArrowRight'?1:-1)+configButtons.length)%configButtons.length;
    setConfigTab(configButtons[next].dataset.configTab,true);
  });
  setConfigTab('presets');
  function customize(){state.preset='custom';render();}
  for(const [id,preset] of Object.entries(Theme.PRESETS)){
    const b=element('button','brand-preset');b.type='button';b.dataset.preset=id;
    const palette=element('span','brand-preset-palette');for(const color of [preset.primary,Theme.NEUTRALS[preset.neutral].light[0],preset.nav==='dark'?'#202A38':Theme.NEUTRALS[preset.neutral].light[2]]){const dot=element('i');dot.style.background=color;palette.append(dot);}
    b.title=preset.label;b.append(palette,element('span','brand-preset-name',preset.label));$('presetList').append(b);
    b.addEventListener('click',()=>{uploadRequests.background++;state={...state,...preset,preset:id,background:null};revealBackground();render();});
  }
  document.querySelectorAll('[data-key="neutral"]').forEach(button=>{const dot=element('span','picker-neutral-dot');dot.style.background=Theme.NEUTRALS[button.dataset.value].light[2];dot.setAttribute('aria-hidden','true');button.prepend(dot);});
  for(const color of Theme.COLORS){const b=element('button','quick-color-swatch');b.type='button';b.style.background=color;b.dataset.color=color;b.setAttribute('aria-label','品牌色 '+color);$('colorList').insertBefore(b,$('colorList').lastElementChild);b.addEventListener('click',()=>{state.primary=color;customize();});}
  for(const background of Theme.BACKGROUNDS){const b=element('button','brand-background-tile');b.type='button';b.dataset.background=background.id;b.setAttribute('aria-label',background.label);const img=element('img');img.src=Theme.svgURL(background.svg);img.alt='';b.append(img,element('span','',background.label));$('backgroundList').insertBefore(b,$('backgroundUpload'));backgroundButtons.push(b);b.addEventListener('click',()=>{uploadRequests.background++;state.background=null;state.backgroundId=background.id;state.pattern='image';customize();});}
  $('backgroundClear').addEventListener('click',()=>{uploadRequests.background++;state.background=null;state.pattern='solid';customize();backgroundButtons.find(button=>!button.hidden)?.focus();});
  $('backgroundPrev').addEventListener('click',()=>{backgroundPage--;renderBackgroundGrid();});
  $('backgroundNext').addEventListener('click',()=>{backgroundPage++;renderBackgroundGrid();});
  document.querySelectorAll('[data-key]').forEach(b=>b.addEventListener('click',()=>{state[b.dataset.key]=b.dataset.value;if(b.dataset.key==='pattern')uploadRequests.background++;customize();}));
  document.querySelectorAll('#themeModes [data-theme]').forEach(b=>b.addEventListener('click',()=>{state.theme=b.dataset.theme;render();}));
  $('nameInput').addEventListener('input',()=>{state.name=$('nameInput').value.trim()||'我的工作台';render();});
  $('colorInput').addEventListener('input',()=>{state.primary=$('colorInput').value.toUpperCase();customize();});
  let strengthTimer;$('strengthInput').addEventListener('input',()=>{state.strength=Number($('strengthInput').value)/100;clearTimeout(strengthTimer);render(false);strengthTimer=setTimeout(sendPreview,50);});
  document.querySelectorAll('.brand-mini-nav button').forEach(b=>b.addEventListener('click',()=>document.querySelectorAll('.brand-mini-nav button').forEach(item=>item.classList.toggle('active',item===b))));
  document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
    mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(item=>{const on=item===b;item.classList.toggle('active',on);item.setAttribute('aria-selected',String(on));});
    $('miniViewport').hidden=mode!=='mini';$('frameShell').hidden=mode!=='full';$('templateNav').hidden=mode!=='full';$('previewStage').classList.toggle('full',mode==='full');
    if(mode==='full'&&!frameLoaded){frameLoaded=true;$('templateFrame').src=new URL('../../03-设计母版/母版预览.html?style-picker-preview=1#'+view,location.href).href;}
    scalePreviews();if(mode==='full')sendPreview();
  }));
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;$('frameStatus').textContent='同步中…';render();}));
  $('templateFrame').addEventListener('load',()=>{frameCanReceive=true;frameReady=false;sendPreview();scalePreviews();});
  window.addEventListener('message',event=>{
    if(event.source!==$('templateFrame').contentWindow||!(event.origin===location.origin||(location.protocol==='file:'&&event.origin==='null')))return;
    const data=event.data;if(!data||typeof data!=='object')return;
    if(data.type==='ui-design-style-preview-ready'){frameCanReceive=true;sendPreview();}
    else if(data.type==='ui-design-style-preview-applied'&&data.id===requestId){frameReady=true;$('frameStatus').textContent='已同步 · '+view.toUpperCase();}
    else if(data.type==='ui-design-preview-theme'&&['S1','S2'].includes(data.theme)){state.theme=data.theme;render(false);}
    else if(data.type==='ui-design-preview-view'&&/^l[1-5]$/.test(data.view)){view=data.view;render(false);}
  });
  async function loadImage(file,max){
    const ext=Object.keys(Theme.MIME).find(ext=>Theme.MIME[ext]===file.type);
    if(!ext||file.size>max*1024*1024)throw new Error('请选择'+max+'MB以内的PNG、JPG、WebP或SVG');
    const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('读取图片失败'));reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file);});
    if(ext==='svg')Theme.validateSVG(new TextDecoder().decode(Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))));
    const img=new Image();img.src=data;await img.decode();return {name:file.name,ext,mime:file.type,data};
  }
  for(const [key,max] of [['logo',2],['background',8]]){
    $(key+'Upload').addEventListener('click',()=>$(key+'File').click());
    $(key+'File').addEventListener('change',async event=>{
      const file=event.target.files[0];event.target.value='';if(!file)return;const request=++uploadRequests[key];pending++;render(false);
      try{const result=await loadImage(file,max);if(request!==uploadRequests[key])return;state[key]=result;if(key==='background')state.pattern='image';customize();}
      catch(e){toast(e.message||'无法识别图片');}finally{pending--;render();}
    });
    $(key+'Remove').addEventListener('click',()=>{uploadRequests[key]++;state[key]=null;if(key==='background')backgroundPage=Math.floor(backgroundButtons.length/BACKGROUNDS_PER_PAGE);customize();$(key+'Upload').focus();});
  }
  $('resetBtn').addEventListener('click',()=>{uploadRequests.logo++;uploadRequests.background++;state=Theme.defaultState();revealBackground();render();toast('已恢复默认风格');});
  async function api(route,body){
    const response=await fetch(new URL('/api/'+route,location.href),{method:body===undefined?'GET':'POST',headers:{'X-Style-Picker-Token':token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const result=await response.json();if(!response.ok||!result.ok&&route!=='session')throw new Error(result.error||'保存失败');return result;
  }
  function offlineMode(message){online=false;connected=true;$('applyBtn').textContent='导出皮肤文件包';$('destination').textContent='离线模式';$('cancelBtn').hidden=true;$('saveStatus').textContent=message||'离线导出后，将文件包解压到目标项目';$('saveDetail').textContent='包含完整CSS、结构化选型记录和所选素材，无需逐项复制';render(false);}
  $('applyBtn').addEventListener('click',async()=>{
    if(saving||saved||pending)return;saving=true;render(false);$('applyBtn').textContent=online?'正在保存…':'正在打包…';
    try{
      if(online){const result=await api('apply',state);saved=true;$('saveStatus').textContent='已保存到项目，可关闭窗口';$('saveDetail').textContent=result.outDir;$('saveDetail').title=result.outDir;document.querySelector('.picker-footer').classList.add('saved');document.querySelectorAll('.brand-config button,.brand-config input,#resetBtn').forEach(el=>el.disabled=true);}
      else{const pack=Theme.createPackage(state),zip=StylePickerZip.zip(StylePickerZip.packageFiles(pack));const url=URL.createObjectURL(new Blob([zip],{type:'application/zip'})),a=document.createElement('a');a.href=url;a.download=state.name.replace(/[\\/:*?"<>|]/g,'-')+'-项目皮肤.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('saveStatus').textContent='已导出皮肤文件包';$('saveDetail').textContent='解压到目标项目后即可读取CSS、JSON与assets素材';toast('已导出完整皮肤文件包');}
    }catch(e){$('saveStatus').textContent='保存未完成，可修正后重试';$('saveDetail').textContent=e.message;toast(e.message);}
    finally{saving=false;$('applyBtn').textContent=online?'确认并应用到项目':'导出皮肤文件包';render(false);}
  });
  $('cancelBtn').addEventListener('click',async()=>{if(!online||saving||saved)return;try{await api('cancel',{});saved=true;$('saveStatus').textContent='已取消，可关闭窗口';document.querySelector('.picker-footer').classList.add('saved');render(false);}catch(e){toast(e.message);}});
  if(online)api('session').then(result=>{connected=true;$('destination').textContent=result.outDir;$('destination').title=result.outDir;state.name=String(result.projectName||state.name).slice(0,64).trim()||'我的工作台';render();}).catch(e=>offlineMode('未连接回传服务，可使用离线导出'));
  else offlineMode();
  render();
  window.STYLE_PICKER={state:()=>structuredClone(state),status:()=>({mode,view,online,connected,saved,frameReady}),exportPackage:()=>Theme.createPackage(state)};
})();
