// Walnut panelling, fluted pilasters, gilded plaster and a winter garden.
function galleryDecor(kit){
  const {T,part,group,block,ball,drum,cord,lathe,ring,arch,arc,finish,
    pi,sin,cos,signs,rand,ivory,gold,set,texture,paint,print,glow}=kit;
  const wood=0x613720,oak=0x895132,shade=0x381e13,stone=0xf6e6c8,bronze=0xad733c;
  function bead(g,x,y,z,r,c=gold){return ball(g,c,x,y,z,r,2,10)}
  function dado(g,x,w){
    block(g,wood,x,.52,.06,w,1.04,.12,1);
    const count=Math.max(1,Math.round(w/.865)),slot=w/count;
    for(let i=0;i<count;i++){
      const u=x-w/2+(i+.5)*slot;
      block(g,shade,u,.543,.124,slot-.07,.738,.036,1);
      block(g,oak,u,.543,.145,slot-.122,.692,.021,1);
      block(g,wood,u,.543,.159,slot-.178,.632,.019,1);
      block(g,0x714026,u,.543,.174,slot-.238,.56,.018,1);
    }
    for(const [y,t,d,c] of [[.082,.164,.21,shade],[.181,.036,.212,bronze],[.931,.052,.171,oak],
      [.988,.081,.19,wood],[1.041,.029,.21,gold],[1.088,.065,.247,shade]]){
      block(g,c,x,y,d/2,w,t,d,c===bronze||c===gold?2:1);
    }
  }
  function cornice(g,w){
    for(const [y,t,d,c,m] of [[4.798,.105,.34,stone,7],[4.708,.094,.239,ivory,7],
      [4.633,.072,.163,0xd1ae7b,7],[4.576,.04,.203,gold,2],[4.532,.059,.129,stone,7]]){
      block(g,c,0,y,d/2,w,t,d,m);
    }
    for(let i=0;i<42;i++)block(g,stone,(i-20.5)*w/42,4.658,.15,.125,.095,.105,7);
  }
  function column(g,x,height,scale){
    const p=group(g,x,0,.225);p.scale.set(scale,height/2.14,scale);
    block(p,0xc0a17a,0,1.051,-.108,.37,2.1,.195,7);
    drum(p,stone,0,1.121,0,.132,.179,1.66,7,24);
    for(let k=0;k<12;k++){
      const a=pi*k/6;
      drum(p,0xefdfc3,.14*cos(a),1.136,.14*sin(a),.018,.043,1.593,7,7);
    }
    for(const [y,d,w,c] of [[.1,.2,.475,0xb09a77],[.225,.07,.456,stone],[.278,.036,.431,gold],
      [.32,.049,.424,stone],[1.945,.042,.354,gold],[1.99,.052,.413,stone],[2.04,.048,.464,bronze],
      [2.105,.09,.497,stone]])block(p,c,0,y,0,w,d,w,c===gold||c===bronze?2:7);
    ring(p,ivory,0,.358,0,.179,.037,7,18);
  }
  function portal(g,c){
    for(const k of signs){
      dado(g,k*2.347,1.115);
      column(g,k*1.577,2.14,1);
      block(g,c,k*1.309,1.079,.057,.118,2.158,.23);
      block(g,gold,k*1.285,1.063,.177,.024,2.126,.04,2);
    }
    for(const [r,w,z,d,tint,m] of [[1.248,.166,.003,.16,c,0],[1.26,.029,.157,.028,gold,2],
      [1.357,.462,.027,.154,0xd1b793,7],[1.378,.061,.16,.096,stone,7],[1.45,.196,.167,.046,stone,7],
      [1.64,.073,.154,.096,ivory,7],[1.716,.029,.149,.13,bronze,2],[1.755,.074,.11,.088,stone,7]]){
      arch(g,tint,r,w,z,d,m,2.14,2.139);
    }
    for(let j=0;j<=32;j++){
      const a=pi*j/32;
      const key=block(g,0xbe9a64,1.547*cos(a),2.14+1.547*sin(a),.218,.19,.012,.014,7);
      key.rotation.z=a;
    }
    for(const k of signs){
      const u=k*1.287;
      block(g,bronze,u,4.456,.277,.034,.141,.04,2);
      bead(g,u,4.513,.283,.048);
    }
    // Downward-facing brass picture lamp above the inscription.
    const light=drum(g,bronze,0,4.507,.415,.053,.053,1.146,2,14);
    light.rotation.z=pi/2;
    block(g,0xffdb94,0,4.468,.427,1.063,.022,.045,4);
  }
  function landscape(g,x,y,z,width,height,autumn=false){
    const canvas=paint(768,768,(c,w,t)=>{
      const sky=c.createLinearGradient(0,0,0,t);
      sky.addColorStop(0,autumn?'#7197ae':'#93bdd6');sky.addColorStop(.59,'#fff2cf');sky.addColorStop(1,'#e3bd89');
      c.fillStyle=sky;c.fillRect(0,0,w,t);
      c.fillStyle='#fffae4';c.beginPath();c.arc(w*.63,t*.39,52,0,pi*2);c.fill();
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(0,t);
        for(let i=0;i<=w;i+=2)c.lineTo(i,365+52*j+sin(i*.013+j*1.2)*28+sin(i*.025+j)*19+rand()*12);
        c.lineTo(w,t);c.fillStyle=['#a3bdc0','#90a5a2','#778c83','#53685d'][j];c.fill();
      }
      c.fillStyle=autumn?'#ce9e58':'#eadfca';c.fillRect(0,576,w,t);
      function pine(x,y,s,shade){
        c.fillStyle=shade;c.fillRect(x-2,y-s,4,s);
        for(let k=0;k<28;k++){
          const yy=y-s+s*.88*k/28,a=(k+3)*s*.0085;
          for(const j of signs){
            c.beginPath();c.moveTo(x,yy);c.lineTo(x+j*a*(.55+rand()*.45),yy+.082*s+rand()*s*.036);
            c.lineTo(x,yy+s*.056);c.fill();
          }
        }
      }
      for(let i=0;i<66;i++){
        const x=rand()*w;
        pine(x,568+34*rand(),40+rand()*109,'#576a5c');
      }
      for(const k of signs)for(let i=0;i<11;i++){
        const s=265+rand()*248;
        pine(w/2+k*(175+rand()*207),615+i*14,s,autumn?['#795536','#6f522f','#885332'][i%3]:['#405747','#4b6552','#233d34'][i%3]);
      }
      for(let i=0;i<5000;i++){
        c.fillStyle=i%2?'#45261413':'#fff9e627';c.fillRect(rand()*w,rand()*t,rand()*8+1,rand()*3);
      }
    });
    print(g,texture(canvas),x,y,z,width,height);
  }
  function niche(g,c){
    dado(g,0,5.8);
    block(g,c,0,2.673,.044,3.54,2.83,.087,3);
    for(const [offset,z,tint] of [[.325,.115,wood],[.261,.154,gold],[.17,.179,shade],[.114,.206,bronze],[.082,.22,gold]]){
      block(g,tint,0,2.62,z,2.73+offset,1.789+offset,.074,tint===wood||tint===shade?1:2);
    }
    landscape(g,0,2.62,.26,2.73,1.789,true);
    for(const k of signs){
      block(g,gold,k*1.694,2.678,.096,.018,2.667,.021,2);
      block(g,gold,0,2.674+k*1.331,.096,3.406,.018,.021,2);
    }
  }
  function lamp(g,x,y,z){
    const p=group(g,x,y,z);
    drum(p,bronze,0,.073,0,.026,.057,.452,2,12);
    bead(p,0,-.157,0,.068);
    ring(p,gold,0,.187,0,.092,.032,2,18);
    drum(p,0xffe6ac,0,.4,0,.11,.208,.371,4,24);
    glow(p,0,.389,.072,1.43);
    for(const [y,r] of [[.218,.205],[.588,.11]])ring(p,bronze,0,y,0,r,.014,2,18);
  }
  function flank(g,k){
    const x=k*5.037;
    block(g,0xcba977,x,2.715,.026,1.33,2.941,.058,7);
    block(g,0xe9d2b1,x,2.716,.066,1.23,2.838,.059);
    const plate=bead(g,x,2.077,.132,.19,bronze);plate.scale.set(.108,.237,.056);
    cord(g,bronze,[[x,2.176,.139],[x,2.071,.348],[x,2.188,.455]],.031,2,12);
    lamp(g,x,2.208,.46);
  }
  function end(g){
    cornice(g,11.6);
    dado(g,0,2.28);
    // Mouldings continue around the portrait and across the rear wall.
    for(const k of signs){
      block(g,0xcfb389,k*1.143,2.847,.039,.047,3.258,.071,7);
      block(g,stone,k*1.183,2.847,.043,.039,3.258,.091,7);
    }
    for(const y of [1.225,4.415])block(g,0xcfb389,0,y,.034,2.307,.043,.056,7);
  }
  function side(g,k){
    cornice(g,11.4);dado(g,0,11.4);
    for(const x of [-5.47,5.47])column(g,x,4.493,1.124);
    if(k<0)return;
    const window=group(g,-1.77,0,.135);
    landscape(window,0,2.688,.018,3.884,3.18);
    for(let i=-2;i<=2;i++){
      block(window,ivory,i*.969,2.695,.069,i%2===0?.104:.066,3.282,.096,7);
      block(window,wood,i*.969+.021,2.694,.124,.014,3.22,.014,1);
    }
    for(const y of [1.109,2.161,3.298,4.292]){
      block(window,stone,0,y,.08,4.04,.084,.162,7);
    }
    for(const k of signs){
      const x=k*2.052;
      block(window,ivory,x,2.713,.094,.16,3.428,.202,7);
      for(let i=0;i<6;i++){
        const d=drum(window,0x3c5849,x+k*(.02+i*.088),2.75,.257,.081,.104,3.373,3,12);
        d.rotation.z=k*(.045-i*.009);
      }
      block(window,bronze,x+k*.238,1.986,.342,.574,.075,.088,2);
    }
    block(window,0xf4e5ca,0,1.075,.202,4.49,.102,.456,7);
    for(const k of signs)for(const z of [.654,1.12])block(window,wood,k*1.26,.271,z,.088,.54,.088,1);
    block(window,wood,0,.532,.86,2.988,.115,.684,1);
    for(const i of [-1,0,1])block(window,0x405744,i*.966,.66,.858,.957,.153,.618,3);
  }
  function chandelier(g,x,z){
    const p=group(g,x,3.815,z);p.scale.setScalar(.81);
    drum(p,bronze,0,.751,0,.017,.024,1.117,2,10);
    drum(p,bronze,0,1.21,0,.166,.051,.157,2,16);
    for(const [y,r] of [[-.086,.077],[.04,.154],[.234,.09],[.436,.078],[.543,.052]])bead(p,0,y,0,r);
    for(let i=0;i<6;i++){
      const b=group(p,0,0,0,pi*i/3);
      cord(b,bronze,[[.079,.17,0],[.22,.015,0],[.394,-.04,0],[.539,.067,0],[.526,.189,0]],.024,2,17);
      drum(b,gold,.526,.18,0,.101,.048,.073,2,12);
      drum(b,ivory,.526,.289,0,.031,.034,.182,0,8);
      ball(b,0xffdc83,.526,.43,0,.066,4,10).scale.y=.113;
      glow(b,.526,.419,0,.732);
      bead(b,.289,-.079,0,.044,0xf4cc83).scale.y=.092;
    }
  }
  function fir(){
    const tree=group(set,0,0,-5.82);
    lathe(tree,wood,[[0,0],[.786,0],[.986,.044],[.984,.13],[.874,.17],[.902,.29],[.97,.326],[.966,.378],[.021,.39]],1,48);
    for(const y of [.113,.326])ring(tree,gold,0,y,0,.966,.018,2);
    drum(tree,wood,0,.76,0,.092,.181,1.05,1);
    // Individual feathered sprays form a volume, including the back of the tree.
    const foliage=[[],[],[],[]],colours=[0x174231,0x246145,0x386f46,0x6a8f54];
    const point=(x,y,z)=>new T.Vector3(x,y,z);
    function shoot(base,angle,len,rise,index){
      const f=point(sin(angle),0,cos(angle)),across=point(f.z,0,-f.x);
      const at=t=>base.clone().addScaledVector(f,t*len).add(point(0,rise*t-.066*sin(pi*t),0));
      for(let j=0;j<16;j++){
        const t=j/16,thickness=.021+.082*(1-t),a=at(t),b=at(t+.14);
        for(const k of signs){
          const tip=b.clone().addScaledVector(across,k*thickness*(.43+.64*rand()));
          tip.y+=rand()*.057;
          const root=a.clone().addScaledVector(across,k*thickness*.2);
          const edge=at(t+.315*(1-t)).addScaledVector(across,-k*.016);
          const plane=foliage[Math.min(3,index+(rand()>.51?1:0))];
          plane.push(...root.toArray(),...tip.toArray(),...edge.toArray());
        }
      }
    }
    for(let tier=0;tier<16;tier++){
      const radius=1.051-tier*.059,n=8+Math.round(radius*6),y=.899+tier*.164;
      drum(tree,0x143626,0,y-.045,0,radius*.408,radius*.845,.428,3,15);
      for(let i=0;i<n;i++){
        const a=pi*2*(i+.22*rand())/n+tier*1.53,r=radius*(.892+rand()*.182);
        for(const k of [-1,0,1]){
          const len=r*(k?.393:.56)+.051;
          const root=point(.49*r*sin(a),y-.145*radius+rand()*.075,.49*r*cos(a));
          shoot(root,a+k*.57,len,rand()*.164-.164*radius,Math.floor(rand()*2.15));
        }
      }
    }
    for(const [j,positions] of foliage.entries()){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.computeVertexNormals();finish(part(tree,colours[j],geo),3);
    }
    // Brass wire follows the taper of the tree; every bulb has its own mesh.
    const spiral=[];
    for(let i=0;i<217;i++){
      const t=i/216,a=t*2*pi*6.37;
      const r=1.089-.938*t,y=.816+2.508*t+.053*cos(4*a);
      const q=[sin(a)*r,y,cos(a)*r];spiral.push(q);
      glow(tree,...q,.335);
      ball(tree,i%5?0xffdd85:0xfffce4,...q,.019+rand()*.014,4,7);
    }
    cord(tree,bronze,spiral,.007,2,244,4);
    for(let j=0;j<7;j++){
      const n=15-j,rad=1.09-.132*j;
      for(let i=0;i<n;i++){
        const a=pi*2*i/n+j*2.143;
        const x=sin(a)*rad,z=cos(a)*rad,y=.711+j*.386+rand()*.123;
        const r=.092+rand()*.022-j*.005;
        const tint=[0xa71f16,0xffbf42,0x9e201c,0xffdfa1][i%4];
        ball(tree,tint,x,y,z,r,6,12);drum(tree,bronze,x,y+r,z,.019,.022,.046,2,7);
      }
    }
    const star=group(tree,0,3.625,0,.15);
    const points=Array.from({length:10},(_,i)=>{
      const a=pi*i/5,r=i%2?.147:.327;
      return [r*sin(a),r*cos(a),0];
    });
    for(const k of signs)for(let i=0;i<10;i++){
      finish(kit.fold(star,i%2?0xf9c761:0xffe894,[[points[i],points[(i+1)%10],[0,0,k*.119]]]),2);
    }
    for(const [x,z,r,c,a] of [[-.624,.872,.441,0x8e2018,.17],[.537,.96,.366,0xb28548,-.3],[.857,.74,.312,0x70342a,.215]]){
      const gift=group(tree,x,0,z,a);
      block(gift,c,0,r*.5,0,r,r,r,3);
      block(gift,c,0,r*.92,0,r+.017,r*.189,r+.017,3);
      for(const rot of [0,pi/2]){
        const b=group(gift,0,0,0,rot);
        block(b,gold,0,r*.513,0,r*.144,r*1.03,r+.028,2);
        for(const k of signs)cord(b,gold,[[0,r,0],[k*.127,r+.128,.027],[k*.166,r+.053,0],[0,r+.014,0]],.018,2,12);
      }
    }
  }
  function decorate(home){
    for(const i of [-2,-1,0,1,2]){
      block(set,0xceb088,i*2.265,4.81,-2.7,.094,.083,11.36,7);
      block(set,0xceb088,0,4.81,-2.7+i*2.234,11.56,.082,.093,7);
    }
    for(const k of signs)chandelier(set,k*2.7,-4.951);
    if(home)fir();
  }
  return {portal,niche,flank,end,side,decorate};
}
