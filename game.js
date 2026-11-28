(()=>{
const T=THREE,N=128,SEA=6;
const hash=(x,z,s)=>{const h=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return h-Math.floor(h)};
function vn(x,z,s){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf),a=hash(xi,zi,s),b=hash(xi+1,zi,s),c=hash(xi,zi+1,s),d=hash(xi+1,zi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,z,s)=>{let a=.5,f=1,r=0;for(let i=0;i<4;i++){r+=a*vn(x*f,z*f,s+i);a*=.5;f*=2}return r};
const idx=(x,z)=>x*N+z;
const H=new Int16Array(N*N),B=new Uint8Array(N*N),K=new Uint8Array(N*N);
// biomes: 0 غابة 1 صحراء 2 ثلج 3 جنغل 4 مستنقع 5 جبال 6 شاطئ
const NAMES=['غابة','صحراء','تندرا ثلجية','جنغل','مستنقع','جبال','شاطئ'];
const TOP=[0x5fae3c,0xe3c981,0xf2f6fa,0x2f9a3a,0x5a6a2e,0x8a8d90,0xe9dca0];
const SIDE=[0x7a5632,0xcfae63,0xdfe6ee,0x6a4a2a,0x4a3d22,0x6f7275,0xcdbf80];
const LEAF=[0x2f7a2a,0,0x1f5a3a,0x1f8f3a,0x4a5a2a];
const STEPF=[700,1500,500,600,300,2200,1300];
for(let x=0;x<N;x++)for(let z=0;z<N;z++){
 const m=fbm(x/70,z/70,5),t=fbm(x/60,z/60,9),w=fbm(x/55,z/55,13);
 const h=Math.max(1,Math.round(3+fbm(x/30,z/30,1)*11+Math.max(0,m-.5)*55));let b;
 if(h<=SEA)b=(w>.6&&t>.45)?4:6;else if(h>=24)b=h>=30?2:5;else if(t<.38)b=2;else if(t>.6&&w<.5)b=1;else if(t>.52&&w>.55)b=3;else if(w>.62)b=4;else b=0;
 H[idx(x,z)]=h;B[idx(x,z)]=b}
const P=[],C=[],add=(x,y,z,c)=>{P.push(x,y,z);C.push(c)};
for(let x=0;x<N;x++)for(let z=0;z<N;z++){
 const i=idx(x,z),h=H[i],b=B[i];add(x,h,z,TOP[b]);
 const mn=Math.min(x>0?H[idx(x-1,z)]:0,x<N-1?H[idx(x+1,z)]:0,z>0?H[idx(x,z-1)]:0,z<N-1?H[idx(x,z+1)]:0);
 for(let y=h-1;y>mn;y--)add(x,y,z,SIDE[b]);
 if(h<=SEA)continue;const r=hash(x,z,77);
 if((b==0&&r>.985)||(b==3&&r>.94)||(b==4&&r>.985)||(b==2&&h<24&&r>.99)){
  const ht=4+Math.floor(hash(x,z,78)*3)+(b==3?3:0);K[i]=1;
  for(let k=1;k<=ht;k++)add(x,h+k,z,0x6a4a2a);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let k=ht-1;k<=ht;k++)if(!(dx==0&&dz==0&&k<ht))add(x+dx,h+k,z+dz,LEAF[b]);
  add(x,h+ht+1,z,LEAF[b])}
 else if(b==1&&r>.994){K[i]=1;for(let k=1;k<=2+Math.floor(hash(x,z,79)*2);k++)add(x,h+k,z,0x3a8a3a)}}
const cvs=document.createElement('canvas');cvs.width=cvs.height=16;const g2=cvs.getContext('2d');
for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=205+Math.floor(hash(x,y,5)*50);g2.fillStyle=`rgb(${v},${v},${v})`;g2.fillRect(x,y,1,1)}
const tex=new T.CanvasTexture(cvs);tex.magFilter=tex.minFilter=T.NearestFilter;
const cv=document.getElementById('c'),renderer=new T.WebGLRenderer({canvas:cv});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(),sky=new T.Color(0x8fd0f0);scene.background=sky;scene.fog=new T.Fog(sky,45,120);
const cam=new T.PerspectiveCamera(70,1,.1,220),sun=new T.DirectionalLight(0xfff2d0,.85),amb=new T.AmbientLight(0xffffff,.7);scene.add(sun,amb);
const n=P.length/3,M=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({map:tex}),n),m4=new T.Matrix4(),col=new T.Color();
for(let i=0;i<n;i++){m4.setPosition(P[3*i],P[3*i+1],P[3*i+2]);M.setMatrixAt(i,m4);col.setHex(C[i]).multiplyScalar(.88+.24*hash(P[3*i],P[3*i+2],P[3*i+1]+3));M.setColorAt(i,col)}
M.frustumCulled=false;scene.add(M);
const water=new T.Mesh(new T.PlaneGeometry(N*3,N*3),new T.MeshLambertMaterial({color:0x2a6fd0,transparent:true,opacity:.7}));
water.rotation.x=-Math.PI/2;water.position.set(N/2,SEA+.4,N/2);scene.add(water);
// ديناصورات
const box=(w,h,d,c,x,y,z,g)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);g.add(m)};
function mk(k){const g=new T.Group();
 if(k==0){box(.9,.9,1.1,0xb08a5a,0,.9,0,g);box(.5,.5,.5,0x8a6a40,0,1.55,.65,g);box(.25,.2,.4,0xe0a030,0,1.5,1.05,g);box(.15,.6,.15,0xd0a040,.2,.3,0,g);box(.15,.6,.15,0xd0a040,-.2,.3,0,g)}
 else if(k==1){box(.8,.9,1.8,0x4a8a3a,0,1.3,0,g);box(.82,.2,1.2,0xe07a28,0,1.6,0,g);box(.6,.6,.9,0x3f7a30,0,1.8,1.2,g);box(.4,.4,1.6,0x3f7a30,0,1.3,-1.5,g);box(.3,.9,.3,0x356a28,.3,.45,0,g);box(.3,.9,.3,0x356a28,-.3,.45,0,g)}
 else{[[.9,1.6],[-.9,1.6],[.9,-1.6],[-.9,-1.6]].forEach(l=>box(.8,2.6,.8,0x6b7a8a,l[0],1.3,l[1],g));box(2.4,2,4.4,0x7d8c9c,0,3.6,0,g);box(.9,3.6,.9,0x7d8c9c,0,5.5,2.3,g);box(1.2,1,1.6,0x6b7a8a,0,7.5,2.9,g);box(.9,.9,3,0x7d8c9c,0,3.4,-3.5,g)}
 return g}
