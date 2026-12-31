function yarnDecor(kit){
  const {group,part,cut,block,ball,drum,cord,lathe,ring,arch,arc,finish,
    pi,sin,cos,signs,ivory,gold,swatch,set,h,rand}=kit;
  const red=0xc23c35,pine=0x24574c,ink=0x362b2d,oat=0xd5a376,blush=0xdd785d;
  function cable(g,r,z,width,shades,turns){
    // Wind three real strands around a continuous semicircular door frame.
    const length=4.28+pi*r;
    shades.forEach((c,j)=>{
      const points=Array.from({length:turns*9+1},(_,i)=>{
        const t=i/(turns*9),d=t*length;
        const a=Math.max(0,Math.min(pi,(d-2.14)/r)),phase=2*pi*(turns*t+j/shades.length);
        const radius=r+width*.67*cos(phase);
        const y=d<2.14?d:d>length-2.14?length-d:2.14+sin(a)*radius;
        return [cos(a)*radius,y,z+width*.67*sin(phase)];
      });
      cord(g,c,points,width*.795,3,turns*10,8);
    });
  }
  function star(g,x,y,z,r,c){
    const p=group(g,x,y,z);
    for(let i=0;i<5;i++){
      const blade=group(p);
      blade.rotation.z=i*pi*.4;
      ball(blade,c,0,r*.39,0,r*.36,1).scale.set(r*.308,r*.62,r*.29);
    }
    ball(p,c,0,0,.03*r,r*.46,1);
    ball(p,ivory,0,0,.448*r,r*.108,2,8);
    return p;
  }
  function embroidery(g,y,z,width,n,c){
    for(let j=0;j<n;j++){
      const x=width*((j+.5)/n-.5);
      const diamond=block(g,c,x,y,z,.135,.135,.03,2);
      diamond.rotation.z=pi/4;
      for(const k of signs)block(g,c,x+.13*k,y,z,.035,.035,.03,2);
    }
  }
  function portal(g,c){
    const pale=c===swatch[0]?0x7eaa8d:0xe9826c;
    arch(g,c,1.255,.57,0,.125);
    cable(g,1.338,.175,.064,[pale,c,pale],21);
    cable(g,1.55,.18,.103,[c,pale,c],18);
    cable(g,1.767,.177,.055,[ivory,0xf4cb92,ivory],22);
    for(const k of signs){
      drum(g,c,k*1.545,.24,.14,.36,.38,.48,1);
      ring(g,ivory,k*1.545,.479,.14,.316,.044,3);
      ring(g,gold,k*1.545,.122,.14,.36,.031,3);
    }
  }
  function miniFir(g,x,y,z,size,c){
    const p=group(g,x,y,z);p.scale.setScalar(size);
    drum(p,oat,0,.125,0,.04,.05,.25,2,8);
    for(let k=0;k<3;k++){
      const r=.29-k*.055,level=.22+k*.205;
      drum(p,c,0,level+.182,0,.012,r,.38,1,16);
      ring(p,ivory,0,level+.015,0,r-.014,.019,3,16);
    }
  }
  function meadow(g){
    cut(g,0x88afba,[[1.27,.56],...arc(1.27),[-1.27,.56]],.018);
    ball(g,0xffd06a,-.54,2.51,.06,.33,1).scale.z=.09;
    for(const k of signs){
      ball(g,0x8caa86,k*.63,.88,.093,.65,1).scale.set(.675,.87,.084);
      miniFir(g,k*.83,.976,.14,.90,pine);
      miniFir(g,k*.41,.93,.196,1.32,0x588672);
    }
    miniFir(g,0,.55,.3,1.92,pine);
    block(g,ivory,0,.69,.08,2.62,.45,.36);
    arch(g,ivory,1.264,.19,.015,.15);
  }
  function niche(g,c){
    meadow(g);cable(g,1.457,.162,.083,[c,c,ivory],15);
  }
  function flank(g,k,c){
    const piece=group(g,k*5.25);
    for(const [y,t,tint] of [[.42,.84,c],[.8,.13,ivory],[.19,.052,gold]])
      block(piece,tint,0,y,.07,1.1,t,.09);
    embroidery(piece,.46,.134,1.08,3,ivory);
    for(const y of [2.03,2.31,2.59]){
      const stitch=block(piece,red,0,y,.025,.13,.13,.04,2);
      stitch.rotation.z=pi/4;
    }
  }
  function end(g,forward){
    block(g,pine,0,.385,.066,2.29,.77,.1);
    block(g,ivory,0,.808,.079,2.29,.129,.15);
    embroidery(g,.436,.132,2.24,6,ivory);
    if(forward===(h.level>0))star(g,0,3.789,.15,.233,gold);
    for(const [y,c] of [[4.72,red],[4.613,gold]]){
      block(g,c,0,y,.066,11.6,.083,.15,2);
    }
  }
  function side(g,k){
    block(g,pine,0,.393,.05,11.4,.789,.1);
    block(g,ivory,0,.802,.089,11.4,.136,.132);
    embroidery(g,.43,.127,11.36,30,ivory);
    block(g,red,0,4.72,.066,11.4,.083,.15,2);
    block(g,gold,0,4.613,.066,11.4,.083,.15,2);
    if(k>0){
      const p=group(g,-1.77,.093,0);
      p.scale.set(1.43,1.205,1.11);
      niche(p,pine);
      for(const k of signs)drum(p,oat,k*.97,.235,.619,.049,.067,.47);
      block(p,oat,0,.433,.704,2.25,.126,.543);
      for(const j of [-1,0,1])ball(p,j?red:ivory,j*.7,.54,.67,.324,1).scale.set(.393,.121,.386);
    }
  }
  function yarnBall(g,x,y,z,r,c){
    const b=group(g,x,y,z);b.rotation.z=rand()*pi;
    ball(b,c,0,0,0,r,2,16);
    for(let j=0;j<3;j++){
      const w=group(b);w.rotation.z=j*1.03;w.rotation.x=j*.77;
      for(let i=-2;i<=2;i++){
        const a=i*.102;
        ring(w,c,0,a*r,0,r*(1+.024*j)*Math.sqrt(1-a*a),r*.057,3,22);
      }
    }
  }
  function bird(g,x,y,z,s,mirror){
    const p=group(g,x,y,z);p.scale.set(s*mirror,s,s);
    cord(g,oat,[[x,y,z],[x,(y+4.85)/2,z],[x,4.85,z]],.009,2,3,5);
    const ell=(c,u,v,w,a,b,d,kind=1)=>{
      const shape=ball(p,c,u,v,w,a,kind,18);shape.scale.set(a,b,d);return shape;
    };
    ell(ink,-.397,.017,0,.30,.103,.109).rotation.z=-.49;
    ell(red,0,0,0,.451,.329,.33);
    ell(0x293f47,.202,.24,0,.255,.222,.228);
    ell(0x344c50,-.14,.056,.223,.306,.176,.144).rotation.z=-.28;
    ell(0xf9edce,-.17,.094,.344,.17,.036,.027,2).rotation.z=-.28;
    ell(ink,.281,.245,.212,.049,.048,.045,2);
    ell(ivory,.292,.262,.248,.014,.014,.014,4);
    drum(p,gold,.476,.199,.027,.014,.075,.174,2,8).rotation.z=-pi/2;
    for(const k of signs)ball(p,oat,k*.087,-.319,0,.051,2,8);
  }
  function fir(){
    const g=group(set,0,0,-5.82);
    drum(g,0x824b36,0,.411,0,.116,.159,.77,2);
    drum(g,oat,0,.154,0,.93,.836,.26,1,46);
    ring(g,ivory,0,.265,0,.924,.052,3);
    const tiers=[[.61,1.12,0x1d5447],[1.08,.987,0x287154],[1.55,.842,0x2a6555],
      [2.01,.694,0x38795c],[2.444,.52,0x427960],[2.835,.328,0x508f70]];
    for(const [j,[y,r,c]] of tiers.entries()){
      const layer=group(g,0,y,0);
      const cap=j===tiers.length-1,high=cap?.69:.88;
      const shape=lathe(layer,c,[[0,0],[r*.89,0],[r,.03],[r+.027,.084],[r*.98,.155],[r*.92,.215],
        [r*.82,.322],[r*.68,.456],[r*.52,.599],[cap?.061:r*.32,high],[0,high+.037]],1,48);
      finish(shape,1,Math.round(r*10),1.24);
      ring(layer,ivory,0,.061,0,r,.034,3);
      const n=2*Math.ceil(8*r);
      for(let i=0;i<n;i++){
        const a=(i+j*.39)*2*pi/n,rr=r+.021;
        const fix=group(layer,rr*sin(a),.12,rr*cos(a),a);
        const choice=(i+j)%3;
        ball(fix,[red,gold,ivory][choice],0,-.071,.024,.081,1,12);
        if(i%2===0)star(fix,0,.19,-.151,.081,ivory);
      }
    }
    star(g,0,3.595,0,.337,gold);
    for(const [x,z,r,c] of [[-.726,.704,.296,red],[-.293,.996,.188,ivory],[.698,.76,.287,gold],[.325,1.04,.204,pine],[.845,-.716,.262,red]]){
      yarnBall(g,x,r,z,r,c);
    }
    for(const k of signs){
      const needle=group(g,.71,.21,.804);needle.rotation.z=k*.27-.198;
      drum(needle,0xb87944,0,.317,0,.018,.009,.65,2,9);
      ball(needle,ivory,0,.65,0,.046,2);
    }
    for(const d of h.doors){
      const k=d.to.line,c=swatch[k===1?1:0];
      cord(g,c,[[.678*k,.12,.87],[1.33*k,.038,.707],[1.52*k,.038,.28],
        [1.476*k,.038,-.32],[2.05*k,.038,-.91],[2.7*k,.038,-1.23],[2.9*k,.038,-2.61]],.036,3,49,7);
    }
  }
  function decorate(home){
    if(home)fir();
    const points=Array.from({length:61},(_,i)=>{
      const t=i/60;
      return [(t-.5)*11.48,4.745-.552*Math.abs(sin(t*pi*3)), -5.76+.07*sin(8*t)];
    });
    cord(set,0x835336,points,.013,2,72,5);
    for(let i=1;i<60;i+=2){
      const [x,y,z]=points[i];
      ball(set,[red,gold,ivory,pine][(i-1)/2%4],x,y-.05,z,.089,1,10);
    }
    bird(set,-2.85,4.07,-5.55,.812,1);
    bird(set,2.81,4.09,-5.56,.797,-1);
    for(const [x,y,r] of [[-4.54,2.927,.222],[4.507,2.805,.221],[-1.427,3.919,.142],[1.474,3.928,.152]]){
      cord(set,oat,[[x,y,-5.91],[x,y+.52,-5.91],[x,4.85,-5.91]],.008,2,5,4);
      star(set,x,y,-5.91,r,gold);
    }
  }
  return {portal,niche,flank,end,side,decorate};
}
