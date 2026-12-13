'use strict';
function tekenInkomDetails({THREE,mesh,box,pipe,group,tech,lamp}) {
  const brass='#9f8252', steel='#afb3aa', black='#353b39', blue='#6896aa';
  function ring(parent,x,y,z,r,wire,col,flat=false){
    const m=mesh(new THREE.TorusGeometry(r,wire,8,32),col,parent);m.position.set(x,y,z);
    if(flat)m.rotation.x=Math.PI/2;return m;
  }
  function cyl(parent,x,y,z,r,h,col,front=false,sides=20){
    const m=mesh(new THREE.CylinderGeometry(r,r,h,sides),col,parent);m.position.set(x,y,z);
    if(front)m.rotation.x=Math.PI/2;return m;
  }
  function oval(parent,x,y,z,w,h,d,col){
    const m=mesh(new THREE.SphereGeometry(1,16,12),col,parent);m.scale.set(w/2,h/2,d/2);m.position.set(x,y,z);return m;
  }
  // Sample the material appearance, not the measurement arrows on the reference.
  function boardFinish(kind){
    const cv=document.createElement('canvas');cv.width=cv.height=256;
    const ctx=cv.getContext('2d');let seed=23;
    const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    ctx.fillStyle=kind==='wood'?'#bfaa85':'#505c5e';ctx.fillRect(0,0,256,256);
    for(let i=0;i<(kind==='wood'?1300:145);i++){
      const x=rnd()*256,y=rnd()*256;ctx.save();ctx.translate(x,y);ctx.rotate(rnd()*Math.PI);
      if(kind==='wood'){ctx.fillStyle=['#a38b67','#d4c29f','#bca581','#e0ceaa'][i%4];
        ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(3+rnd()*17,-1);ctx.lineTo(2,2+rnd()*3);ctx.fill();}
      else {ctx.strokeStyle='rgba(215,224,216,.27)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(8,3,12+rnd()*23,2+rnd()*8);ctx.stroke()}
      ctx.restore();
    }
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1,2);
    return new THREE.MeshStandardMaterial({map:tex,roughness:kind==='wood'?.94:.35});
  }
  tech.children.filter(m=>m.geometry?.parameters?.width===43).forEach(m=>{
    const h=m.geometry.parameters.height;
    if(h>100||h===77.3)m.material=boardFinish(h>100?'wood':'film');
  });
  // Visible fasteners, terminal rail and hanging identification card.
  for(const x of [46.4,68.3])for(let y=139;y<196;y+=4.5)cyl(tech,x,y,24.25,.33,.32,steel,true);
  box(47,154.2,24.5,20.8,.7,1.1,steel,tech);
  for(let i=0;i<6;i++){
    const x=48+3*i;box(x,156,24.7,2.1,3.8,.95,'#d7cdb5',tech);
    cyl(tech,x+1,158.7,25.8,.44,.28,brass,true);
  }
  box(50,146.8,24.75,11,4,.09,'#f3f0e2',tech);
  const card=group(tech);card.position.set(48,137,25);card.rotation.z=.15;
  box(0,0,0,9,10,.12,'#efeee4',card);
  for(let i=0;i<9;i++)box(1+i*.36,2,.13,.12,3,.04,black,card);
  box(44.5,135.2,4,27,.7,21,'#636763',tech);
  // Trace the silhouettes in the close-up (image coordinates). Depths without
  // a measurement are illustrative, not inferred pipework behind the wall.
  const X=u=>49+u*.222, Y=v=>(540-v)*.222, cyan='#128bb8', copper='#846044';
  const trace=(pts,r,c)=>pipe(pts.map(([u,v,z])=>[X(u),Y(v),z]),r,c,tech);
  const sleeve=(u,v,r,h,c,z=12)=>cyl(tech,X(u),Y(v),z,r,h,c,false,8);
  trace([[130,40,12],[128,93,13],[126,215,14],[128,325,14],[127,410,14],[123,510,9]],1.55,brass);
  trace([[90,15,8],[110,15,8],[119,25,10],[130,40,12]],1.2,brass);
  trace([[127,415,14],[125,463,12],[121,516,8]],1.6,black);
  for(const v of [85,104,121,147,177,200,217,247,268,292,356,374,421])sleeve(128,v,2,2.4,v<260?brass:steel,14);
  for(const [u,v,r,col] of [[130,130,1.9,blue],[131,160,2.75,steel],[125,207,2.6,blue]]){
    const x=X(u),y=Y(v);cyl(tech,x,y,16,1.2,4,col,true);ring(tech,x,y,18.7,r,.68,col);
    for(let j=0;j<3;j++){const a=j*Math.PI*2/3;pipe([[x,y,18.7],[x+r*Math.cos(a),y+r*Math.sin(a),18.7]],.39,col,tech)}
    cyl(tech,x,y,18.9,.65,.7,brass,true);
  }
  box(X(114),Y(228),16,6.6,1.5,1.25,cyan,tech);
  box(X(119),Y(266),16,1.3,2.4,1.1,cyan,tech);
  box(X(114),Y(353),12.8,6.4,13.4,5,'#e3e3da',tech);
  box(X(117),Y(316),17.85,4.4,.7,.1,'#a2aaa6',tech);
  box(X(108),Y(349),14,1.5,4.9,2.5,cyan,tech);
  oval(tech,X(124),Y(401),16,6.8,10.8,5.1,'#449fc2');
  oval(tech,X(128),Y(417),17.3,4.4,3.8,3.5,cyan);
  trace([[180,60,8],[182,132,9],[175,234,10],[169,323,10],[164,388,11],[165,446,12]],1.55,copper);
  trace([[164,443,12],[164,468,12],[167,535,13]],1.65,cyan);
  trace([[167,408,11],[189,411,11],[195,424,12],[195,454,12]],1,steel);
  trace([[195,452,12],[191,479,14],[181,525,17]],1.5,cyan);
  for(const [u,v] of [[168,368],[163,401],[165,440],[195,451]])sleeve(u,v,1.8,2.5,steel);
  trace([[181,113,13],[182,140,17],[165,171,18],[125,184,18],[53,187,18],[45,192,18],[116,193,18],[163,183,17]],.8,'#c8cbc2');
  for(let i=0;i<3;i++){
    const loop=ring(tech,X(137+i*3),Y(42-i*3),12+i*.45,7.8,.34,'#e1e0cf');loop.scale.y=1.13;loop.rotation.z=.25*i;
    trace([[173+i*3,98,9],[185+i*2,167,10],[174+i*3,235,11],[163+i*2,294,12],[164+i*3,314,12],[178+i*3,298,11],[192+i*2,241,10]],.35,'#bfc1b6');
  }
  // Separate right-hand pair with bent metal heads, red handles and blue sleeves.
  for(const [u,bottom,col] of [[267,388,'#ba9b8b'],[293,530,'#c34847']]){
    trace([[u,338,9],[u,359,11],[u-3,383,12],[u-4,Math.min(bottom,452),12]],1.45,'#e0e0d7');
    sleeve(u,351,2.1,3.5,steel,11);sleeve(u-1,373,1.85,2.7,steel);
    box(X(u-7),Y(373),13,1.3,3.8,1.4,col,tech);
    if(bottom>400)trace([[u-4,452,12],[u-4,480,12],[u-5,523,12]],1.6,cyan);
  }
  trace([[260,356,11],[262,337,10],[273,332,9],[291,332,9],[302,336,9]],1.75,steel);
  trace([[179,38,5],[193,109,6],[228,183,7],[262,233,6],[298,304,6]],.72,'#536360');
  // Loose cable coils on the board and the service entries at floor level.
  pipe([[45,194,5],[49,201,4],[62,203,4],[70,194,4],[77,179,5],[76,159,6]],.95,black,tech);
  for(let i=0;i<3;i++)pipe([[42,253,4+i],[51+i,227,5],[73+i,180,7+i],[88+i,151,7+i],[97+i,131,8],[91+i,119,10]],.32,i===0?'#a5a9a6':'#d6d5ca',tech);
  for(const [x,y,r,col] of [[91,143,6.1,'#c7c7b9'],[108,93,9.3,'#575c58']]){
    for(let j=0;j<3;j++){const loop=ring(tech,x+j*.8,y+j*.6,9+j*.65,r+j*.65,.35,col);loop.scale.y=1.2;loop.rotation.z=.22}
    pipe([[x+r,y,10],[x+r+2,y-9,11],[x+2,y-19,9]],.4,col,tech);
  }
  for(const [x,y,col] of [[47,65,'#565d5d'],[53,65,'#51595a'],[89,47,'#777b72']]){
    box(x,y,3,5.5,6.5,4,col,tech);box(x+.6,y+.8,7,4.3,4.9,.45,'#676e68',tech);
    pipe([[x+2,y,4],[x+2,43,5],[x-1,15,7]],.58,black,tech);
  }
  box(48,43,3.5,7.8,1.2,3.3,brass,tech);
  for(const x of [49,51,53,55])pipe([[x,43,5],[x-.4,38,5],[x-1,31,6]],.32,'#898a4c',tech);
  for(const [x,z,r,col] of [[36,15,4,'#a2ad7b'],[47,11,2.1,'#d3d0b1'],[53,12,2.7,'#c9cdab'],[61,9,2.5,'#c3c6a9'],[94,18,3.5,'#736454'],[113,10,3.7,'#908776']]){
    cyl(tech,x,3,z,r,5,black);cyl(tech,x,5.6,z,r*.82,.4,'#55584a');ring(tech,x,6,z,r,.54,col,true);
  }
  pipe([[121,2,9],[99,8,17],[71,10,18],[54,8,21],[46,12,17],[54,15,15],[67,10,19],[91,8,22]],.7,'#d5d3c9',tech);
  // Two candle lamps inside the open lantern cage visible on the photo.
  for(const x of [-5,5]){
    pipe([[0,-46,0],[x,-45,0],[x,-40,0]],.55,brass,lamp);
    cyl(lamp,x,-38,0,1.05,4,'#534839');cyl(lamp,x,-40.3,0,1.8,.6,brass);
    oval(lamp,x,-33.5,0,2.1,4.9,2.1,'#efe6cb');
  }
  oval(lamp,0,-52.5,0,2,2.8,2,brass);
}
