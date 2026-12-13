'use strict';
function tekenInkomDetails({THREE,mesh,box,pipe,group,tech,lamp,scene}) {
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
  // Water assembly: metal couplings, open handwheels, in-line meter and blue lever.
  pipe([[82,107,14],[84.3,116,12],[88,118,11],[90,116,12],[90.8,110,14]],1.3,steel,tech);
  for(const [x,y] of [[80,104],[80,96],[80,84],[80,76],[80,59],[80,50],[80,30],[87,105],[87,74],[87,33],[87,15]]){
    cyl(tech,x,y,17,1.95,2.8,x===80?brass:steel,false,6);
  }
  for(const y of [83,95,101]){
    cyl(tech,80,y,17.1,1.1,4,brass,true);ring(tech,80,y,18.75,2.45,.46,blue);
    for(let j=0;j<3;j++){const a=j*Math.PI*2/3;
      pipe([[80,y,18.75],[80+2.35*Math.cos(a),y+2.35*Math.sin(a),18.75]],.28,blue,tech)}
  }
  oval(tech,80,40,16.9,5.2,7.2,4.8,blue);
  cyl(tech,80,40.5,19,1.95,.8,'#d1dada',true);
  box(77.8,51,16,4.4,5,3,'#e1e2d7',tech);
  box(76,49,17,7.4,1.1,1.2,blue,tech);
  pipe([[87,19,10],[91,14,9],[91,3,15]],1.35,'#527d95',tech);
  pipe([[80,86,17],[72,83,17],[63,81,12],[72,82,9],[82,86,12],[87,99,15]],.62,'#d3d4c8',tech);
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
  // Temporary site equipment belongs only to the current-state view.
  const site=group(scene);site.position.set(153,0,24);
  for(const x of [0,36])for(const z of [0,20])box(x,0,z,1.3,20,1.3,steel,site);
  box(-1,18,-1,40,67,24,'#c4c6bf',site);box(1,20,23,36,62,1,'#dedfd7',site);
  box(3,23,24,32,12,.45,'#354845',site);box(3,76,24,13,3,.2,'#d5bd71',site);
  const windowFrame=box(25,51,24,10,18,1,'#5d645e',site);
  box(windowFrame.position.x-4,52,25,8,15,.6,'#a4aaa0',site);
  for(const [x,y,r,col] of [[2,47,3.5,'#a25148'],[3,56,2.8,'#ad534a'],[3,64,2,'#4c7395'],[3,69,2,'#4c7395']]){
    cyl(site,x,y,25,r,3.7,col,true);ring(site,x,y,27,r,.4,'#898579');
  }
  pipe([[2,47,27],[-3,43,28],[-9,31,23],[-16,4,20],[-35,1,16]],.9,black,site);
  box(1,85,2,34,.5,20,'#edeadd',site);
  return site;
}
