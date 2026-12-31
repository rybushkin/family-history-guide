// Both interiors use the same wall openings, collision limits and exhibits.
function interior(h,shell,set,kit,museum){
  const {T,group,part,cut,paint,texture,print,art}=kit;
  const {W,step,front,rear,lane,home}=museum;
  const {PI:pi,sin,cos}=Math,signs=[-1,1],wool=museum.style==='yarn';
  const swatch=wool?[0x28655d,0xaf3931]:[0x1e4840,0x78322b];
  const ivory=wool?0xffefcf:0xffe6be,gold=wool?0xf9aa37:0xdfa856;
  const wall=wool?0xeed6b6:0xe6cfb0;
  let seed=312789;
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  function finish(mesh,kind=0,repeatX=1,repeatY=1){
    Object.assign(mesh.userData,{kind,repeatX,repeatY});return mesh;
  }
  function block(g,c,x,y,z,w,t,d,m=0){return finish(kit.box(g,c,x,y,z,w,t,d),m)}
  const spheres=new Map();
  function ball(g,c,x,y,z,r,m=0,n=12){
    if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(1,n,Math.max(5,n*.625|0)));
    const o=part(g,c,spheres.get(n),x,y,z);
    o.scale.setScalar(r);
    return finish(o,m,Math.max(1,Math.round(r*15)),Math.max(1,r*9));
  }
  function drum(g,c,x,y,z,r1,r2,height,m=0,n=24){
    return finish(part(g,c,new T.CylinderGeometry(r1,r2,height,n),x,y,z),m,Math.max(1,Math.round(r2*12)),height*1.6);
  }
  function lathe(g,c,outline,m,n=40){
    const shape=new T.LatheGeometry(outline.map(([x,y])=>new T.Vector2(x,y)),n);
    return finish(part(g,c,shape),m);
  }
  function cord(g,c,path,width,m=0,n=32,sides=7,closed=false){
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),closed);
    const tube=new T.TubeGeometry(curve,n,width,sides,closed);
    return finish(part(g,c,tube),m,Math.round(curve.getLength()/Math.max(width*1.6,.044)),3);
  }
  const arc=(r,at=2.14)=>Array.from({length:41},(_,i)=>[cos(pi*i/40)*r,at+sin(pi*i/40)*r]);
  function arch(g,c,r,thick,z,depth,m=0,at=2.14,foot=0){
    const outer=r+thick;
    return finish(cut(g,c,[[outer,foot],...arc(outer,at),[-outer,foot],[-r,foot],...arc(r,at).reverse(),[r,foot]],z,depth),m);
  }
  function ring(g,c,x,y,z,r,width,m=0,n=40){
    const mesh=part(g,c,new T.TorusGeometry(r,width,8,n),x,y,z);
    mesh.rotation.x=pi/2;
    return finish(mesh,m,Math.round(r*25),3);
  }
  function frame(g,x,y,w,t,picture){
    const p=group(g,x,y,.048);
    for(const [color,padding,z,m] of [[wool?0xb44435:0x502918,.32,.05,1],[gold,.255,.096,2],[wool?0xf7e2bb:0x734423,.18,.13,1],[ivory,.136,.146,0]]){
      block(p,color,0,0,z,w+padding,t+padding,.062,m);
    }
    print(p,picture,0,0,.183,w,t,{person:h.id});
    for(const k of signs)for(const axis of [0,1]){
      const mid=group(p,0,0,.16,0);mid.rotation.z=axis*pi/2;
      const len=(axis?t:w)+.19,dy=k*((axis?w:t)/2+.093);
      if(wool){
        block(mid,0xaf4539,0,dy,.03,len,.058,.022,2);
        for(let i=0;i<20;i++)block(mid,ivory,((i+.5)/20-.5)*len,dy,.045,len*.027,.012,.014,2);
      }else block(mid,gold,0,dy,0,len,.038,.061,2);
    }
  }
  function placard(unit,door,colour){
    const p=group(unit,0,4.145,.306),[role,name]=museum.label(door);
    const w=2.94,height=.596;
    block(p,wool?ivory:0x542a16,0,0,-.116,w+.145,height+.127,.106,wool?0:1);
    block(p,wool?colour:gold,0,0,-.051,w+.075,height+.062,.057,2);
    const sheet=texture(paint(1152,234,(c,w,t)=>{
      c.fillStyle='#'+colour.toString(16).padStart(6,'0');c.fillRect(0,0,w,t);
      c.fillStyle='#ffe2a2';c.textAlign='center';c.font='bold 34px Arial';c.letterSpacing='6px';
      c.fillText(role.toUpperCase(),w/2,65,w-110);
      c.letterSpacing='0px';c.font='105px Georgia';c.fillStyle='#fff9e9';c.fillText(name,w/2,178,w-105);
      c.lineWidth=wool?5:3;c.strokeStyle='#ffdfa1';
      if(wool)c.setLineDash([14,12]);
      c.strokeRect(12,12,w-24,t-24);
    }));
    print(p,sheet,0,0,-.019,w,height);
    for(const k of signs)ball(p,gold,k*1.505,0,-.01,.039,2,8);
  }
  const studio={...kit,h,museum,set,shell,block,ball,drum,lathe,cord,arc,arch,ring,finish,
    pi,sin,cos,signs,rand,ivory,gold,wall,swatch};
  const scene=wool?yarnDecor(studio):galleryDecor(studio);
  function passage(door,colour){
    const length=(step-front-rear)/2;
    const tube=group(shell,door.x-h.x,0,door.forward?-front-length/2:rear+length/2);
    for(const k of signs){
      block(tube,wool?0xe5cda9:0xe1c6a2,k*1.42,1.88,0,.08,3.8,length);
      block(tube,colour,k*1.35,.45,0,.064,.90,length);
      block(tube,wool?ivory:gold,k*1.31,.895,0,.057,.058,length,2);
      block(tube,wool?colour:0x542d22,k*1.306,.11,0,.038,.22,length,1);
    }
    block(tube,ivory,0,3.73,0,2.88,.16,length);
    for(const i of [-1,0,1]){
      arch(tube,wool&&i===0?ivory:colour,1.263,.187,i*.99-.052,.104);
      arch(tube,gold,1.254,.035,i*.99-.073,.146,2);
    }
  }
  for(const forward of [true,false]){
    const z=forward?-front:rear,rot=forward?0:pi;
    const face=group(shell,0,0,z,rot),trim=group(set,0,0,z,rot);
    for(const k of signs){
      const door=h.doors.find(d=>d.forward===forward&&Math.sign(d.x-h.x)===(forward?k:-k));
      const colour=swatch[(door?(forward?door.to.line:h.line):k)===1?1:0];
      const unit=group(trim,k*lane);
      if(door){
        cut(group(face,k*lane),wall,[[-lane,0],[-1.28,0],...arc(1.28).reverse(),[1.28,0],[lane,0],[lane,4.85],[-lane,4.85]],-.09,.09);
        scene.portal(unit,colour);
        placard(unit,door,colour);
        passage(door,colour);
      }else{
        block(face,wall,k*lane,2.425,-.06,5.8,4.85,.12);
        scene.niche(unit,colour);
      }
      scene.flank(trim,k,colour);
    }
    if(forward!==(h===home))frame(trim,0,wool?2.19:2.45,1.685,2.22,art.tablet(h));
    scene.end(trim,forward);
  }
  block(shell,0xe9c89d,0,-.06,-2.7,W*2,.12,step,5);
  block(shell,ivory,0,4.92,-2.7,W*2,.14,front+rear);
  for(const k of signs){
    const side=group(shell,k*W,0,-2.7,-k*pi/2);
    block(side,wall,0,2.425,-.06,front+rear,4.85,.12);
    scene.side(group(set,k*W,0,-2.7,-k*pi/2),k);
  }
  const left=group(set,-W,0,-6.064,pi/2);
  frame(left,0,wool?2.36:2.526,2.39,2.39,art.portrait(h));
  frame(left,-5.04,2.31,4.21,1.91,art.chapter(h));
  scene.decorate(h===home);
}
