/**
 * How the lot is painted. The light falls in soft steps with airbrushed edges,
 * shadows lean teal and lamps lean gold, after the travel posters of the period.
 */
window.LotShaders = (() => {
    'use strict';

    const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.13+7.3)*.28+vn(p*4.37+3.1)*.17;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 lin(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}
`;

    const sceneVS = `
in vec3 aPos; in vec3 aNor; in vec4 aCol; in vec2 aUv; in vec4 aInst; in vec4 aTint;
uniform mat4 uVP; uniform vec4 uMove; uniform float uTime, uCrowd, uWind;
out vec3 vP; out vec3 vN; out vec3 vC; out vec2 vUv; flat out int vM;
void main(){
  vec3 p=aPos,n=aNor; vec3 c=aCol.rgb; vec4 mv=uMove;
  if(uCrowd>.5){
    mv=vec4(aInst.x,0.,aInst.y,aInst.z);
    float st=uTime*7.+aTint.w*40.; p*=aInst.w; p.y+=abs(sin(st))*.07*step(.0,aTint.w);
    if(c.r>.98&&c.g>.96) c=aTint.rgb;
  }
  float cs=cos(mv.w),sn=sin(mv.w);
  p=vec3(cs*p.x+sn*p.z,p.y,-sn*p.x+cs*p.z)+mv.xyz; n=vec3(cs*n.x+sn*n.z,n.y,-sn*n.x+cs*n.z);
  int m=int(aCol.a*255.+.5);
  if(m==5) p.x+=sin(uTime*1.1+p.x*.35+p.z*.2)*uWind*.011*max(p.y-1.,0.);
  vP=p; vN=n; vC=c; vUv=aUv; vM=m; gl_Position=uVP*vec4(p,1.);
}`;

    const shadowVS = `
in vec3 aPos; in vec3 aNor; in vec4 aCol; in vec2 aUv; in vec4 aInst; in vec4 aTint;
uniform mat4 uVP; uniform vec4 uMove; uniform float uCrowd;
void main(){
  vec4 mv=uMove; vec3 p=aPos; if(uCrowd>.5){ mv=vec4(aInst.x,0.,aInst.y,aInst.z); p*=aInst.w; }
  float cs=cos(mv.w),sn=sin(mv.w); p=vec3(cs*p.x+sn*p.z,p.y,-sn*p.x+cs*p.z)+mv.xyz; gl_Position=uVP*vec4(p,1.);
}`;
    const shadowFS = `out vec4 o; void main(){o=vec4(1.);}`;

    const sceneFS = `
in vec3 vP; in vec3 vN; in vec3 vC; in vec2 vUv; flat in int vM; out vec4 o;
uniform vec3 uEye,uSunDir,uSunCol,uSkyUp,uGround,uFog,uFogSun,uHor;
uniform mat4 uShadowVP; uniform sampler2DShadow uShadow; uniform sampler2D uAtlas,uLights,uReflect;
uniform float uLamp,uTime,uWet,uLive,uHover,uClip,uGreen,uBulbs,uHasReflect,uScale,uHills,uFlat,uSignLit;
uniform vec2 uRes; uniform vec4 uLightBox;
${NOISE}
float band(float x,float g){x+=(g-.5)*.2;return .46*smoothstep(.03,.17,x)+.34*smoothstep(.34,.5,x)+.2*smoothstep(.68,.86,x);}
float shade(vec3 P,vec3 N,float g){
  vec3 c=(uShadowVP*vec4(P+N*.22,1.)).xyz*.5+.5;
  if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;
  float a=g*6.2832,s=0.; mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a)); vec2 t=vec2(1.5/2048.);
  s+=texture(uShadow,vec3(c.xy+R*vec2(.9,.1)*t,c.z-.0011)); s+=texture(uShadow,vec3(c.xy+R*vec2(-.5,.8)*t,c.z-.0011));
  s+=texture(uShadow,vec3(c.xy+R*vec2(-.4,-.9)*t,c.z-.0011)); s+=texture(uShadow,vec3(c.xy,c.z-.0011));
  return s*.25;
}
float line(float x,float w,float a){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+a,d);}
void main(){
  if(uClip>.5&&vP.y<.15)discard;
  float g=ign(gl_FragCoord.xy); vec3 toEye=uEye-vP; float dist=length(toEye); vec3 V=toEye/dist, N=normalize(vN);
  if((vM==5||vM==4||vM==8)&&dot(N,V)<0.)N=-N;
  vec3 A=lin(vC),E=vec3(0.); float spec=0.,gl=24.,refl=0.,ao=1.,rough=0.; bool lit=true;
  vec2 fw=fwidth(vUv); float aa=max(fw.x,fw.y);
  if(vM==0){
    float s=vn(vP.xz*.35+vP.y*.2)*.5+vn(vec2(vP.x+vP.z,vP.y*.35)*1.7)*.5; A*=.9+.17*s;
    if(abs(N.y)<.5){ float st=vn(vec2((vP.x+vP.z)*1.9,vP.y*.12)); A*=mix(1.,.86+.2*st,.6); ao=mix(.66,1.,smoothstep(0.,2.6,vP.y)); }
  }else if(vM==1){
    float r=line(vUv.x*1.9,.16,aa*2.),c=fract(vUv.y*1.25); float k=1.-smoothstep(.15,.55,aa);
    A*=mix(.92,.7+.42*abs(sin(vUv.x*5.969))-.16*step(.86,c),k)*(.86+.28*h21(floor(vUv*vec2(1.9,1.25))));
  }else if(vM==2){
    float k=1.-smoothstep(.12,.5,aa); A*=mix(1.,.86+.2*step(.5,fract(vUv.y*.9)),k)*(.9+.2*vn(vP.xz*.4)); A*=mix(1.,.8,line(vUv.x*.24,.02,aa*.5)*k); spec=.16;
  }else if(vM==3||vM==16){
    vec2 c=floor(vUv),f=fract(vUv); float k=1.-smoothstep(.35,.95,aa),e=clamp(aa*1.2,.012,.2); float h=h21(c+3.7),h2=h21(c+19.1);
    bool shop=vM==16; vec2 lo=shop?vec2(.05,.05):vec2(.15,.13),hi=shop?vec2(.95,.93):vec2(.85,.9);
    float inw=smoothstep(lo.x-e,lo.x+e,f.x)*smoothstep(hi.x+e,hi.x-e,f.x)*smoothstep(lo.y-e,lo.y+e,f.y)*smoothstep(hi.y+e,hi.y-e,f.y);
    float mun=shop?max(line(f.y+.27,.012,e),step(.74,f.y)*line(f.x*4.,.05,e*4.)):max(line(f.x+.5,.03,e),line(f.y+.46,.03,e)); inw=mix(shop?.8:.5,inw*(1.-mun*.85),k);
    float on=step(shop?.12:.36,h)*uLamp; float blind=shop?0.:step(1.-h2*.6,f.y);
    vec3 warm=mix(vec3(1.,.66,.26),vec3(1.,.5,.16),h2); if(h2>.9)warm=vec3(.6,.95,.85);
    float in1=shop?.6+.6*smoothstep(.1,.75,f.y)-.45*smoothstep(.52,.6,vn(vec2(vUv.x*5.+c.x*9.,vUv.y*2.4)))*step(f.y,.6):.75+.4*f.y-.4*blind;
    vec3 glass=mix(vec3(.012,.05,.05),uSkyUp*.75,.2+.5*f.y*f.y)*(.7+.6*h);
    vec3 wall=A*(.92+.1*vn(vP.xz)); A=mix(wall,glass,inw*(1.-on)); E=warm*inw*on*in1*1.55; ao=mix(.72,1.,smoothstep(0.,2.2,vP.y)); spec=inw*.25*(1.-on);
    if(!shop){ float sill=step(f.y,lo.y)*step(lo.y-.07,f.y)*step(lo.x-.05,f.x)*step(f.x,hi.x+.05); A=mix(A,wall*1.25,sill*k); }
  }else if(vM==4){
    vec4 t=texture(uAtlas,vUv); if(dot(vC,vec3(1.))<.01){ if(t.a<.45)discard; A=lin(t.rgb); E=A*uSignLit*2.3; }
    else{ vec3 T=lin(t.rgb); float b=dot(A,vec3(.33)); E=mix(A*b*.62,T*1.6*(1.-step(.5,b)),t.a)*uLamp*uBulbs; A=mix(A,T,t.a); }
  }else if(vM==5){
    float s=vn(vP.xz*2.3+vP.y*1.7); A*=.66+.66*s; A=mix(A,A*vec3(1.35,1.2,.6),smoothstep(.62,.9,s)*.5); rough=.35; ao=mix(.6,1.,smoothstep(0.,2.,vP.y));
  }else if(vM==6){
    bool slab=vC.r>.6; float s=fbm(vP.xz*.16)*.6+vn(vP.xz*1.8)*.4; A*=.82+.3*s;
    if(slab){ float k=1.-smoothstep(.02,.4,max(fwidth(vP.x),fwidth(vP.z))); A*=1.-.2*k*max(line(vP.x/7.,.004,.004),line(vP.z/7.,.004,.004)); A*=1.-.25*smoothstep(.62,.8,fbm(vP.xz*.32+9.)); A*=1.-.12*smoothstep(.45,.5,vn(vec2(vP.x*.8,vP.z*.05))); }
    else A*=1.-.14*smoothstep(.4,.6,vn(vec2(vP.x*.04,vP.z*1.1)));
    refl=uWet; spec=.05+uWet*.3; gl=60.;
  }else if(vM==7){
    float d=1.; if(vUv.x>0.||vUv.y>0.)d=.82+.18*sin(vUv.x*6.2832*2.); E=lin(vC)*mix(.2,1.75,uLamp)*d; A*=.7;
  }else if(vM==8){
    vec4 t=texture(uAtlas,vUv); A=mix(A*(.94+.1*vn(vP.xz*3.+vP.y)),lin(t.rgb),t.a); E=A*uLamp*.13;
  }else if(vM==9){
    vec2 b=vUv*vec2(2.4,5.2); b.x+=.5*mod(floor(b.y),2.); float k=1.-smoothstep(.2,1.1,max(fwidth(b.x),fwidth(b.y)));
    float mo=max(line(b.x,.03,.05),line(b.y,.07,.07)); A*=mix(.95,.8+.42*h21(floor(b)),k); A=mix(A,lin(vec3(.78,.68,.55)),mo*k*.45); ao=mix(.62,1.,smoothstep(0.,3.,vP.y));
  }else if(vM==10){
    vec2 w=vP.xz*1.6; N=normalize(vec3((vn(w+uTime*.5)-.5)*.35,1.,(vn(w.yx-uTime*.4)-.5)*.35)); A*=.7; spec=.9; gl=90.; refl=.45;
  }else if(vM==11){
    A*=.95; spec=.65; gl=70.; float fr=pow(1.-max(dot(N,V),0.),3.); E+=mix(uSkyUp,uHor,.4)*fr*.38;
  }else if(vM==12){
    float s=fbm(vP.xz*.09)*.65+vn(vP.xz*1.4)*.35; A*=.74+.5*s; A=mix(A,A*vec3(.72,.98,.6),uGreen*smoothstep(.35,.7,vn(vP.xz*.05+4.))); if(dist<260.)A*=.94+.12*h21(floor(vP.xz*2.5));
  }else if(vM==13){
    float k=1.-smoothstep(.2,.8,aa*3.); float pl=floor(vUv.x*3.1); A*=mix(.96,.8+.36*h21(vec2(pl,2.)),k)*(.9+.2*vn(vec2(vUv.x*3.,vUv.y*.5))); A*=1.-.35*k*line(vUv.x*3.1,.035,aa*3.); ao=mix(.7,1.,smoothstep(0.,2.4,vP.y));
  }else if(vM==14){
    if(vC.g<.4){ E=vec3(1.,.035,.01)*(.05+3.4*uLive*(.8+.2*sin(uTime*2.6))); A*=.3; }
    else{ vec2 q=vUv; float fl=.94+.06*sin(uTime*3.1+vP.x); vec3 set=mix(vec3(1.,.5,.16),vec3(1.,.8,.48),q.y);
      float ray=pow(max(0.,1.-abs(q.x-.22-(1.-q.y)*.34)*4.2),2.)+pow(max(0.,1.-abs(q.x-.84+(1.-q.y)*.36)*4.2),2.); set*=.55+ray*.95;
      float sil=0.; for(int i=0;i<4;i++){ float x=.16+.2*float(i)+.05*sin(float(i)*5.1); float hh=.2+.05*sin(float(i)*3.7); sil=max(sil,step(length((q-vec2(x,hh+.03))*vec2(1.,1.05)),.032)); sil=max(sil,step(abs(q.x-x),.034)*step(q.y,hh)); }
      sil=max(sil,step(abs(q.x-.64),.075)*step(abs(q.y-.36),.055)); sil=max(sil,step(abs(q.x-.64),.012)*step(q.y,.36)); set*=1.-.93*sil; set*=.7+.3*step(.04,q.y);
      E=set*1.7*uLive*fl; A=vec3(.018,.02,.02); }
    lit=false;
  }else if(vM==15){
    float on=.28+.9*step(.42,fract(vUv.x*.25-uTime*1.35)); E=lin(vC)*on*2.5*uLamp*uBulbs; A*=.8;
  }else if(vM==17){
    float s=fbm(vP.xz*.045),t=fbm(vP.xz*.16+11.)*.7+vn(vP.xz*.55)*.3; vec3 dry=lin(vec3(.76,.58,.33)),wet=lin(vec3(.46,.56,.30)),brush=lin(vec3(.22,.33,.25));
    A=mix(dry,wet,uGreen*.85); A=mix(A,brush,smoothstep(.43,.56,s*.45+t*.6+(.55-N.y)*.3)); A*=.86+.28*t; float road=smoothstep(.012,.004,abs(fbm(vP.xz*vec2(.012,.03)+3.)-.47)); A=mix(A,lin(vec3(.86,.74,.52)),road*.75);
    vec2 cl=floor(vP.xz/4.2),cf=fract(vP.xz/4.2)-.5; float pt=step(1.-.045*uHills,h21(cl+.5))*smoothstep(.2,.02,length(cf))*smoothstep(125.,60.,vP.y); E=mix(vec3(1.,.62,.25),vec3(1.,.86,.55),h21(cl+9.))*pt*uLamp*3.4;
  }
  float NL=max(dot(N,uSunDir),0.); if(rough>0.)NL=mix(NL,.5+.5*dot(N,uSunDir),rough);
  float sh=(uFlat>.5||NL<=0.)?1.:shade(vP,N,g); float L=band(NL*sh,g);
  vec3 amb=mix(uGround,uSkyUp,N.y*.5+.5)*(.82+.18*max(N.z,0.));
  vec2 lb=(vP.xz+N.xz*2.4-uLightBox.xy)*uLightBox.zw; vec3 lamp=vec3(0.);
  if(all(greaterThan(lb,vec2(0.)))&&all(lessThan(lb,vec2(1.)))){ lamp=texture(uLights,lb).rgb; lamp*=lamp*4.6*exp(-max(vP.y-.8,0.)/6.5)*(.5+.5*max(N.y,0.)+.42*max(N.z,0.)+.16*abs(N.x)); }
  lamp*=max(uLamp,.0)*(.9+.2*g);
  vec3 c=lit?A*(uSunCol*L+amb*ao+lamp):A*amb*.5;
  if(spec>0.){ vec3 H=normalize(V+uSunDir); c+=uSunCol*pow(max(dot(N,H),0.),gl)*spec*sh; }
  if(refl>0.){
    float fr=.2+.8*pow(1.-max(dot(N,V),0.),2.2); vec3 R=mix(uHor*.5,uSkyUp,.45);
    if(uHasReflect>.5){ float pud=smoothstep(.34,.62,fbm(vP.xz*.11+2.)); vec2 j=(vec2(vn(vP.xz*2.6),vn(vP.zx*2.6+5.))-.5)*(.006+.012*(1.-pud)); vec2 uv=gl_FragCoord.xy/uRes+j; R=vec3(0.); for(int i=-2;i<=2;i++)R+=texture(uReflect,uv+vec2(0.,float(i)*.006*(1.4-pud))).rgb; R*=.2/uScale; fr*=.45+.55*pud; }
    c=mix(c,R,clamp(refl*fr,0.,.85));
  }
  c+=E;
  c+=uHover*(vec3(.1,.062,.02)+vec3(1.,.66,.28)*pow(1.-max(dot(N,V),0.),2.5)*.7)*(.8+.2*sin(uTime*3.4))*(vP.y>.08?1.:.6);
  float f=1.-exp(-pow(max(dist-205.,0.)/330.,1.2)*1.25); f*=mix(1.,.5,smoothstep(14.,95.,vP.y)); float sunside=pow(max(dot(-V,normalize(vec3(uSunDir.x,.05,uSunDir.z))),0.),2.);
  c=mix(c,mix(uFog,uFogSun,clamp(.5-vP.x/520.*sign(uSunDir.x)*-1.,0.,1.)*.8+.2*sunside),f);
  o=vec4(c*uScale,dist*.001);
}`;

    const skyVS = `out vec2 vNdc; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vNdc=p;gl_Position=vec4(p,.99999,1.);}`;
    const skyFS = `
