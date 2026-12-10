const {chromium}=require('playwright');const fs=require('fs');
const V={
 '1-ok':{pos:[0,4.8,17.2],at:[0,4.2,-6],fov:66},
 '1-no':{pos:[-6.5,1.75,5.5],at:[-13,3,-3],fov:48,roll:9,showPerson:[-7.7,0,3.9]},
 '2-ok':{pos:[0,3.4,0.6],at:[0,4.2,22],fov:78},
 '2-no':{pos:[0,3.4,0.6],at:[2.5,1,9],fov:28,dark:.62},
 '3-ok':{pos:[-9.7,2.9,-12.4],at:[5,2.6,-1],fov:74},
 '3-no':{pos:[-9.3,3,-5.6],at:[-9.3,3,-3],fov:55},
 '4-ok':{pos:[0,2.6,-6.2],at:[0,12,-6.21],fov:100,up:[0,0,-1]},
 '4-no':{pos:[0.3,8,-1.1],at:[0,8.6,-2.0],fov:40},
 '5-ok':{pos:[0,5.2,6],at:[0,5,-13],fov:72},
 '5-no':{pos:[0,5.2,6],at:[0,5.2,-13],fov:16},
 '6-ok':{pos:[-12.6,2.5,-11],at:[-14.7,2.55,-11],fov:48},
 '6-no':{pos:[-5.5,3,-11.6],at:[-14.7,2.6,-11],fov:62,glare:1},
 '7-ok':{pos:[7.2,2.7,-8.8],at:[11,2.6,-12.9],fov:74},
 '7-no':{pos:[10.3,2.7,-11.6],at:[11,2.9,-12.9],fov:45,roll:-12,filter:'blur(9px)'},
};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8811/index.html');await p.waitForFunction(()=>window.ready,null,{timeout:60000});
for(const [k,v] of Object.entries(V)){
  const d=await p.evaluate((v)=>window.shot(v),v);fs.writeFileSync(`/tmp/render/out/${k}.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(k);}
await b.close()})();