const D=[];[[0,6],[1,5],[2,3]].forEach(([k,c])=>{for(let j=0;j<c;j++){let x,z,t=0;do{x=2+Math.floor(Math.random()*(N-4));z=2+Math.floor(Math.random()*(N-4));t++}while(t<60&&(H[idx(x,z)]<=SEA+1||K[idx(x,z)]||B[idx(x,z)]==5));
 const g=mk(k);g.position.set(x,H[idx(x,z)]+.5,z);scene.add(g);D.push({g,k,sp:[2.2,4,1.5][k],a:Math.random()*6.28,t:0,mv:0,ph:0})}});
// صوت
let ac,master,nbuf,windG;
function initAudio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);
 nbuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const w=ac.createBufferSource();w.buffer=nbuf;w.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=450;windG=ac.createGain();windG.gain.value=.06;w.connect(f);f.connect(windG);windG.connect(master);w.start()}catch(e){ac=null}}
function tone(f0,f1,d,type,v){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start();o.stop(t+d)}
function nb(d,f,v){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;fl.type='bandpass';fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+d)}
// لاعب وفيزياء
const R=.3,STEP=1.05,WL=SEA+.4;
const top=(x,z)=>{const ix=Math.round(x),iz=Math.round(z);if(ix<1||iz<1||ix>=N-1||iz>=N-1)return 99;const i=idx(ix,iz);return K[i]?99:H[i]+.5};
const gh=(x,z)=>Math.max(top(x-R,z-R),top(x+R,z-R),top(x-R,z+R),top(x+R,z+R));
let px=N/2,pz=N/2;{let best=1e9;for(let x=8;x<N-8;x++)for(let z=8;z<N-8;z++){const i=idx(x,z);if(H[i]>SEA+1&&B[i]==0&&!K[i]){const d=Math.hypot(x-N/2,z-N/2);if(d<best){best=d;px=x;pz=z}}}}
const SX=px,SZ=pz;
let py=H[idx(px,pz)]+.5,vx=0,vy=0,vz=0,grounded=true,yaw=0,pitch=0,ey=py+1.7,locked=false,drag=false,started=false,tired=false;
const S={hp:100,food:100,water:100,st:100,o2:20};
let atk=0,act=0,cd=0,cd2=0,mt=0,dead=0,ride=null,wood=0,dmg=12,rr=0,cr=0,mute=false;
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='Space')e.preventDefault();if(e.code=='KeyE')act=1;if(e.code=='KeyF')atk=1;if(e.code=='KeyR')rr=1;if(e.code=='KeyC')cr=1;if(e.code=='KeyM'&&master)master.gain.value=(mute=!mute)?0:.6});addEventListener('keyup',e=>keys[e.code]=0);
const ov=document.getElementById('ov'),go=document.getElementById('go'),hud=document.getElementById('hud'),msgEl=document.getElementById('msg'),bars=[...document.querySelectorAll('#bars i')];
const msg=t=>{msgEl.textContent=t;mt=3};
function lock(){try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
go.onclick=()=>{initAudio();started=true;ov.style.display='none';lock()};
cv.addEventListener('click',()=>{if(started&&!locked)lock()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(!locked&&started){go.textContent='متابعة';ov.style.display='flex'}});
cv.addEventListener('mousedown',()=>{drag=true;if(locked)atk=1});addEventListener('mouseup',()=>drag=false);
addEventListener('mousemove',e=>{if(locked||drag){yaw-=e.movementX*.0025;pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.0025))}});
function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const HP0=[20,60,400],MEAT=[35,45,80],NM=['دودو','رابتور','براكيوصور'],RQ=[];
function spawnD(k){let x,z,t=0;do{x=2+Math.floor(Math.random()*(N-4));z=2+Math.floor(Math.random()*(N-4));t++}while(t<60&&(H[idx(x,z)]<=SEA+1||K[idx(x,z)]||B[idx(x,z)]==5||Math.hypot(x-px,z-pz)<25));
 const g=mk(k);g.position.set(x,H[idx(x,z)]+.5,z);scene.add(g);D.push({g,k,sp:[2.2,4,1.5][k],a:Math.random()*6.28,t:0,mv:0,ph:0,hp:HP0[k],bt:0,fast:0})}
