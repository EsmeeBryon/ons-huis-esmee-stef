'use strict';
const stage=document.querySelector('#stage'), statusLine=document.querySelector('#status');
function startRoom(){
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));stage.prepend(renderer.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(43,1,1,2200);
  scene.background=new THREE.Color('#eae7df');
  scene.add(new THREE.HemisphereLight(0xfffcf4,0xbfb8ab,2.4));
  const light=new THREE.DirectionalLight(0xfff6df,2.2);light.position.set(-80,370,240);scene.add(light);
  function group(parent=scene){const g=new THREE.Group();parent.add(g);return g}
  const materials=new Map();
  function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.78}));return materials.get(color)}
  function mesh(geo,color,parent){const m=new THREE.Mesh(geo,material(color));parent.add(m);return m}
  function box(x,y,z,w,h,d,color,parent=scene){const m=mesh(new THREE.BoxGeometry(w,h,d),color,parent);m.position.set(x+w/2,y+h/2,z+d/2);return m}
  function pipe(points,r,color,parent=scene){
    const pts=points.map(p=>new THREE.Vector3(...p));
    const curve=new THREE.CatmullRomCurve3(pts);
    return mesh(new THREE.TubeGeometry(curve,Math.max(8,points.length*6),r,8,false),color,parent);
  }
  const W=206.4,H=260.5,Z=160,wall='#ede8dd',mdf='#d7cfbf',inside='#f0eee6',gold='#987448';
  const back=group(),left=group(),right=group(),opposite=group();
  box(-4,0,-4,W+8,H,4,wall,back);box(.4,0,-.3,124,H,.5,'#42443f',back);
  // Door openings: toilet at the far end, front door at right, living room opposite.
  function doorway(g,length,start,width,height,color){
    if(start>0)box(0,0,0,start,H,3,wall,g);
    if(length>start+width)box(start+width,0,0,length-start-width,H,3,wall,g);
    box(start,height,0,width,H-height,3,wall,g);
    for(const x of [start,start+width-3])box(x,0,-1,3,height,5,'#c7c0b4',g);
    box(start,height-3,-1,width,3,5,'#c7c0b4',g);
    box(start+3,0,0,width-6,height-4,2,color,g);
    for(const y of [17,103]){const ph=y===17?68:height-125;
      for(const x of [start+11,start+width-13])box(x,y,2,1.3,ph,.65,'#c7bfae',g);
      for(const yy of [y,y+ph])box(start+11,yy,2,width-23,1.3,.65,'#c7bfae',g);
    }
    box(start+width-17,99,2,10,2,3,gold,g);
  }
  doorway(left,Z,57,90,207,'#dfd9cb');left.rotation.y=-Math.PI/2;
  doorway(right,Z,Z-54.6-100,100,225,'#d5c6ae');right.rotation.y=Math.PI/2;right.position.set(W,0,Z);
  doorway(opposite,W,108,90,207,'#e1dbce');opposite.rotation.y=Math.PI;opposite.position.set(W,0,Z);
  box(-3,-4,-3,W+6,3,Z+6,'#a69b88');
  for(let x=0;x<W;x+=52)for(let z=0;z<Z;z+=52)box(x,-1,z,Math.min(51.5,W-x),1,Math.min(51.5,Z-z),'#d7cdbb');
  const lamp=group();lamp.position.set(W/2,H,87);
  pipe([[0,0,0],[0,-17,0]],.5,'#443f39',lamp);
  for(const [y,r] of [[-21,6],[-51,13]]){
    const ring=mesh(new THREE.TorusGeometry(r,.65,8,48),gold,lamp);ring.rotation.x=Math.PI/2;ring.position.y=y;
  }
  for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    pipe([[0,-16,0],[6*c,-21,6*s],[13*c,-28,13*s],[13*c,-50,13*s]],.55,gold,lamp)}
  box(-1,-50,-1,2,28,2,gold,lamp);
  const tech=group();
  // Preserve the measured heights; their sum exceeds the niche height by 1 cm.
  const panels=[[0,118.6,38.9,'#b19b73'],[118.6,77.3,30.8,'#565c59'],[H-65.6,65.6,38.3,'#cccac0']];
  // Only differences between the three door-to-front measurements locate these
  // faces relative to each other. Their offset from the wall is illustrative.
  for(const [y,h,fromDoor,c] of panels){
    const faceZ=5+(38.9-fromDoor);
    box(0,y,faceZ-.6,43,h,.6,c,tech);
    for(const x of [2,40])for(const yy of [y+2,y+h-3])box(x,yy,faceZ,.65,.65,.35,'#535451',tech)}
  box(45,136.1,0,24.8,60.4,24.1,'#9bafb1',tech);
  box(47,148,24.1,20.8,16,.6,'#dedfd8',tech);
  for(let i=0;i<6;i++)box(48+i*3,151,24.7,1.7,4,.5,'#424c50',tech);
  for(const x of [80,87])pipe([[x-8,1,14],[x-3,18,17],[x,58,18.1],[x,103,16],[x+5,119,12]],1.3,'#9a805c',tech);
  for(let i=0;i<3;i++)pipe([[41+i,247,5],[52+i,215,7],[78+i*2,176,10],[107+i,116,7],[112+i,48,8],[120-i,3,15]],.75,i===1?'#8f9189':'#454745',tech);
  const site=tekenInkomDetails({THREE,mesh,box,pipe,group,tech,lamp,scene});
  const closet=group(), tops=group(closet), hinges=[];
  // Front faces share z=47; rear edges differ (32 cm versus 0 cm).
  for(const [x,w,d,l,r] of [[0,125,15,5,1.8],[125,81,47,1.8,5]]){
    const z=47-d;
    box(x,0,z,l,260,d,mdf,closet);box(x+w-r,0,z,r,260,d,mdf,closet);
    box(x+l,0,z,w-l-r,8,d,mdf,closet);box(x+l,257,z,w-l-r,3,d,mdf,tops);
  }
  box(63.3,8,32,1.8,249,15,mdf,closet);box(126.8,8,0,74.2,249,1,inside,closet);
  for(const y of [122,159,191,223])box(126.8,y,1,74.2,1.8,44,inside,closet);
  pipe([[127,118,24],[200,118,24]],1,'#4e4b46',closet);
  for(const x of [143,164,185])pipe([[x,118,24],[x,114,24],[x,110,24],[x-1,104,34],[x,104,14],[x,110,24]],.55,'#8e7456',closet);
  for(const [x,w,dir] of [[5,58.8,1],[123.2,58.8,-1],[126.8,36.8,1],[201,36.8,-1]]){
    const g=group(closet);g.position.set(x,8.2,47);hinges.push({g,dir});const offset=dir>0?0:-w;
    box(offset,0,0,w,248.6,1.8,'#dcd5c7',g);
    for(let i=1;i<=3;i++)box(offset+w*i/4,0,1.8,.22,248.6,.06,'#b6ad9e',g);
  }
  const dims=group(),tags=[];
  for(const [x,d,color] of [[93,15,'#2e6d65'],[178,47,'#9a602b']]){
    const y=264;pipe([[x,y,47-d],[x,y,47]],.65,color,dims);
    for(const z of [47-d,47])box(x-2,y-.4,z-.4,4,.8,.8,color,dims);
    const tag=document.createElement('span');tag.className='tag';tag.textContent=d+' cm';stage.querySelector('.labels').append(tag);
    tags.push([tag,new THREE.Vector3(x,y+3,47-d/2)]);
  }
  const presets={room:[102,119,57,.49,.28,510],entry:[86,135,27,1.0,.03,158],tech:[72,126,17,.03,.04,390],meter:[58,165,17,.12,.02,106],water:[78,62,13,.12,.08,186],site:[169,44,43,-.35,.17,132],top:[103,260,70,0,1.568,355]};
  let state='inside',view='room',az,el,r,drag=null,measure=false;
  const target=new THREE.Vector3();
  function render(){
    const aspect=stage.clientWidth/stage.clientHeight;
    const dist=r*(view==='entry'?1:Math.max(1,.96/aspect));
    cam.aspect=aspect;cam.updateProjectionMatrix();cam.position.set(target.x+dist*Math.cos(el)*Math.sin(az),target.y+dist*Math.sin(el),target.z+dist*Math.cos(el)*Math.cos(az));cam.lookAt(target);
    back.visible=cam.position.z>=0;left.visible=cam.position.x>=0;right.visible=cam.position.x<=W;opposite.visible=cam.position.z<=Z;
    lamp.visible=view==='room' && cam.position.y<H+75;
    closet.visible=state!=='existing';site.visible=!closet.visible;dims.visible=measure && closet.visible;
    for(const {g,dir} of hinges){g.visible=state==='open'||state==='closed';g.rotation.y=state==='open'?-dir*1.52:0}
    renderer.render(scene,cam);
    for(const [tag,pos] of tags){const p=pos.clone().project(cam);tag.hidden=!dims.visible||Math.abs(p.x)>.95||Math.abs(p.y)>.94||p.z>1;tag.style.left=(50+50*p.x)+'%';tag.style.top=(50-50*p.y)+'%'}
  }
  function update(){
    document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.camera===view)));
    document.querySelectorAll('[data-state]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.state===state)));
    document.querySelector('#depth').setAttribute('aria-pressed',String(measure));
    statusLine.textContent={existing:'Zonder kast: verdeelbord, Fluvius en aansluitingen tegen de technische wand.',inside:'Zonder deuren: links kijk je door de ondiepe omkasting naar de techniek. Rechts zie je de garderobe.',open:'Deurzwaai als kijkvoorbeeld; dit is geen controle van scharnieren of botsingen.',closed:'Gesloten MDF-fronten met verticale groeven als stijlvoorbeeld.'}[state];
    render();
  }
  function preset(name){view=name;const [x,y,z,a,e,d]=presets[name];target.set(x,y,z);az=a;el=e;r=d;update()}
  for(const b of document.querySelectorAll('[data-camera]'))b.onclick=()=>{
    if(['meter','water','site'].includes(b.dataset.camera)){state='existing';measure=false}
    preset(b.dataset.camera)
  };
  for(const b of document.querySelectorAll('[data-state]'))b.onclick=()=>{state=b.dataset.state;if(state==='existing')measure=false;update()};
  document.querySelector('#depth').onclick=()=>{measure=!measure;if(measure){state='inside';preset('top')}else update()};
  function zoom(k){r=THREE.MathUtils.clamp(r*k,65,760);render()}
  document.querySelector('#plus').onclick=()=>zoom(.85);document.querySelector('#minus').onclick=()=>zoom(1/.85);
  const c=renderer.domElement;c.setAttribute('aria-label','Draaibaar driedimensionaal model van jullie inkom met de kast');
  c.onpointerdown=e=>{drag=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(drag){az-=(e.clientX-drag[0])*.008;el=THREE.MathUtils.clamp(el+(e.clientY-drag[1])*.007,-.08,1.569);drag=[e.clientX,e.clientY];render()}};
  c.onlostpointercapture=()=>drag=null;c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.09))},{passive:false});
  new ResizeObserver(()=>{renderer.setSize(stage.clientWidth,stage.clientHeight,false);render()}).observe(stage);preset('room');
}
try{startRoom()}catch(error){stage.textContent='Het 3D-model kan hier niet starten. Open de fotovergelijking hieronder of gebruik een browser met WebGL.';throw error}
