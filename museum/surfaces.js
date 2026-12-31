// A tile of eight rows. The yarn is drawn in overlapping strands, then
// mipmapped by WebGL so distant stitches merge into a consistent colour.
function knitPattern(paint,random){
  return paint(512,512,c=>{
    c.fillStyle='#484848';c.fillRect(0,0,512,512);c.lineCap='round';
    for(let j=-1;j<10;j++)for(let i=-1;i<=8;i++)for(const k of [-1,1]){
      const x=64*i+32,y=j*64;
      c.save();c.translate(x,y);c.scale(k,1);
      const strand=(d,weight,shade)=>{
        c.beginPath();c.moveTo(20+d,-7);
        c.bezierCurveTo(32+d,20,13+d,34,2+d,64);
        c.lineWidth=weight;c.strokeStyle=shade;c.stroke();
      };
      strand(0,34,'#525252');strand(0,29,'#929292');
      strand(1,24,'#adadad');strand(-2,17,'#c7c7c7');
      strand(-3,10,'#dedede');
      for(let f=0;f<22;f++){
        const d=27*(random()-.5);
        strand(d,random()*1.8+.35,f%2?'#ffffff47':'#19191932');
      }
      for(let s=0;s<8;s++){
        const t=s/8,xx=22-21*t*t,yy=s*8;
        c.strokeStyle='#321e1926';c.lineWidth=1.6;c.beginPath();c.moveTo(xx-12,yy-5);
        c.quadraticCurveTo(xx-5,yy+1,xx+9,yy+6);c.stroke();
      }
      c.restore();
    }
    for(let i=0;i<8000;i++){
      const u=random()*512,v=random()*512;
      c.strokeStyle=i%3?'#fffffe49':'#38302a4a';
      c.lineWidth=random()+.4;c.beginPath();c.moveTo(u,v);
      c.quadraticCurveTo(u+7,v+1,u+5+random()*11,v+random()*12-6);c.stroke();
    }
  });
}
const surfaceFunctions=`
  float hash21(vec2 v){
    vec3 a=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));
    a+=dot(a,a.yzx+19.19);
    return fract((a.x+a.y)*a.z);
  }
  float grainAt(vec2 xy){return texture2D(fibres,xy).r-.5;}
  float noiseAt(vec2 v){
    vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
    return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
      mix(hash21(i+vec2(0,1)),hash21(i+vec2(1)),f.x),f.y);
  }
  float pane(float a,float size){
    float v=abs(mod(a,size)-size*.5);
    return smoothstep(.024,.081,v);
  }
  float oak(vec2 v){
    float sweep=noiseAt(v*vec2(1.7,4.2))*.075;
    float run=v.y+sweep;
    return .835+.20*noiseAt(vec2(v.x*.75,run*52.))+.10*noiseAt(vec2(v.x*1.1,run*24.))
      +.22*grainAt(vec2(v.x*.008,run*.42));
  }
`;
const knitSurface=`
  vec2 loops=uv*vec2(1.31,1.52);
  if(surface>.5&&surface<1.5)loops=coord;
  if(surface>5.5)loops*=1.53;
  float stitch=texture2D(fabric,loops).r;
  float facing=abs(dot(normal,normalize(cameraPosition-p)));
  float sheen=pow(max(0.,1.-facing),3.);
  vec3 wool=color*(.715+.48*max(0.,dot(normal,normalize(vec3(.58,.88,.52))))+.095*normal.z);
  if(surface>1.5&&surface<2.5)stitch=.65+grain*1.7;
  if(surface>2.5&&surface<3.5){
    float winding=coord.x-coord.y;
    stitch=.595+.11*sin(winding*6.283)+.055*cos(winding*12.566)+grain*.9;
  }
  if(surface>4.5&&surface<5.5&&normal.y>.9){
    float dist=length(vec2(x,d-5.82));
    wool=mix(vec3(.87,.675,.488),vec3(.99,.88,.762),.6+.32*sin(6.283*d/.66));
    if(l==0.){
      if(dist<2.34){
        wool=vec3(.65,.205,.135);
        if(dist<1.86)wool=vec3(.898,.711,.466);
        if(abs(dist-1.91)<.031||abs(dist-2.27)<.024||abs(dist-1.67)<.024)wool=vec3(.98,.87,.626);
        if(abs(dist-2.09)+abs(fract(atan(x,d-5.82)*7.64)-.5)*.24<.112)wool=vec3(1.,.865,.63);
      }
      wool*=1.-.52*exp(-max(0.,dist-1.)*4.4);
    }
    stitch=texture2D(fabric,uv*vec2(.965,1.063)).r;
  }
  color=(wool*(.50+.787*stitch)+grain*.94+vec3(.107,.081,.05)*sheen)*illum;
  if(surface>3.5&&surface<4.5)color=ink*1.22;
`;
const gallerySurface=`
  vec3 eye=normalize(cameraPosition-p);
  vec3 halfV=normalize(eye+vec3(.87,.59,.19));
  float spec=max(dot(halfV,normal),0.);
  float fres=pow(max(0.,1.-abs(dot(eye,normal))),4.);
  vec3 warm=vec3(1.,.808,.56);
  vec3 reflection=vec3(0.);
  float lw=length(vec2(abs(x)-4.96,d-7.96));
  float lampGlow=exp(-1.85*lw-1.44*abs(p.y-2.36));
  float gap=5.8-x;
  vec2 win=vec2(d-gap*.49,p.y+gap*.54);
  float ray=smoothstep(2.46,2.7,win.x)*(1.-smoothstep(6.21,6.45,win.x))
    *smoothstep(.76,.97,win.y)*(1.-smoothstep(4.05,4.34,win.y));
  ray*=mix(.24,1.,pane(win.x-4.92,.963)*pane(win.y-1.3,1.14));
  vec3 sunbeam=warm*ray*(.41+.38*diffuse)*level;
  illum=illum*vec3(.94,.91,.86)*(1.-.235*shade);
  illum+=warm*(.83*lampGlow+.093*pool)+sunbeam;
  illum*=1.-.22*exp(-2.8*abs(arch-1.46)-4.1*abs(end))*step(p.y,2.2);
  if(surface<.5){
    color*=.972+.056*noiseAt(uv*5.)+.074*grainAt(uv*.3);
  }else if(surface<1.5){
    color*=oak(uv.y>1.03?uv.yx:uv)*(.97+.036*sin(uv.y*4.));
    reflection=warm*(.23*pow(spec,37.)+.074*fres);
  }else if(surface<2.5){
    float shine=.27+.54*smoothstep(-.48,.57,normal.y)+.11*sin(normal.y*22.);
    color*=shine+.25;
    reflection=warm*(.89*pow(spec,21.)+.32*fres+.105+.22*max(0.,cos(normal.y*12.)));
  }else if(surface<3.5){
    color*=.82+.24*diffuse+.10*grainAt(uv*.122);
    reflection=vec3(.058,.052,.04)*fres;
  }else if(surface<4.5){
    illum=vec3(1.19,1.15,1.08);
  }else if(surface<5.5&&normal.y>.9){
    // Alternating oak parquet, with independent end grain in each strip.
    vec2 b=vec2(p.x+p.z,p.x-p.z)*4.1;
    float course=mod(floor(b.x)-floor(b.y),10.);
    bool vertical=course>=5.;
    vec2 q=vertical?b.yx:b.xy;
    float offset=vertical?1.:0.;
    q.x+=offset-floor(q.y);
    vec2 board=floor(q/vec2(5.,1.)),local=mod(q,vec2(5.,1.));
    float id=hash21(board+offset*11.);
    vec2 seam=min(local,vec2(5.,1.)-local);
    float groove=smoothstep(0.,.04,min(seam.x,seam.y));
    color=vec3(.625,.362,.184)*(.81+.37*id)*oak(local*.24+id*34.);
    color*=.78+.22*groove;
    float rad=length(vec2(x,d-5.82));
    if(l==0.){
      color*=1.-.68*exp(-max(0.,rad-1.04)*3.7);
      if(abs(rad-1.44)<.016||abs(rad-1.52)<.012)color=vec3(.97,.64,.26);
    }
    float mir=exp(-.086*gap*gap-.43*(d-4.47)*(d-4.47));
    reflection=warm*(.115*fres+.14*mir+.1*ray+.24*pow(spec,22.))*(.8+.2*groove);
  }else if(surface>5.5&&surface<6.5){
    reflection=warm*(.82*pow(spec,79.)+.39*fres+.08)+max(normal.y,0.)*.2;
  }else{
    color*=.86+.125*noiseAt(uv*1.83)+.044*cos(uv.x*27.+uv.y*7.+11.*noiseAt(uv*3.1));
    reflection=warm*(.14*pow(spec,24.)+.09*fres);
  }
  color=(color+grain*.44)*illum+reflection*(1.-shade*.5)*level;
`;