D.forEach(d=>{d.hp=HP0[d.k];d.bt=0;d.fast=0});
const kill=d=>{scene.remove(d.g);D.splice(D.indexOf(d),1);S.food=Math.min(100,S.food+MEAT[d.k]);RQ.push([40,d.k]);msg('أكلتَ لحم '+NM[d.k]);tone(200,80,.3,'sine',.3)};
function useE(){
 for(const d of D){if(d.ko&&Math.hypot(d.g.position.x-px,d.g.position.z-pz)<3.5){d.tm=(d.tm||0)+34;cd=.5;nb(.2,700,.3);if(d.tm>=100){d.own=1;d.ko=0;d.g.rotation.z=0;msg('تم ترويض '+NM[d.k]+'! اضغط R للركوب')}else msg('ترويض '+NM[d.k]+' '+d.tm+'%');return true}}
 for(const dd of[1.5,2.5]){const ix=Math.round(px-Math.sin(yaw)*dd),iz=Math.round(pz-Math.cos(yaw)*dd);if(ix>0&&iz>0&&ix<N&&iz<N&&K[idx(ix,iz)]){wood++;cd=.6;nb(.12,300,.35);msg('جمعتَ موارد ('+wood+') — C لصنع رمح');return true}}
 return false}
const dayC=new T.Color(0x8fd0f0),nightC=new T.Color(0x070b1c),duskC=new T.Color(0xff8a55);
let last=performance.now(),tod=.3,walk=0,roarT=6,birdT=4;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(started){tod=(tod+dt/300)%1;mt-=dt;if(mt<=0)msgEl.textContent='';cd-=dt;cd2-=dt;
  const ci=idx(Math.round(px),Math.round(pz));
  if(dead>0){dead-=dt;if(dead<=0){px=SX;pz=SZ;py=H[idx(px,pz)]+.5;vx=vy=vz=0;S.hp=S.food=S.water=S.st=100;S.o2=20;ey=py+1.7;msg('عدتَ إلى الحياة')}}
  else{
   const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),moving=!!(f||s);
   const swim=WL-py>.9,wading=py<WL;
   if(S.st<=0)tired=true;else if(S.st>20)tired=false;
   const run=(keys.ShiftLeft||keys.ShiftRight)&&moving&&!tired&&grounded;
   const sp=(run?9:5)*(swim?.55:wading?.75:1)*(ride?[1.2,1.9,1.1][ride.k]:1);let tx=0,tz=0;
   if(moving){const l=Math.hypot(f,s);tx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)/l*sp;tz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)/l*sp}
   const ac2=Math.min(1,(grounded||swim?12:2.5)*dt);vx+=(tx-vx)*ac2;vz+=(tz-vz)*ac2;
   const nx=px+vx*dt;if(gh(nx,pz)-py<=STEP)px=nx;else vx=0;
   const nz=pz+vz*dt;if(gh(px,nz)-py<=STEP)pz=nz;else vz=0;
   walk+=Math.hypot(vx,vz)*dt;if(grounded&&walk>(run?2.6:1.9)){walk=0;nb(.09,wading?250:STEPF[B[ci]],.2)}
   if(swim){vy+=((keys.Space?3.2:-1.2)-vy)*Math.min(1,6*dt)}else{vy-=24*dt;if(keys.Space&&grounded){vy=8.2;grounded=false}}
   py+=vy*dt;const gt=gh(px,pz);
   if(py<=gt){if(vy<-13&&!wading){const dm=(-vy-13)*7;S.hp-=dm;nb(.2,300,.5);msg('سقوط! -'+Math.round(dm))}py=gt;vy=0;grounded=true}else grounded=false;
   if(run)S.st-=18*dt;else S.st=Math.min(100,S.st+(moving?8:20)*dt);
   S.food=Math.max(0,S.food-.25*dt);S.water=Math.max(0,S.water-.35*dt);
   if(S.food<=0||S.water<=0)S.hp-=1.5*dt;else if(S.food>50&&S.water>50)S.hp=Math.min(100,S.hp+1.5*dt);
   if(py+1.7<WL){S.o2-=dt;if(S.o2<=0)S.hp-=8*dt}else S.o2=Math.min(20,S.o2+8*dt);
   if(act){act=0;if(cd<=0&&!useE()){let w=wading;for(const d of[1.5,2.5]){const ix=Math.round(px-Math.sin(yaw)*d),iz=Math.round(pz-Math.cos(yaw)*d);if(ix>0&&iz>0&&ix<N&&iz<N&&H[idx(ix,iz)]<SEA)w=true}
    if(w){S.water=Math.min(100,S.water+30);nb(.35,900,.3);msg('شربت ماءً');cd=.7}}}
   if(atk){atk=0;if(cd2<=0){cd2=.5;let bd=null,bq=3.8;for(const d of D){if(d.own)continue;const q=Math.hypot(d.g.position.x-px,d.g.position.z-pz),dot=(-Math.sin(yaw)*(d.g.position.x-px)-Math.cos(yaw)*(d.g.position.z-pz))/(q||1);if(q<bq&&dot>.3){bq=q;bd=d}}
    if(bd){nb(.1,1800,.35);bd.t=.01;if(bd.ko)kill(bd);else{bd.hp-=dmg;if(bd.hp<=HP0[bd.k]*.3){bd.ko=25;bd.hp=HP0[bd.k]*.3;bd.tm=0;msg(NM[bd.k]+' فقد الوعي: E للترويض أو F لقتله')}}}else nb(.08,400,.15)}}
   if(cr){cr=0;if(dmg<28&&wood>=5){wood-=5;dmg=28;msg('صنعتَ رمحًا! ضرر أعلى');tone(500,900,.15,'triangle',.25)}else msg(dmg>=28?'لديك رمح بالفعل':'تحتاج 5 موارد لصنع رمح')}
   if(rr){rr=0;if(ride){ride=null;msg('نزلتَ')}else{let bd=null,bq=4;for(const d of D)if(d.own){const q=Math.hypot(d.g.position.x-px,d.g.position.z-pz);if(q<bq){bq=q;bd=d}}if(bd){ride=bd;msg('ركبتَ '+NM[bd.k])}else msg('رَوِّض ديناصورًا أولًا ثم اقترب منه واضغط R')}}
   if(S.hp<=0){ride=null;dead=2.5;msg('متّ! ستعود بعد لحظات');tone(300,40,1.2,'sawtooth',.4)}}
  if(ride){ride.g.position.set(px,py,pz);ride.g.rotation.y=yaw+Math.PI}ey+=(py+(ride?[1.5,2.6,8][ride.k]:1.7)-ey)*Math.min(1,dt*14);cam.position.set(px,ey,pz);cam.rotation.set(pitch,yaw,0,'YXZ');
  const a=(tod-.25)*Math.PI*2,sh=Math.sin(a),day=Math.min(1,Math.max(0,(sh+.12)/.4)),dusk=Math.max(0,1-Math.abs(sh)*5)*.6;
  sky.copy(nightC).lerp(dayC,day).lerp(duskC,dusk);scene.fog.color.copy(sky);
  sun.position.set(Math.cos(a)*100,sh*100+5,40);sun.intensity=day*.85;amb.intensity=.28+day*.5;amb.color.setHex(day>.5?0xffffff:0x8899cc);
  if(windG)windG.gain.value=.04+Math.min(.12,Math.max(0,(py-8)/150))+(B[ci]==2?.03:0);
  roarT-=dt;if(roarT<=0){roarT=6+Math.random()*10;let bd=40,bk=-1;for(const d of D){const q=Math.hypot(d.g.position.x-px,d.g.position.z-pz);if(q<bd){bd=q;bk=d.k}}
   if(bk>=0){const v=.35*(1-bd/40);if(bk==0)tone(600,900,.25,'square',v*.5);else if(bk==1)tone(420,180,.6,'sawtooth',v);else tone(95,55,1.5,'sawtooth',v*1.3)}}
  birdT-=dt;if(birdT<=0){birdT=3+Math.random()*6;if(day>.3&&(B[ci]==0||B[ci]==3)){tone(2500,3300,.09,'sine',.07);setTimeout(()=>tone(3000,2400,.1,'sine',.06),130)}}
  for(let i=RQ.length-1;i>=0;i--){RQ[i][0]-=dt;if(RQ[i][0]<=0){spawnD(RQ[i][1]);RQ.splice(i,1)}}
  [S.hp,S.food,S.water,S.st].forEach((v,i)=>bars[i].style.width=Math.max(0,v)+'%');
  hud.textContent=(py<WL?'مياه':NAMES[B[ci]])+' · '+String(Math.floor(tod*24)%24).padStart(2,'0')+':'+String(Math.floor(tod*1440)%60).padStart(2,'0')+' · موارد: '+wood+(dmg>=28?' · رمح':'')+(ride?' · تركب '+NM[ride.k]:'')}
 for(const d of D){if(d===ride)continue;if(d.ko){d.ko-=dt;d.g.rotation.z=1.4;if(d.ko<=0){d.ko=0;d.hp=HP0[d.k]*.6;d.g.rotation.z=0}continue}d.t-=dt;d.bt-=dt;const p=d.g.position,dx=px-p.x,dz=pz-p.z,dist=Math.hypot(dx,dz);d.fast=0;
  if(started&&dead<=0){
   if(d.own){if(dist>5){d.a=Math.atan2(dx,dz);d.mv=1;d.t=.3;d.fast=dist>12?1:0}else{d.mv=0;d.t=.3}}
   else if(d.k==1&&dist<16){d.a=Math.atan2(dx,dz);d.mv=1;d.t=.3;d.fast=1;if(dist<1.9&&d.bt<=0){d.bt=1.2;S.hp-=8;nb(.15,500,.4);tone(300,120,.2,'sawtooth',.25);msg('هاجمك رابتور!')}}
   else if(d.k==0&&dist<9){d.a=Math.atan2(-dx,-dz);d.mv=1;d.t=.5;d.fast=1}}
  if(d.t<=0){d.a=Math.random()*6.28;d.t=2+Math.random()*5;d.mv=Math.random()>.3}
  if(d.k==1&&d.fast&&dist<1.6){d.mv=0;d.g.rotation.y=d.a}
  if(d.mv){const spd=d.sp*(d.fast?(d.k==1?1.7:2):1),nx=p.x+Math.sin(d.a)*spd*dt,nz=p.z+Math.cos(d.a)*spd*dt,ix=Math.round(nx),iz=Math.round(nz);
   if(ix>1&&iz>1&&ix<N-2&&iz<N-2){const i=idx(ix,iz);if(!K[i]&&H[i]>SEA&&Math.abs(H[i]+.5-p.y)<=1.1){p.x=nx;p.z=nz;d.g.rotation.y=d.a;d.ph+=dt*spd*2}else d.t=0}else d.t=0}
  const gy=H[idx(Math.round(p.x),Math.round(p.z))]+.5;p.y+=(gy-p.y)*Math.min(1,dt*8);d.g.rotation.z=Math.sin(d.ph)*.04}
 renderer.render(scene,cam)}
requestAnimationFrame(frame);
})();
