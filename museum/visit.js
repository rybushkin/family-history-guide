/* Only the current room and its direct neighbours are visible. */
function visitor(museum,pictures,onEnter,openStory) {
  const canvas=$('gallery'),stage=$('stage'),keys=new Set(),exhibits=new Set();
  const view={x:0,z:0,pitch:.036,yaw:0},held=new Map();
  let renderer,here,doors=[],drag,goal,raf=0,previous=0;
  try{
    if(canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'}))
      renderer=buildGallery(canvas,item=>{exhibits.add(item);return ()=>exhibits.delete(item)},museum,pictures);
  }catch(error){console.warn(error)}
  if(!renderer){
    $('fallback').hidden=false;$('arrows').hidden=true;
  }
  const compact=()=>canvas.clientWidth<canvas.clientHeight*.82;
  function stop(){
    keys.clear();held.clear();drag=goal=null;
  }
  function enter(h,reset=true){
    here=h;
    if(reset){
      stop();
      Object.assign(view,{x:h.x,z:h.z+(compact()?1.7:0),yaw:0,pitch:.036});
    }
    $('gates').replaceChildren();
    doors=h.doors.map(d=>{
      const b=button('',()=>enter(d.to),'gate'+(d.to.line===1?' warm':''));
      const label=museum.label(d).join(' · ');
      b.setAttribute('aria-label',label);b.title=label;b.append(icon('next','up'));b.hidden=true;
      $('gates').append(b);
      return {d,b};
    });
    onEnter(h);
    redraw();
  }
  function resize(){
    if(!renderer||!canvas.clientWidth||!canvas.clientHeight)return;
    if(here&&Math.abs(view.x-here.x)<.001&&(view.z===here.z||view.z===here.z+1.7))
      view.z=here.z+(compact()?1.7:0);
    renderer.resize(canvas.clientWidth,canvas.clientHeight);
    redraw();
  }
  function redraw(){
    if(!raf&&renderer)raf=requestAnimationFrame(draw);
  }
  function canWalk(x,z) {
    const dx=x-here.x,d=here.z-z;
    if(Math.abs(dx)>5.27)return false;
    if(d>7.72||d< -2.42)return here.doors.some(door=>door.forward===(d>0)&&Math.abs(x-door.x)<1.02);
    if(dx>4.42&&d>2.65&&d<6.12)return false;
    return here!==museum.home||Math.hypot(dx,d-5.82)>1.52;
  }
  function move(x,z) {
    const startX=view.x,startZ=view.z;
    if(canWalk(view.x+x,view.z))view.x+=x;
    if(canWalk(view.x,view.z+z))view.z+=z;
    const d=here.z-view.z;
    if(d>museum.boundary||d< museum.boundary-museum.step){
      const door=here.doors.find(a=>a.forward===(d>0)&&Math.abs(view.x-a.x)<1.1);
      if(door){goal=null;enter(door.to,false)}
    }
    if(view.x===startX&&view.z===startZ)goal=null;
  }
  function draw(now){
    raf=0;
    if(!here||!canvas.clientWidth)return;
    const dt=Math.max(.008,Math.min(.045,(now-previous)/1000));
    previous=now;
    const down=(...codes)=>Number(codes.some(code=>keys.has(code)||[...held.values()].includes(code)));
    const turn=down('ArrowLeft')-down('ArrowRight'),speed=4*dt;
    view.yaw+=turn*dt*1.72;
    const dz=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),dx=down('KeyD')-down('KeyA');
    if(dz||dx){
      const a=view.yaw,c=Math.cos(a),s=Math.sin(a);
      move((dx*c-dz*s)*speed,(-dz*c-dx*s)*speed);
    }else if(goal){
      const x=goal.x-view.x,z=goal.z-view.z,k=speed/Math.hypot(x,z);
      if(k>=1)goal=null;
      else move(x*k,z*k);
    }
    renderer.render(view,here);
    const tools=[$('styles'),$('mini')].map(e=>e.getBoundingClientRect());
    const rect=canvas.getBoundingClientRect();
    for(const {d,b} of doors){
      const p=renderer.project({x:d.x,y:.37,z:here.z+(d.forward?-7.3:2.27)});
      b.hidden=!p||tools.some(r=>p[0]+rect.x>r.left-24&&p[0]+rect.x<r.right+24&&
        p[1]+rect.y>r.top-24&&p[1]+rect.y<r.bottom+24)||p[0]<23||p[0]>canvas.clientWidth-23||p[1]<100||p[1]>canvas.clientHeight-(canvas.clientWidth<516?158:105);
      if(!b.hidden){b.style.left=p[0]+'px';b.style.top=p[1]+'px'}
    }
    if(keys.size||held.size||goal)redraw();
  }
  function inspect(e){
    const rect=canvas.getBoundingClientRect();
    const ray=renderer.ray(e.clientX-rect.left,e.clientY-rect.top);
    const T=THREE;
    for(const item of exhibits){
      if(item.h!==here)continue;
      const normal=new T.Vector3().crossVectors(item.right,new T.Vector3(0,1,0));
      const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,item.origin);
      const hit=ray.intersectPlane(plane,new T.Vector3());
      if(!hit)continue;
      const v=hit.sub(item.origin);
      if(Math.abs(v.dot(item.right))<=item.width/2&&Math.abs(v.y)<=item.height/2){
        openStory(here);return;
      }
    }
    if(ray.direction.y<-.05){
      const point=ray.at(-ray.origin.y/ray.direction.y,new T.Vector3());
      goal={x:point.x,z:point.z};redraw();
    }
  }
  canvas.onpointerdown=e=>{
    if(!renderer||!e.isPrimary||e.button!==0)return;
    goal=null;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch,moved:false};
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(x,y)<5)return;
    drag.moved=true;
    view.yaw=drag.yaw+x*.005;
    view.pitch=Math.max(-.9,Math.min(.72,drag.pitch+y*.004));redraw();
  };
  canvas.onpointerup=e=>{
    if(!e.isPrimary)return;
    if(drag&&!drag.moved)inspect(e);
    drag=null;
  };
  canvas.onpointercancel=stop;
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey||!renderer||stage.inert)return;
    if(!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
    if(e.target.closest('#studio')&&e.code.startsWith('Arrow'))return;
    e.preventDefault();goal=null;keys.add(e.code);redraw();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',stop);
  for(const b of document.querySelectorAll('[data-dir]')){
    b.onpointerdown=e=>{
      goal=null;
      b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir);redraw();
    };
    b.onlostpointercapture=e=>held.delete(e.pointerId);
    b.onclick=e=>{
      if(e.detail||!renderer)return;
      const key=b.dataset.dir;
      if(key==='ArrowLeft'||key==='ArrowRight')view.yaw+=key==='ArrowLeft'?.3:-.3;
      else{const len=key==='ArrowUp'?.45:-.45;move(-Math.sin(view.yaw)*len,-Math.cos(view.yaw)*len)}
      redraw();
    };
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  return {enter,stop,resize,clear:()=>renderer?.clear(),redraw};
}