in vec2 vNdc; out vec4 o; uniform mat4 uInv; uniform vec3 uTop,uMid,uHor,uSunCol,uSunDir,uFogSun; uniform float uStars,uTime,uCloud,uScale,uMirror,uGlow; ${NOISE}
void main(){
  vec4 q=uInv*vec4(vNdc,1.,1.),q0=uInv*vec4(vNdc,-1.,1.); vec3 d=normalize(q.xyz/q.w-q0.xyz/q0.w); if(uMirror>.5)d.y=abs(d.y);
  float e=d.y,az=atan(d.x,-d.z); float side=clamp(.5+az*sign(uSunDir.x)*.55,0.,1.);
  vec3 hor=mix(uHor,uFogSun,side*.75); vec3 c=mix(hor,uMid,smoothstep(.0,.15,e)); c=mix(c,uTop,smoothstep(.1,.36,e));
  vec2 p=vec2(az*4.6+uTime*.0035,e*15.); float den=fbm(p*vec2(1.,1.25)+vec2(0.,1.7))+.22*fbm(p*3.7+2.); float cl=smoothstep(.66-uCloud*.24,.715-uCloud*.18,den)*smoothstep(.015,.07,e);
  vec2 pl=p+vec2(sign(uSunDir.x)*.2,.36); float litc=smoothstep(-.02,.24,den-fbm(pl*vec2(1.,1.25)+vec2(0.,1.7))-.1); litc=floor(litc*3.+ign(gl_FragCoord.xy)*.9)/3.;
  float sunny=clamp(dot(uSunCol,vec3(.42)),0.,1.); vec3 cc=mix(mix(uMid,uTop,.3)*mix(.75,.95,sunny),mix(mix(uMid,hor,.45)*1.25,mix(uHor,vec3(1.),.28)*(.55+.4*sunny),sunny),clamp(litc,0.,1.)); c=mix(c,cc,cl*(.62+.3*uCloud));
  if(uStars>.01&&e>.02){ vec2 s=vec2(az*95.,e*110.),i=floor(s),f=fract(s)-.5; float h=h21(i); vec2 off=(vec2(h21(i+4.),h21(i+8.))-.5)*.6; float r=length(f-off); c+=vec3(1.,.93,.78)*smoothstep(.13,.0,r)*step(.93,h)*(.55+.45*sin(uTime*1.7+h*90.))*uStars*(1.-cl)*smoothstep(.03,.16,e)*1.3;
    vec2 mq=vec2(az+.62,e-.205); float mr=length(mq); c+=vec3(1.,.95,.78)*uStars*(smoothstep(.0215,.0195,mr)*(1.1-.25*vn(mq*150.))+.16*exp(-mr*16.)); }
  o=vec4(c*uScale,1.);
}`;

    const beamVS = `uniform mat4 uVP; uniform vec3 uFrom,uTo,uEye; uniform vec2 uWide; out vec2 vB;
