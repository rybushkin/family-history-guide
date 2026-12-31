window.paperRoom=(h,shell,set,{T,part,group,box,cut,fold,print,texture,paint,art},craft,museum)=>{
  const {W,front,rear,lane,step,home}=museum,{star,thread,crane,spruce,drum,leaves}=craft;
  const pi=Math.PI, cream=0xfff1d8,white=0xfff9e9,ochre=0xe7a352,kraft=0xc18a60;
  const wall=[0xf7e4c9,0xf6dfc5,0xf4dbc1,0xefd4b1,0xeccba9,0xe6bf9a,0xe3b48e,0xd7a781,0xd3a47e][Math.min(h.level,8)];
  const green=[0x305f56,0x699682,0xa3c3a9,0xcde1c6],red=[0x9f4432,0xd77450,0xeaa477,0xf8caa1];
  const branch=door=>(door?.to.line||h.line)===1?red:green;
  const signs=[-1,1];
  const arc=(r,at)=>Array.from({length:45},(_,i)=>{
    const a=pi*i/44;return [Math.cos(a)*r,at+Math.sin(a)*r];
  });
  function arch(g,color,inner,outer,z,y=2.14,bottom=0){
    cut(g,color,[[outer,bottom],...arc(outer,y),[-outer,bottom],[-inner,bottom],
      ...arc(inner,y).reverse(),[inner,bottom]],z,.037);
  }
  function ribbon(g,door){
    const pal=branch(door),p=group(g,0,4.14,.46);
    for(const k of signs){
      cut(p,pal[0],[[1.27,.18],[1.84,.18],[1.67,-.1],[1.84,-.38],[1.27,-.38]].map(([x,y])=>[x*k,y]),-.16);
      fold(p,0x754626,[[[1.27*k,-.38,-.16],[1.27*k,-.25,0],[1.39*k,-.28,0]]]);
    }
    const [context,name]=museum.label(door);
    const map=texture(paint(1024,215,(c,w,t)=>{
      c.fillStyle='#'+pal[0].toString(16);c.fillRect(0,0,w,t);
      c.fillStyle='#ffecc7';c.textAlign='center';c.font='bold 34px Arial';c.letterSpacing='5px';
      c.fillText(context.toUpperCase(),w/2,58,900);
      c.font='103px Georgia';c.fillStyle='#fffbec';c.letterSpacing='0px';c.fillText(name,w/2,170,w-60);
      c.fillStyle='#ffdc9a';for(const y of [6,207])c.fillRect(0,y,w,3);
    }));
    box(p,pal[0],0,0,-.013,2.8,.59,.026);
    print(p,map,0,0,.002,2.8,.588);
  }
  function opening(unit,door){
    const pal=branch(door);
    // Air gaps between the sheets are visible from either side of the door.
    for(const [i,r] of [1.25,1.35,1.476,1.612,1.736].entries()){
      const z=.03+.077*i;
      arch(unit,[pal[0],pal[1],pal[2],pal[3],white][i],r,r+.154,z);
      if(i===4)arch(unit,ochre,r+.088,r+.102,z+.039);
    }
    ribbon(unit,door);
    const length=(step-front-rear)*.5,s=door.forward?1:-1;
    const tube=group(shell,door.x-h.x,0,(door.forward?-front:rear)-s*length/2);
    for(const k of signs){
      box(tube,pal[3],k*1.424,1.86,0,.06,3.8,length);
      box(tube,pal[1],k*1.38,.26,0,.057,.52,length);
      box(tube,cream,k*1.35,.515,0,.015,.045,length);
    }
    box(tube,cream,0,3.63,0,2.86,.1,length);
    for(let i=0;i<4;i++)arch(tube,i%2?pal[2]:cream,1.265,1.443,-length*.48+length*i*.25);
    for(const k of signs){
      star(tube,k*1.295,1.88,0,.12,ochre,6).rotation.y=pi/2;
    }
  }
  function hill(g,z,y,c,w=5.8,bottom=0){
    const points=Array.from({length:40},(_,i)=>{
      const x=w*(2*i/39-1);return [x,y+.11*Math.cos(1.47*x+z*24)+.05*Math.sin(3*x)];
    });
    cut(g,c,[[-w,bottom],...points,[w,bottom]],z,.023);
  }
  function mural(g,side,door){
    const p=group(g,side*2.9,0,0),pal=branch(door);
    // The hills end at the opening. The centre remains free for the portrait card.
    for(const k of signs){
      const piece=group(p,k*2.24,0,.08);
      if(k===side)for(const [z,y,c] of [[.02,.76,pal[2]],[.109,.51,pal[3]],[.19,.25,white]])hill(piece,z,y,c,.66);
      if(k===side){
        spruce(piece,.254*k,.29,.145,1.86,pal[1]);
        spruce(piece,-.214*k,.23,.198,1.13,pal[0]);
        spruce(piece,.49*k,.13,.245,.905,cream);
      }
    }
  }
  function framed(parent,x,y,z,w,t,image,item){
    const p=group(parent,x,y,z);
    box(p,0xb47c53,0,0,.038,w+.203,t+.203,.04);
    box(p,cream,0,.018,.083,w+.172,t+.172,.034);
    box(p,white,0,0,.125,w+.11,t+.11,.026);
    print(p,image,0,0,.144,w,t,item);
    for(const k of signs)for(const m of signs){
      const x=k*(w/2+.052),y=m*(t/2+.052);
      cut(p,ochre,[[x,y],[x-k*.21,y],[x,y-m*.21]],.151,.011);
    }
  }
  function plaque(end){
    framed(end,0,2.011,.052,1.725,2.27,art.tablet(h),{title:h.name,person:h.id});
    for(const k of signs)star(end,k*.52,3.6,.23,.091,ochre,4);
    star(end,0,3.685,.23,.228,ochre,8);
  }
  function endWall(forward){
    const z=forward?-front:rear,a=forward?0:pi;
    const paper=group(shell,0,0,z,a),trim=group(set,0,0,z,a);
    for(const sign of signs){
      const door=h.doors.find(d=>d.forward===forward&&Math.sign(d.x-h.x)===(forward?sign:-sign));
      const x=sign*lane;
      if(door){
        const back=group(paper,x);
        cut(back,wall,[[-lane,0],[-1.28,0],...arc(1.28,2.14).reverse(),[1.28,0],[lane,0],[lane,4.85],[-lane,4.85]],-.08,.08);
        opening(group(trim,x),door);
      }else{
        box(paper,wall,x,2.425,-.04,5.8,4.85,.08);
        const pal=branch(door),b=group(trim,x,0,.047);
        for(let i=0;i<3;i++){
          const r=1.48-i*.15;
          cut(b,[pal[3],cream,white][i],[[r,.04],...arc(r,2.29),[-r,.04]],.056*i);
        }
        hill(b,.20,.89,pal[2],1.28);
        for(const [u,t] of [[-.61,1.45],[.18,2.1],[.81,1.26]])spruce(b,u,.38,.26,t,u<0?pal[1]:pal[0]);
        hill(b,.33,.61,cream,1.28);
        star(b,-.49,2.75,.28,.218,ochre);
      }
      mural(trim,sign,door);
    }
    hill(trim,.096,.68,0xacc2a3,1.29);
    hill(trim,.124,.43,0xe5e2be,1.29);
    hill(trim,.166,.22,white,1.29);
    if(forward!==(h===home))plaque(trim);
    else for(const [x,y,r] of [[-.93,3.49,.147],[.91,2.81,.162],[-.79,1.99,.094],[.59,3.91,.068]]){
      star(trim,x,y,.095,r,ochre,4);
    }
  }
  function vista(){
    // A cut-paper landscape inside a recessed arch.
    const g=group(set,W-.02,0,-4.47,-pi/2);
    const sky=group(g,0,.59,0);
    cut(sky,0x9fbfb9,[[1.82,0],...arc(1.82,1.97),[-1.82,0]],0);
    const sun=drum(sky,0xffd484,.48,2.58,.046,.468,.468,.03,44);
    sun.rotation.x=pi/2;
    for(const [z,y,c] of [[.084,1.75,0xe7e6cb],[.134,1.33,0x80a59b],[.184,1.02,0x537a70]])hill(sky,z,y,c,1.82);
    for(let i=-3;i<=3;i++)spruce(sky,i*.499,.23,.226,1.3+.64*Math.cos(i*2.6),i%2?0x325952:0x5b826e);
    hill(sky,.269,.56,white,1.82);
    for(const k of [0,1,2])arch(g,[kraft,cream,white][k],1.76+.08*k,1.88+.08*k,.3+k*.054,2.56,.54);
    box(g,white,0,.547,.268,4.21,.1,.547);
    for(const k of signs)box(g,kraft,k*1.15,.236,.74,.075,.472,.466);
    box(g,0xf3c48d,0,.49,.74,2.62,.11,.548);
    for(const i of [-1,0,1])box(g,0xb65939,i*.811,.576,.74,.783,.069,.535);
    leaves(g,2.44,0,.562,1.45,1);leaves(g,-2.36,0,.59,1.12,-1);
  }
  const floor=0xe4c6a2;
  box(shell,floor,0,-.06,-2.7,W*2,.12,step);
  box(shell,cream,0,4.92,-2.7,W*2,.14,front+rear);
  for(const k of signs){
    const side=group(shell,k*W,0,-2.7,-k*pi/2);
    box(side,wall,0,2.425,-.06,front+rear,4.85,.12);
    for(let i=0;i<3;i++)box(side,[kraft,0xf3ce9f,white][i],0,.24-i*.07,.04+.046*i,11.4,.48-i*.14,.05);
    for(let i=0;i<20;i++){
      const flap=box(shell,i%2?cream:0xf7dfbf,k*(4.025+i*.09),4.772-i*.013,-2.7,.133,.026,11.4);
      flap.rotation.z=(i%2?.78:-.78);
    }
    for(const z of [-8.28,2.86])box(shell,cream,k*5.7,2.42,z,.195,4.84,.207);
  }
  endWall(true);endWall(false);
  vista();
  const left=group(set,-W,0,-6.064,pi/2);
  framed(left,0,2.1,0,2.55,2.55,art.portrait(h),{person:h.id});
  print(left,art.chapter(h),-5.04,2.15,.012,4.21,1.91,{person:h.id});
  if(h===home){
    craft.fir(set);
    crane(set,-3.22,3.57,-4.97,.69,pi+.31);
    crane(set,3.46,3.62,-5.27,.78,-.18);
    crane(set,.88,4.14,-6.69,.404,.22);
  }else crane(set,(h.line===1?1:-1)*2.59,3.67,-5.1,.644,h.line===1?-.24:pi+.28);
  for(const [x,y,z,r] of [[-4.1,2.9,-5.7,.215],[-1.98,4.17,-5.4,.164],[-.97,3.67,-5.95,.099],[1.67,3.98,-5.2,.131],[4.42,3.1,-5.84,.232],[-.68,4.23,-6.6,.088]]){
    thread(set,x,y,z);star(set,x,y,z,r,x>0?ochre:0xf6bd63,4);
  }
};
