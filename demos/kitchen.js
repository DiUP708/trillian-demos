'use strict';
const q = selector => document.querySelector(selector);
const state = {layout:'Wall run', finish:'Sage', stone:'Limestone', count:5};
const fronts = {Sage:0x788776, Walnut:0x724b34, Chalk:0xd9d3c4};
const tops = {Limestone:0xdfd5c1, Graphite:0x383938};
const money = new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
function estimate(){
  const units=state.count+(state.layout==='With island'?3:0);
  return units*(460+(state.finish==='Walnut'?140:0)+(state.stone==='Graphite'?95:55))+350;
}
let renderer, scene, camera, model, angle=.48;
function box(x,y,z,w,h,d,color,parent=model){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.72}));
  mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function cabinetRun(count,z,island){
  const width=count*.6, depth=island?.83:.6;
  box(0,.07,z,width-.08,.14,depth-.08,0x443d33);
  box(0,.49,z,width,.72,depth,fronts[state.finish]);
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*.6;
    box(x,.49,z+depth/2,.586,.69,.027,fronts[state.finish]);
    box(x,.74,z+depth/2+.028,.24,.017,.024,0x393631);
  }
  box(0,.872,z,width+.05,.048,depth+.07,tops[state.stone]);
}
function rebuild(){
  if(!renderer)return;
  if(model){scene.remove(model);model.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})}
  model=new THREE.Group();scene.add(model);
  const w=state.count*.6;
  box(0,-.08,.22,5.7,.15,4.7,0xb5a48e);
  box(0,1.4,-1.34,5.7,2.8,.12,0xe4ddcd);
  box(0,1.22,-1.25,w+.12,.63,.055,tops[state.stone]);
  cabinetRun(state.count,-.93,false);
  if(state.layout==='With island')cabinetRun(3,.78,true);
  box(-w/2+.55,.902,-.92,.59,.018,.4,0x9a9993);
  box(-w/2+.55,.915,-.92,.47,.012,.31,0x626662);
  box(-w/2+.55,1.04,-1.14,.032,.29,.032,0x737671);
  box(-w/2+.55,1.18,-1.07,.032,.032,.17,0x737671);
  box(w/2-.52,.905,-.92,.62,.019,.43,0x292c2b);
  for(const dx of [-.16,.16])for(const dz of [-.1,.1]){
    const ring=new THREE.Mesh(new THREE.RingGeometry(.064,.071,32),new THREE.MeshBasicMaterial({color:0x868986}));
    ring.rotation.x=-Math.PI/2;ring.position.set(w/2-.52+dx,.917,-.92+dz);model.add(ring);
  }
  box(0,1.68,-1.1,w,.055,.33,0x947453);
  for(const [x,h] of [[-.7,.22],[-.50,.16],[.58,.27]]){
    const jar=new THREE.Mesh(new THREE.CylinderGeometry(.065,.085,h,24),new THREE.MeshStandardMaterial({color:0xab9577}));
    jar.position.set(x,1.71+h/2,-1.08);model.add(jar);
  }
  draw();
}
function draw(){
  if(!renderer)return;
  const canvas=renderer.domElement, w=canvas.clientWidth,h=canvas.clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;
  const radius=Math.max(5.1,5.6/camera.aspect);
  camera.position.set(radius*Math.sin(angle),2.85,radius*Math.cos(angle));camera.lookAt(0,1,-.28);
  camera.updateProjectionMatrix();renderer.render(scene,camera);
}
function refresh(){
  q('output').textContent=money.format(estimate());
  for(const id of ['layout','finish','stone'])for(const b of q('#'+id).children)b.setAttribute('aria-pressed',String(b.textContent===state[id]));
  rebuild();
}
for(const [id,items] of Object.entries({layout:['Wall run','With island'],finish:Object.keys(fronts),stone:Object.keys(tops)})){
  for(const item of items){const b=document.createElement('button');b.textContent=item;b.onclick=()=>{state[id]=item;refresh()};q('#'+id).append(b)}
}
q('#width').onchange=e=>{state.count=Number(e.target.value);refresh()};
function rotate(delta){angle=Math.max(-1.28,Math.min(1.28,angle+delta));draw()}
q('#left').onclick=()=>rotate(-.25);q('#right').onclick=()=>rotate(.25);q('#reset').onclick=()=>{angle=.48;draw()};
q('.download').onclick=()=>{
 const lines=['FORMA / Kitchen design brief',state.layout,'Cabinet run: '+(state.count*.6).toFixed(1)+' m','Finish: '+state.finish,'Worktop: '+state.stone,'Illustrative cabinetry estimate: '+money.format(estimate()),'Excludes appliances, delivery and installation.'];
 const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='kitchen-design.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
try{
 const canvas=q('canvas');renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 scene=new THREE.Scene();scene.background=new THREE.Color(0xe4ded2);camera=new THREE.PerspectiveCamera(36,1,.1,80);
 scene.add(new THREE.HemisphereLight(0xfffaf0,0x938776,1.18));const sun=new THREE.DirectionalLight(0xfff2d9,.95);sun.position.set(-3,6,4);scene.add(sun);
 let last;canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(last!==undefined){rotate((last-e.clientX)*.009);last=e.clientX}};
 canvas.onlostpointercapture=()=>{last=undefined};new ResizeObserver(draw).observe(canvas);
}catch(e){renderer=null;q('.fallback').hidden=false;q('.views').hidden=true}
refresh();
