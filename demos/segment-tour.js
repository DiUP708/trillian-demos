function startTour(kind,notes,confirmText){
 const el=id=>document.getElementById(id), canvas=el('view'), T=window.THREE;
 let angle=.8,renderer,scene,camera,objects=[],selected=0,inside=false;
 const water=kind==='destination';
 if(T)try{renderer=new T.WebGLRenderer({canvas,antialias:true});}catch{}
 if(renderer){
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));scene=new T.Scene();scene.background=new T.Color(water?0xb7d2d4:0xd9d3c4);
  camera=new T.PerspectiveCamera(54,1,.1,90);
  scene.add(new T.HemisphereLight(0xfff8df,0x899083,1.3));
  const l=new T.DirectionalLight(0xffffff,1);l.position.set(6,8,2);scene.add(l);
 }else el('hint').textContent='3D preview unavailable. Explore the options using the selector.';
 function block(x,y,z,w,h,d,color,round=false){
  const g=round?new T.CylinderGeometry(w/2,w/2,h,32):new T.BoxGeometry(w,h,d);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color}));m.material.color.convertSRGBToLinear();m.position.set(x,y,z);scene.add(m);objects.push(m);return m;
 }
 const wood=0xb48c61,green=0x5b756a,clay=0xac6952;
 function table(x,z,w,d,height,color,round=false){block(x,height,z,w,.16,d,color,round);for(const dx of [-1,1])for(const dz of [-1,1])block(x+dx*w*.34,height/2,z+dz*d*.34,.13,height,.13,0x594a40);}
 function build(){
  if(!renderer)return;
  for(const m of objects){scene.remove(m);m.geometry.dispose();m.material.dispose();}objects=[];
  block(0,-.14,0,18,.24,16,water?0x50898e:0xafaa98);
  if(!water){block(0,2.1,-5.7,16,4.2,.15,0xe9e0ca);for(let n=-3;n<=3;n++)block(n*2,2.4,-5.55,1.55,2,.1,0x9eb7af);}
  const i=selected;
  if(kind==='gallery'){block(0,.5,0,3,1,1.8,0xe8dfce);for(let n=0;n<7;n++){const m=block((n-3)*.33,1.7+.3*Math.sin(n+i),0,.38,1.5,.4,[green,clay,0x466779][i]);m.rotation.z=.13*(n-3)*(i+1);}}
  if(kind==='wellness'){for(let n=0;n<6;n++){const x=n%3*2.7-2.7,z=Math.floor(n/3)*2.8-1.4;block(x,.09,z,1.1,.15,2.1,[green,clay,wood][i]);if(i===1)table(x,z,1,.45,.65,0x3c453d);if(i===2)block(x,.36,z-.6,.75,.45,.45,0xeee4d2,true);}}
  if(kind==='events'){if(i===1){for(let n=0;n<24;n++)block(n%6*1.1-2.8,.35,Math.floor(n/6)*1.15-1.7,.64,.65,.6,green);}else{for(let n=0;n<(i===0?4:6);n++)table(n%2*4-2,Math.floor(n/2)*2.6-2,i===0?3.5:1.55,1.1,.95,wood,i===2);}}
  if(kind==='campus'){for(let n=0;n<(i===1?12:4);n++)table(n%4*2-3,Math.floor(n/4)*1.6-1,i===0?1.8:1.15,i===2?1.1:.7,i===0?1.05:.75,i===2?green:wood,i===2);}
  if(kind==='showroom'){const finish=el('extra').selectedIndex;table(0,0,[4.2,3.8,3.1][i],[1.8,.75,.65][i],[1.38,1.55,.82][i],finish===2?0xe5ddd0:finish===1?0x554039:[wood,0x805b43,0xc5ac86][i]);}
  if(water){block(0,.12,0,2,.3,12,wood);for(let n=-2;n<=2;n++){block(1.7,.5,n*2,.15,1,.15,0x624f42);if(i!==1)block(-2.2,.2,n*2,2.5,.25,.6,wood);}if(i===2){block(3.2,.48,1,1.6,.7,3.8,0xf6e9ce);block(3.2,2.5,1,.1,4,.1,wood);}if(i===1)table(0,-2,1.7,.6,.78,green);}
  render();
 }
 function render(){if(!renderer)return;const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const r=kind==='showroom'||kind==='gallery'?6:8.5;camera.position.set(r*Math.cos(angle),kind==='events'?6:3.1,r*Math.sin(angle));camera.lookAt(0,.7,0);if(inside){const x=(selected-1)*1.6,z=3.1;camera.position.set(x,1.55,z);camera.lookAt(x+Math.sin(angle)*4,1.2,z-4*Math.cos(angle));}renderer.render(scene,camera);}
 const walk=document.createElement('button');walk.textContent='Step inside';el('next').after(walk);walk.onclick=()=>{inside=!inside;angle=inside?0:.8;walk.textContent=inside?'Return to overview':'Step inside';render();};
 if(kind==='gallery'){const marker=document.createElement('button');marker.textContent='ⓘ Exhibit note';marker.style.cssText='position:absolute;top:50%;left:45%';canvas.parentElement.append(marker);marker.onclick=()=>{el('result').textContent=notes[selected];};}
 const held=new Set();
 function key(){return selected+'|'+(el('extra')?.value||'');}
 function update(){selected=el('pick').selectedIndex;el('detail').textContent=notes[selected];el('result').textContent='';el('action').disabled=held.has(key());build();}
 el('pick').onchange=update;if(el('extra'))el('extra').onchange=update;
 el('action').onclick=()=>{el('result').textContent=confirmText+' · '+el('pick').value+(el('extra')?' · '+el('extra').value:'')+'.';if(['campus','destination','wellness'].includes(kind)){held.add(key());el('action').disabled=true;}};
 el('prev').onclick=()=>{angle-=.5;render();};el('next').onclick=()=>{angle+=.5;render();};
 let x=null;canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId);};canvas.onpointermove=e=>{if(x!==null){angle-=(e.clientX-x)*.01;x=e.clientX;render();}};canvas.onpointerup=canvas.onpointercancel=()=>x=null;
 new ResizeObserver(render).observe(canvas);update();
}
