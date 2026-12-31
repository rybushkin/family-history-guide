// Cutouts are extruded sheets. Mountain and valley creases have separate faces.
window.paperFolds=({T,part,group,box,cut,fold})=>{
  const pi=Math.PI,sin=Math.sin,cos=Math.cos;
  const ivory=0xfff3d9, ochre=0xe6a24a, gold=0xffcf6b, berry=0xc6462a;
  function drum(g,c,x,y,z,rt,rb,h,n=32){
    return part(g,c,new T.CylinderGeometry(rt,rb,h,n),x,y,z);
  }
  function star(g,x,y,z,r,color=gold,count=5){
    const p=group(g,x,y,z);
    const points=Array.from({length:count*2},(_,i)=>{
      const a=i*pi/count,d=r*(i%2?.43:1);
      return [sin(a)*d,cos(a)*d,0];
    });
    for(const k of [-1,1])for(let i=0;i<points.length;i++){
      fold(p,i%2?color:(color===gold?ochre:color),[[points[i],points[(i+1)%points.length],[0,0,r*.3*k]]]);
    }
    return p;
  }
  function thread(g,x,y,z){
    drum(g,0x966435,x,(4.85+y)/2,z,.004,.004,4.85-y,5);
  }
  // Paper crane, folded from a square. Each wing has a raised central ridge.
  function crane(g,x,y,z,size,angle){
    const b=group(g,x,y,z,angle);b.scale.setScalar(size);
    thread(g,x,y,z);
    const neck=[-.34,.06,0],head=[-.59,.56,0],tail=[.88,.45,0];
    for(const k of [-1,1]){
      const root=[0,.03,.13*k],tip=[.33,.75,1.04*k],ridge=[.04,.35,.47*k];
      const chest=[-.24,-.14,.026*k],back=[.27,-.11,.037*k];
      fold(b,0xf5c583,[[neck,chest,root],[root,chest,back],[root,tail,back]]);
      fold(b,ivory,[[neck,root,head],[root,ridge,tip],[root,tip,back],[neck,ridge,root],[neck,root,[.12,.19,0]]]);
      fold(b,0xffdfae,[[head,neck,[-.54,.34,.06*k]],[neck,tip,ridge],[root,tail,[.12,.19,0]]]);
      fold(b,0xb64c2e,[[head,[-.54,.44,.03*k],[-.83,.38,0]]]);
    }
    return b;
  }
  function orb(g,x,y,z,r,c){
    const p=group(g,x,y,z);
    drum(p,ochre,0,r,0,r*.16,r*.16,.037,5);
    // Honeycomb ornament made from small folded crescents.
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      const pt=(t,s)=>[r*cos(t)*sin(s),r*sin(t),r*cos(t)*cos(s)];
      for(let j=-2;j<2;j++){
        const s=j*pi/4,e=(j+1)*pi/4;
        const u=pt(s,a),v=pt(e,a),w=pt(e,a+pi/6),q=pt(s,a+pi/6);
        const mid=pt((s+e)/2,a+pi/12).map(n=>n*1.11);
        fold(p,c,[[u,v,mid],[v,w,mid],[w,q,mid],[q,u,mid]]);
      }
    }
  }
  function gift(g,x,z,size,c,ribbon,angle){
    const p=group(g,x,.32,z,angle);
    p.scale.setScalar(size);
    box(p,c,0,.4,0,1,.8,1);
    box(p,c,0,.805,0,1.04,.2,1.04);
    for(const a of [0,pi/2]){
      const band=group(p,0,0,0,a);
      box(band,ribbon,0,.911,0,.16,.012,1.05);
      for(const k of [-1,1])box(band,ribbon,0,.45,k*.525,.16,.91,.01);
    }
    for(const k of [-1,1]){
      const l=group(p,0,.917,0,k*.3);
      fold(l,ribbon,[[[0,0,0],[k*.39,.27,-.09],[k*.32,.05,.16]],
        [[0,0,0],[k*.39,.27,-.09],[k*.27,.33,.06]]]);
    }
  }
  function fir(g){
    const pine=group(g,0,0,-5.82);
    // Laminated card plinth with a shallow scalloped edge.
    for(const [y,r,h,c] of [[.041,1.08,.082,0xae7245],[.099,1.06,.036,ivory],[.19,1,.16,0xeccba0],[.275,1.04,.04,ochre],[.31,1.07,.037,ivory]]){
      drum(pine,c,0,y,0,r,r,h,40);
    }
    for(let i=0;i<80;i++){
      const a=i*pi/40,b=group(pine,sin(a),.19,cos(a),a);
      box(b,0xfce6be,0,0,0,.045,.15,.014);
    }
    drum(pine,0x955934,0,.62,0,.11,.15,.64,9);
    const tiers=[
      [.81,1.11,0x28594d,0x397862],[1.20,.977,0x306451,0x45836a],
      [1.61,.829,0x356955,0x4e8d70],[2.015,.695,0x3c725c,0x5c9876],
      [2.4,.542,0x437961,0x68a281],[2.73,.377,0x4e8266,0x7aae86]
    ];
    tiers.forEach(([y,r,dark,light],j)=>{
      const num=36-j*4,start=j*.312,top=j===5?3.47:y+.86;
      const point=(i,t)=>{
        const a=i*2*pi/num+start;
        const radius=r*((1-t)*(i%2?.737:1)+t*(j===5?.01:.29));
        return [sin(a)*radius,y+(top-y)*t+(i%2?.116:0)*(1-t),cos(a)*radius];
      };
      for(let i=0;i<num;i++){
        const a=point(i,0),b=point(i+1,0),u=point(i,1),v=point(i+1,1);
        fold(pine,i%2?light:dark,[[a,b,u],[b,v,u],[a,b,[0,y+.14,0]]]);
        const hem=point(i,.026),edge=point(i+1,.026);
        fold(pine,0xebd49e,[[a,b,hem],[b,edge,hem]]).scale.set(1.004,1,1.004);
        if(i%2)continue;
        const angle=i*2*pi/num+start,which=(i/2+j*3)%5;
        const color=[berry,gold,ivory,0xd9472a,0xffb03d][which];
        const radius=which===4?.042:(.087-j*.005);
        const x=sin(angle)*(r+.009),z=cos(angle)*(r+.009);
        const drop=.07+(i%6)*.012;
        drum(pine,ochre,x,y-drop/2,z,.006,.006,drop,4);
        if(which===2)star(pine,x,y-drop-.018,z,radius,ivory).rotation.y=angle;
        else orb(pine,x,y-drop-.038,z,radius,color);
      }
    });
    star(pine,0,3.54,0,.309).rotation.y=-.12;
    gift(pine,-.58,.53,.366,berry,ivory,.23);
    gift(pine,.56,.52,.314,0xecb85b,berry,-.37);
    gift(pine,.285,.83,.246,ivory,0xb65337,.12);
  }
  function spruce(g,x,y,z,r,c){
    const s=group(g,x,y,z);
    s.scale.setScalar(r);
    const outline=[[0,1],[.165,.655],[.077,.68],[.237,.402],[.142,.427],[.338,.116],[.033,.139],[.033,0]];
    for(const k of [-1,1]){
      const p=group(s,0,0,0,k*.36);
      cut(p,c,outline.map(([u,v])=>[k*u,v]),0,.018);
    }
  }
  function leaves(g,x,y,z,scale,flip){
    const b=group(g,x,y,z);
    b.scale.set(scale*flip,scale,scale);
    for(let i=-4;i<=4;i++){
      const l=group(b,0,0,0,.36*sin(i*7));
      l.rotation.z=i*.278;l.rotation.x=.16*cos(i*27);
      l.scale.set(.84,1.31-.16*Math.abs(i)+.25*sin(i*27),1);
      const c=[0x366954,0x5b8264,0x83a687,0xe5a34d][(i+4)%4];
      for(const k of [-1,1]){
        const mid=[0,.62,.155],foot=[0,0,0],tip=[0,1,.24];
        const side=[.14*k,.58,.04];
        fold(l,c,[[foot,mid,side],[side,mid,tip]]);
      }
    }
    drum(b,0xe5a57a,0,.164,0,.247,.184,.33,9);
    drum(b,ivory,0,.314,0,.263,.26,.061,9);
  }
  return {fir,star,thread,crane,spruce,leaves,drum};
};
