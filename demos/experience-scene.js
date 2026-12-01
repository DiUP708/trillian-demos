/* Original illustrative geometry. Render on input or resize only. */
function experienceScene(canvas, automotive) {
  if (!window.THREE) return null;
  const T=THREE;
  let renderer;
  try { renderer=new T.WebGLRenderer({canvas,antialias:true}); } catch {return null;}
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(62,1,.05,110);
  scene.background=new T.Color(automotive?0x34434a:0xecdac4);
  scene.add(new T.HemisphereLight(0xfff8ec,0x899187,1.2));
  const light=new T.DirectionalLight(0xffe6c6,1.25);light.position.set(-5,9,5);scene.add(light);
  function shape(geo,color,x,y,z,parent=scene){
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.52}));
    mesh.material.color.convertSRGBToLinear();mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const box=(w,h,d,col,x,y,z,parent)=>shape(new T.BoxGeometry(w,h,d),col,x,y,z,parent);
  const drum=(r,h,col,x,y,z,parent)=>shape(new T.CylinderGeometry(r,r,h,40),col,x,y,z,parent);
  const paint=[],rims=[],trim=[];
  let angle=automotive?.72:0, pitch=0, showroom=false,table=0;
  const positions=[[-3,-2],[3,-2],[-3,2],[3,2]];
  box(23,.12,18,automotive?0x434d52:0xb68b64,0,-.08,0);
  for(const z of [-8,8])box(22,5,.15,automotive?0x515c60:0xd9c8b3,0,2.5,z);
  for(const x of [-11,11])box(.15,5,16,0xcac7b7,x,2.5,0);
  for(let n=-4;n<=4;n++){
    box(1.7,2.8,.15,automotive?0x56666b:0x91b3ad,n*2,2.7,-7.85);
    box(.08,2.8,.18,0x494c45,n*2,2.7,-7.7);
  }
  if(!automotive){
    for(let i=0;i<positions.length;i++){
      const [x,z]=positions[i];
      drum(1,.12,0x815b3b,x,.85,z);drum(.13,.82,0x443f38,x,.41,z);
      drum(.13,.27,0xd4b68f,x,1.03,z);
      for(let j=0;j<(i===3?6:i===0?2:4);j++){
        let a=j*Math.PI*2/(i===3?6:i===0?2:4),cx=x+1.23*Math.cos(a),cz=z+1.23*Math.sin(a);
        drum(.31,.43,0x44665a,cx,.27,cz);
        const back=box(.56,.52,.11,0x435f53,cx+.25*Math.cos(a),.63,cz+.25*Math.sin(a));back.rotation.y=Math.PI/2-a;
        drum(.16,.025,0xf4eee1,x+.67*Math.cos(a),.925,z+.67*Math.sin(a));
      }
    }
    for(let x=-8;x<10;x+=4){drum(.55,.14,0xa78447,x,3.8,0);drum(.025,1.2,0x5c5144,x,4.4,0);}
    box(5,1.1,1.1,0x526554,0,.55,6);
    box(5.3,.14,1.3,0x77563f,0,1.16,6);
    for(let i=0;i<7;i++){
      const x=-2.2+i*.68;
      drum(.09,.34,i%2?0x4c603e:0x9b653b,x,1.41,6);
      drum(.045,.15,0x485039,x,1.64,6);
    }
    for(const x of [-7,7])for(const z of [-5,5]){
      drum(.41,.69,0xb16f4a,x,.35,z);drum(.09,1.65,0x795b40,x,1.24,z);
      for(let j=0;j<7;j++){
        const a=j*2.4;const leaf=shape(new T.SphereGeometry(.52,10,8),j%2?0x537248:0x3f6344,x+.34*Math.cos(a),1.85+.17*j,z+.34*Math.sin(a));
        leaf.scale.set(.85,1.35,.8);
      }
    }
    for(const x of [-5,0,5]){
      box(2.4,1.8,.12,0x785a40,x,2.25,7.82);
      box(2.2,1.6,.14,0xd7b98c,x,2.25,7.72);
      for(let j=0;j<4;j++)box(.36,.6+j*.19,.16,[0x804d39,0x586952,0x3c5143,0xb27b51][j],x-.76+j*.5,2.12,7.59);
    }
  }else{
    drum(4,.13,0x303b40,0,0,0);
    function profile(points,width,col){
      const path=new T.Shape();points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
      const mesh=shape(new T.ExtrudeGeometry(path,{depth:width,bevelEnabled:true,bevelSize:.095,bevelThickness:.09,bevelSegments:3,steps:1}),col,0,0,-width/2);
      return mesh;
    }
    paint.push(profile([[-2.25,.48],[-2.24,.8],[-1.85,1.03],[-.65,1.12],[1.39,1.12],[2.12,.93],[2.24,.73],[2.12,.45]],1.54,0x527a68));
    profile([[-1.02,1.08],[-.49,1.63],[.62,1.64],[1.32,1.09]],1.23,0x263e48);
    paint.push(box(1.13,.09,1.28,0x527a68,.08,1.72,0));
    for(const panel of paint){panel.material.metalness=.32;panel.material.roughness=.28;}
    for(const z of [-.84,.84]){
      box(.28,.055,.05,0x434d52,.54,.97,z);
      box(3.75,.035,.04,0xb5b3a5,0,.55,z*1.04);
      trim.push(box(3,.08,.08,0x55595b,0,.46,z));
      box(.09,.42,.055,0x30363b,.22,1.35,z*.79);
      for(const x of [-1.4,1.4]){
        const tyre=drum(.43,.25,0x202728,x,.48,z);tyre.rotation.x=Math.PI/2;
        const hub=drum(.29,.27,0xb6b8bb,x,.48,z);hub.rotation.x=Math.PI/2;rims.push(hub);
        for(let i=0;i<5;i++){const spoke=box(.048,.48,.025,0x30383a,x,.48,z+Math.sign(z)*.151);spoke.rotation.z=i*Math.PI/5;}
      }
      box(.25,.13,.19,0x29383b,-.68,1.19,z*1.1);
      box(.12,.12,.43,0xffe8a7,-2.16,.83,z*.65);
      box(.12,.1,.4,0xb5392d,2.14,.79,z*.67);
    }
  }
  function render(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    if(automotive&&!showroom){let radius=w/h<1.3?6.6:4.7;camera.position.set(radius*Math.cos(angle),2.5+pitch,radius*Math.sin(angle));camera.lookAt(0,.82,0);}
    else{
      const [x,z]=automotive?[5,4]:positions[table];
      camera.position.set(x,1.6,z+(automotive?0:1.55));
      camera.lookAt(x+Math.sin(angle)*4,1.55+pitch,z+(automotive?0:1.55)-4*Math.cos(angle));
    }
    renderer.render(scene,camera);
  }
  let drag=null;
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(!drag)return;angle-=(e.clientX-drag[0])*.009;pitch=Math.max(-1,Math.min(1,pitch+(e.clientY-drag[1])*.007));drag=[e.clientX,e.clientY];render();};
  canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
  new ResizeObserver(render).observe(canvas);render();
  return {turn(delta){angle+=delta;render();},place(i){table=i;angle=Math.atan2(-positions[i][0],positions[i][1]+1.55);pitch=-.65;render();},
    options(color,wheel,sport,room){paint.forEach(o=>o.material.color.set(color).convertSRGBToLinear());rims.forEach(o=>o.material.color.set(wheel).convertSRGBToLinear());trim.forEach(o=>o.material.color.set(sport?'#d29654':'#4c565a').convertSRGBToLinear());if(room!==showroom){angle=room?-1:.72;pitch=0;}showroom=room;render();}};
}