void main(){ float v=float(gl_VertexID>>1),s=float(gl_VertexID&1)*2.-1.; vec3 p=mix(uFrom,uTo,v),ax=normalize(uTo-uFrom),r=normalize(cross(ax,uEye-p)); vB=vec2(s,v); gl_Position=uVP*vec4(p+r*s*mix(uWide.x,uWide.y,v),1.); }`;
    const beamFS = `in vec2 vB; out vec4 o; uniform vec3 uTint; uniform float uTime,uScale; ${NOISE}
void main(){ float a=pow(max(0.,1.-abs(vB.x)),1.35)*pow(1.-vB.y,1.6)*(.8+.35*vn(vec2(vB.y*9.-uTime*.25,vB.x*2.))); a*=smoothstep(0.,.012,vB.y); o=vec4(uTint*a*uScale*(.94+.12*ign(gl_FragCoord.xy)),0.); }`;

    const quadVS = `out vec2 vUv; void main(){vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
    const brightFS = `in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uScale;
void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.); c+=min(texture(uTex,vUv+d*uPx).rgb/uScale,vec3(8.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.8,2.,l)*uScale,1.); }`;
    const blurFS = `in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir;
void main(){ vec3 c=texture(uTex,vUv).rgb*.227; c+=(texture(uTex,vUv+uDir*1.385).rgb+texture(uTex,vUv-uDir*1.385).rgb)*.316; c+=(texture(uTex,vUv+uDir*3.231).rgb+texture(uTex,vUv-uDir*3.231).rgb)*.0703; o=vec4(c,1.); }`;

    // The finishing pass: contact shade, ink edge, brush, glow, print.
    const printFS = `
in vec2 vUv; out vec4 o; uniform sampler2D uTex,uGlowA,uGlowB; uniform vec2 uPx; uniform float uTime,uRain,uAO,uBrush,uScale,uNight,uFade,uZoom; ${NOISE}
vec4 S(vec2 u){return texture(uTex,u);}
vec3 brush(vec2 u){
  // Four overlapping dabs; the calmest one wins. Edges stay put, flats turn to paint.
  vec3 m[4]; float v[4]; for(int k=0;k<4;k++){ vec3 a=vec3(0.),b=vec3(0.); vec2 q=vec2(float(k&1)*2.-1.,float(k>>1)*2.-1.);
    for(int i=0;i<3;i++)for(int j=0;j<3;j++){ vec3 c=min(S(u+q*vec2(float(i),float(j))*uPx*uBrush).rgb/uScale,vec3(6.)); a+=c; b+=c*c; } a/=9.; b=abs(b/9.-a*a); m[k]=a; v[k]=b.r+b.g+b.b; }
  vec3 c=vec3(0.); float w=0.; for(int k=0;k<4;k++){ float g=1./(1.+pow(v[k]*900.,3.)); c+=m[k]*(g+1e-5); w+=g+1e-5; } return c/w;
}
void main(){
  vec4 s=S(vUv); float d=s.a*1000.; vec3 c=uBrush>0.?brush(vUv):s.rgb/uScale; float g=ign(gl_FragCoord.xy);
  if(uAO>0.&&d<520.){
    float r=clamp(1500.*uZoom/d,1.5,16.),occ=0.,a0=g*6.2832,edge=0.;
    for(int i=0;i<10;i++){ float a=a0+float(i)*2.399,q=(float(i)+.6)/10.; vec2 u=vec2(cos(a),sin(a))*r*sqrt(q)*uPx; float z=S(vUv+u).a*1000.,dz=d-z; occ+=smoothstep(.12,.9,dz)*(1.-smoothstep(1.8,5.5,dz)); }
    c*=mix(vec3(1.),mix(vec3(.38,.56,.56),vec3(1.),1.-occ*.1),uAO);
    float l=S(vUv-vec2(uPx.x,0.)).a,rr=S(vUv+vec2(uPx.x,0.)).a,t=S(vUv+vec2(0.,uPx.y)).a,b=S(vUv-vec2(0.,uPx.y)).a; float k=abs(l+rr-2.*s.a)+abs(t+b-2.*s.a); edge=smoothstep(.012,.05,k/max(s.a,.05))*(1.-smoothstep(150.,420.,d)); c*=1.-edge*.34;
  }
  vec3 ga=texture(uGlowA,vUv).rgb/uScale,gb=texture(uGlowB,vUv).rgb/uScale; c+=ga*.3+gb*.42;
  if(uRain>.01){ for(int i=0;i<3;i++){ float z=1.+float(i)*.7; vec2 q=vUv*vec2(150.,7.)*z+vec2(vUv.y*9.*z+float(i)*31.,uTime*(9.+2.*float(i))); vec2 id=floor(q); float h=h21(id); q=fract(q); c+=vec3(.5,.62,.62)*.11*uRain*step(.72,h)*smoothstep(.5,.0,abs(q.x-.5)*3.)*smoothstep(0.,.3,q.y)*smoothstep(1.,.6,q.y); } }
  c*=1.06; c=(c*(2.35*c+.05))/(c*(2.2*c+.62)+.13); c=pow(clamp(c,0.,1.),vec3(1./2.2));
  float y=dot(c,vec3(.3,.59,.11)); c=mix(c,c*vec3(.86,1.03,1.02)+vec3(.0,.016,.018),(1.-smoothstep(0.,.45,y))*.75); c=mix(c,c*vec3(1.035,1.,.93),smoothstep(.5,1.,y)); c=mix(vec3(y),c,1.13);
  vec2 q=vUv-.5; c*=1.-dot(q*vec2(.85,1.),q)*.62; float grain=h21(gl_FragCoord.xy+floor(uTime*12.)*.0)-.5; c+=grain*.05*(1.-abs(y-.45)*.9)+(g-.5)*.018;
  o=vec4(c*uFade,1.);
}`;

    return { sceneVS, sceneFS, shadowVS, shadowFS, skyVS, skyFS, beamVS, beamFS, quadVS, brightFS, blurFS, printFS };
})();
