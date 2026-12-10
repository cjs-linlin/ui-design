/* 无压缩 ZIP，UTF-8 文件名；离线打开时无需 fetch、npm 或本地服务。 */
(function(root){
  'use strict';
  const encoder=new TextEncoder();
  function bytes(value){if(typeof value==='string')return encoder.encode(value);return value instanceof Uint8Array?value:new Uint8Array(value);}
  function crc32(data){let crc=0xffffffff;for(const value of data){crc^=value;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return(crc^0xffffffff)>>>0;}
  function header(size){const data=new Uint8Array(size);return {data,view:new DataView(data.buffer)};}
  function zip(files){
    const local=[],central=[];let offset=0,totalCentral=0;
    for(const file of files){
      const name=encoder.encode(file.path),data=bytes(file.data),crc=crc32(data),h=header(30);
      h.view.setUint32(0,0x04034b50,true);h.view.setUint16(4,20,true);h.view.setUint16(6,0x0800,true);h.view.setUint16(12,0x21,true);
      h.view.setUint32(14,crc,true);h.view.setUint32(18,data.length,true);h.view.setUint32(22,data.length,true);h.view.setUint16(26,name.length,true);
      local.push(h.data,name,data);
      const c=header(46);c.view.setUint32(0,0x02014b50,true);c.view.setUint16(4,20,true);c.view.setUint16(6,20,true);c.view.setUint16(8,0x0800,true);c.view.setUint16(14,0x21,true);
      c.view.setUint32(16,crc,true);c.view.setUint32(20,data.length,true);c.view.setUint32(24,data.length,true);c.view.setUint16(28,name.length,true);c.view.setUint32(42,offset,true);
      central.push(c.data,name);totalCentral+=46+name.length;offset+=30+name.length+data.length;
    }
    const end=header(22);end.view.setUint32(0,0x06054b50,true);end.view.setUint16(8,files.length,true);end.view.setUint16(10,files.length,true);end.view.setUint32(12,totalCentral,true);end.view.setUint32(16,offset,true);
    const result=new Uint8Array(offset+totalCentral+22);let at=0;for(const chunk of [...local,...central,end.data]){result.set(chunk,at);at+=chunk.length;}return result;
  }
  function packageFiles(pack){return [{path:'theme-override.css',data:pack.css},{path:'theme-spec.json',data:JSON.stringify(pack.spec,null,2)+'\n'},...pack.assets.map(file=>({path:file.path,data:file.base64?Uint8Array.from(atob(file.base64),c=>c.charCodeAt(0)):file.text}))];}
  root.StylePickerZip={zip,packageFiles};
})(globalThis);
