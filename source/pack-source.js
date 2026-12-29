import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],R=new T.WebGLRenderer({alpha:true,antialias:true}),C=R.domElement,S=new T.Scene(),cam=new T.PerspectiveCamera(25,1,.1,100),pi=Math.PI
document.body.prepend(C)
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture
S.environmentIntensity=.48
function light(x,y,z,p,c){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);S.add(l)}
light(-4,6,4,2.3,0xfffafa);light(4,1,1,1.35,0xdce6ff);light(-2,4,-4,3,0xffffff)
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mat(color,metalness=0,roughness=.65,extra={}){return new T.MeshStandardMaterial({color,metalness,roughness,...extra})}
function mesh(p,geo,m,x,y,z){let a=new T.Mesh(geo,m);p.add(a);a.position.set(x,y,z);return a}
function box(p,m,x,y,z,w,h,d,r=.03,b=.025){
 r=Math.min(r,w*.49,h*.49);b=Math.min(b,r*.85,d*.49)
 let a=w/2-b,f=h/2-b,t=r-b,s=new T.Shape()
 s.moveTo(-a+t,-f);s.lineTo(a-t,-f);s.absarc(a-t,-f+t,t,-pi/2,0);s.absarc(a-t,f-t,t,0,pi/2);s.absarc(-a+t,f-t,t,pi/2,pi);s.absarc(-a+t,-f+t,t,pi,1.5*pi)
 return mesh(p,new T.ExtrudeGeometry(s,{depth:d-2*b,bevelSegments:3,bevelSize:b,bevelThickness:b,curveSegments:4}),m,x,y,z-d/2+b)}
function cyl(p,m,x,y,z,r,h,vertical=true,r2=r){let a=mesh(p,new T.CylinderGeometry(r,r2,h,48),m,x,y,z);if(!vertical)a.rotation.x=pi/2;return a}
function tube(p,m,r,points){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),Math.max(28,points.length*2),r,8),m,0,0,0)}
function fabric(color,n=1){
 let data=new Uint8Array(256*256*4)
 for(let i=0;i<65536;i++){let x=i%256,y=i>>8,v=145+Math.random()*65+38*Math.sin(x*pi/2)+31*Math.sin(y*pi/2+pi*Math.floor(x/4));data.set([v,v,v,255],i*4)}
 let map=new T.DataTexture(data,256,256);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(n,n);map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true
 return mat(color,0,.84,{map,bumpMap:map,bumpScale:.002})}
const nylon=fabric(0x25272a,.55),band=fabric(0x303135,.8),dark=mat(0x101114,.1,.59),edge=mat(0x292a2d,.15,.52),steel=mat(0xbabcc0,.8,.32),gun=mat(0x48494c,.8,.37),orange=mat(0xff6015,.25,.43),ink=mat(0x070708),white=mat(0xeeeeec,.08,.25),paper=mat(0xcfc5ae)
function label(p,x,y,z,w,h,draw){let c=document.createElement('canvas');c.width=768;c.height=768*h/w;let ctx=c.getContext('2d');ctx.scale(768/400,768/400);draw(ctx);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)}
function shadow(p,x,y,z,w,h){label(p,x,y,z,w,h,c=>{c.fillStyle='#0009';c.filter='blur(29px)';c.fillRect(36,37,328,400*h/w-74)})}
function contour(w,h,r,z){let a=[];for(let j=0;j<4;j++)for(let k=0;k<=10;k++){let t=(j+k/10)*pi/2;a.push([(j===0||j===3?1:-1)*(w/2-r)+r*Math.cos(t),(j<2?1:-1)*(h/2-r)+r*Math.sin(t),z])}return a.flatMap((v,i)=>{let end=a[(i+1)%a.length],n=Math.max(1,Math.ceil(Math.hypot(v[0]-end[0],v[1]-end[1])/.14));return Array.from({length:n},(_,j)=>v.map((u,k)=>u+(end[k]-u)*j/n))}).concat([a[0]])}
function seam(p,y,z,w,x=0){let line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x-w/2,y,z),new T.Vector3(x+w/2,y,z)]),new T.LineDashedMaterial({color:0x565659,dashSize:.041,gapSize:.023}));line.computeLineDistances();p.add(line)}
const root=group(S),base=group(root),hinge=group(base,0,-2.17,0),lid=group(hinge,0,2.17,0)
const shell=fabric(0x38393b,.43),trim=fabric(0x1e1f21,.45),loop=fabric(0x363637,.26),metal=mat(0x222327,.6,.42)
function rim(p,m,w,h,r,z,t){return tube(p,m,t,contour(w,h,r,z))}
function zip(p,w,h,r,z){
 const path=new T.Path(contour(w,h,r,0).map(([x,y])=>new T.Vector2(x,y))),n=Math.round(path.getLength()/.055),teeth=new T.InstancedMesh(new T.BoxGeometry(.113,.038,.07),metal,n),o=new T.Object3D()
 for(let i=0;i<n;i++){let v=path.getPoint(i/n),d=path.getTangent(i/n);o.position.set(v.x,v.y,z);o.rotation.z=d.angle()+pi/2;o.updateMatrix();teeth.setMatrixAt(i,o.matrix)}p.add(teeth)
}
function pull(p,x,y,z,tilt){
 let g=group(p,x,y,z);g.rotation.z=tilt
 box(g,metal,0,0,0,.38,.22,.155,.085)
 tube(g,gun,.043,[[-.12,0,.075],[-.1,-.02,.19],[.08,-.02,.18],[.12,0,.075]])
 tube(g,ink,.039,[[-.04,-.01,.12],[-.055,-.4,.2],[0,-.91,.2],[.055,-.4,.2],[.04,-.01,.12]])
 box(g,dark,0,-.944,.2,.24,.54,.13,.06)
 for(let i=0;i<4;i++)box(g,edge,0,-.81-i*.079,.27,.17,.022,.014)
}
for(let s of [-1,1]){
 let p=s>0?lid:base
 box(p,shell,0,0,s*.735,6.6,4.32,.365,.47,.17)
 rim(p,trim,6.43,4.15,.41,s*.76,.108)
 for(let j=0;j<5;j++)rim(p,nylon,6.37,4.08,.37,s*(.16+.116*j),.134)
 rim(p,edge,6.46,4.17,.42,s*.11,.076)
 zip(p,6.49,4.19,.42,s*.043)
 box(p,trim,0,0,s*.557,6.08,3.79,.1,.26)
}
for(let x of [-1.54,1.54]){
 box(base,band,x,0,-.987,.92,4.19,.22,.09)
 for(let y of [-1.47,0,1.47]){box(base,nylon,x,y,-1.112,1.04,.67,.09);seam(base,y+.26,-1.161,.95,x)}
 cyl(base,metal,x,-1.48,-1.2,.17,.12,false)
}
for(let x of [-.32,.32]){let t=group(base,x,2.16,-.04);t.rotation.z=x>0?1.69:-1.69;pull(t,0,0,0,0)}
box(lid,nylon,0,-.055,.93,6.29,3.98,.2,.34,.09)
rim(lid,trim,6.22,3.9,.31,1.01,.058)
box(lid,dark,0,1.28,1.04,6.05,.295,.06,.105)
for(let j=-1;j<=1;j+=2){
 seam(lid,1.28+j*.207,1.038,5.88)
 let teeth=new T.InstancedMesh(new T.BoxGeometry(.038,.098,.047),gun,105),o=new T.Object3D()
 for(let i=0;i<105;i++){o.position.set(-2.88+i*.055+j*.009,1.28+j*.04,1.08);o.rotation.z=j*.38;o.updateMatrix();teeth.setMatrixAt(i,o.matrix)}lid.add(teeth)
}
pull(lid,-2.64,1.28,1.15,-.21)
box(lid,loop,-.12,-.47,1.06,5.51,2.51,.082,.08)
for(let y of [.698,-1.65])seam(lid,y,1.11,5.36,-.12)
for(let y of [-1.34,-.57,.2])for(let j=0;j<6;j++)box(lid,ink,-2.37+j*.9,y,1.11,.68,.096,.018,.046)
const patch=group(lid,-1.23,-.177,1.15)
box(patch,trim,0,0,0,2.68,1.84,.1,.075)
rim(patch,edge,2.57,1.72,.05,.057,.05)
const logo=new T.TextureLoader().load('mackypack.webp',()=>wake())
mesh(patch,new T.PlaneGeometry(1.85,1.85),new T.MeshBasicMaterial({map:logo,transparent:true,onBeforeCompile:s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor=vec4(.94,.19,.028,texture2D(map,vMapUv).a);')}}),0,0,.064)
const clip=group(lid,2.613,0,1.24)
tube(clip,metal,.061,[[-.273,.63,0],[-.28,1.24,0],[0,1.55,0],[.28,1.24,0],[.273,.63,0]])
box(clip,metal,0,-.22,0,.69,2.865,.145,.098)
box(clip,band,0,-.21,.111,.556,2.56,.15,.12)
for(let j=0;j<57;j++)box(clip,edge,0,.972-j*.043,.19,.5,.016,.013)
box(clip,trim,0,-.075,.201,.548,1.96,.07,.163)
cyl(clip,metal,0,-.729,.255,.215,.113,false);cyl(clip,gun,0,-.729,.313,.183,.025,false)
tube(clip,metal,.073,[[-.18,-1.62,0],[-.18,-1.9,0],[.05,-2.42,0],[.21,-2.31,0],[.21,-1.71,0],[0,-1.58,0],[-.21,-1.64,0]])
tube(clip,gun,.035,[[-.162,-1.914,0],[.059,-2.303,0]])
const modules=[],{kit}=window
function packet(p,x,y,w,h,m,word){
 box(p,m,x,y,.204,w,h,.147,.064)
 label(p,x,y,.282,w*.93,h*.84,c=>{
 c.fillStyle='#0009';c.font='bold 48px Arial';c.textAlign='center';c.fillText(word,200,200*h/w+12,342)
 for(let i=0;i<5;i++)c.fillRect(82+i*57,35,48,6)
 })}
for(let [i,{name,color}] of kit.entries()){
 let g=group(i<2?base:lid,i%2?1.481:-1.481,0,i<2?-.50:.50);if(i>1)g.rotation.x=pi;modules.push(g)
 let accent=mat(color,.13,.5)
 box(g,nylon,0,0,.036,2.86,3.62,.21,.23,.094)
 rim(g,band,2.742,3.49,.19,.186,.097)
 rim(g,accent,2.74,3.48,.19,.263,.036)
 if(i===0){
 packet(g,-.445,.806,1.47,1.37,white,'GAUZE')
 box(g,mat(0xdc3134),-.445,1.109,.297,.34,.113,.016)
 box(g,mat(0xdc3134),-.445,1.109,.297,.113,.34,.016)
 for(let j=0;j<3;j++)box(g,mat(0xd3ab88),.486+j*.25,.717,.208,.218,1.49,.15,.108)
 packet(g,-.535,-.73,1.22,1.292,paper,'WIPES')
 packet(g,.7,-.73,1.024,1.292,mat(0x84aacc),'GLOVES')
 }else if(i===1){
 let f=group(g,-.896,.21,.278)
 cyl(f,dark,0,0,0,.208,2.61);cyl(f,orange,0,.94,0,.245,.524)
 for(let j=0;j<7;j++)cyl(f,gun,0,.708+.044*j,0,.25,.022)
 for(let j=0;j<20;j++)cyl(f,edge,0,-.91+.075*j,0,.215,.034)
 cyl(g,steel,-.262,.66,.28,.082,1.53);cyl(g,orange,-.262,-.596,.28,.235,1.43)
 for(let j=0;j<4;j++)cyl(g,ink,-.262,-.23-j*.25,.28,.238,.13)
 box(g,edge,.696,.962,.269,.958,1.01,.321,.25)
 cyl(g,orange,.694,.976,.445,.28,.031,false)
 label(g,.694,.976,.47,.48,.3,c=>{c.fillStyle='#111';c.font='bold 92px Arial';c.fillText('TAPE',80,159)})
 for(let j=0;j<6;j++)rim(g,band,.89,.21,.096,0,.059).position.set(.688,.16-j*.234,.287)
 }else if(i===2){
 packet(g,-.371,.388,1.602,2.18,paper,'FIELD NOTES')
 for(let j=0;j<4;j++)box(g,edge,-.371,.12-j*.092,.296,1.01,.013,.016)
 cyl(g,steel,.67,.122,.269,.107,2.68);cyl(g,gun,.67,1.127,.269,.13,.698)
 cyl(g,ink,1.035,.02,.31,.153,2.42);cyl(g,white,1.035,.973,.31,.165,.673)
 packet(g,-.39,-1.08,1.61,.643,white,'WET WIPES')
 }else{
 packet(g,-.277,.718,1.806,1.504,mat(0xd4d4cd,.44,.42),'BLANKET')
 packet(g,-.277,-.745,1.805,1.293,mat(0x91ab8c),'PONCHO')
 box(g,orange,.945,.728,.269,.405,1.271,.24,.094)
 box(g,ink,.945,.986,.4,.321,.162,.036)
 tube(g,orange,.039,[[.95,.139,.289],[.711,-.554,.266],[.955,-1.3,.28],[1.19,-.554,.276],[.95,.139,.269]])
 }
 box(g,trim,0,-.943,.51,2.699,1.556,.12,.155,.057)
 box(g,accent,0,-.24,.57,2.674,.117,.056,.048)
 seam(g,-1.586,.58,2.471)
 label(g,0,-.901,.59,2.41,.584,c=>{c.fillStyle=color;c.fillRect(0,8,78,78);c.fillStyle='#141416';c.lineWidth=7;c.beginPath()
 if(i===0){c.fillRect(30,20,17,54);c.fillRect(12,38,54,17)}
 if(i===1){c.moveTo(21,63);c.lineTo(49,35);c.moveTo(41,18);c.arc(53,31,15,-2.3,.64,true)}
 if(i===2){c.strokeRect(21,23,36,48);c.moveTo(31,23);c.lineTo(31,70)}
 if(i===3){c.moveTo(11,69);c.lineTo(39,23);c.lineTo(67,69);c.closePath();c.fillRect(36,39,6,13);c.fillRect(36,56,6,6)}
 c.stroke();c.fillStyle='#fff';c.font='bold 46px Arial';c.fillText(name.toUpperCase(),103,64,292)})
}
let mode=0,tx,ty,target=0,open=0,spread=0,drag,raf,last=0
const tabs=all('nav button'),dots=kit.map(({name},i)=>{
 const el=document.createElement('button');el.textContent='+';el.hidden=true;el.title=name;el.setAttribute('aria-label','See '+name+' contents');el.onclick=()=>detail(i);document.body.append(el);return el
})
function detail(i){parent.postMessage({detail:i},location.origin)}
function view(i){mode=i;tx=i?.14:.205;ty=i?-.137:.41;tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));wake()}
tabs.forEach((b,i)=>b.onclick=()=>view(i))
onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')view((mode+(e.key==='ArrowLeft'?2:1))%3)}
onmessage=e=>{if(e.source===parent&&[0,1,2].includes(e.data.mode))view(e.data.mode)}
C.onpointerdown=e=>{drag=[e.clientX,e.clientY,tx,ty];C.setPointerCapture(e.pointerId)}
C.onpointermove=e=>{if(drag){ty=drag[3]+(e.clientX-drag[0])*.01;tx=Math.max(-1.36,Math.min(1.36,drag[2]+(e.clientY-drag[1])*.008));wake()}}
C.onpointercancel=()=>drag=null
C.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(!mode&&ray.intersectObject(base).length)view(1)
 else if(mode&&Math.cos(ty)>0){let h=ray.intersectObjects(modules)[0];if(h){let obj=h.object;while(obj&&!modules.includes(obj))obj=obj.parent;if(obj)detail(modules.indexOf(obj))}}
 }drag=null}
function wake(){if(!raf)raf=requestAnimationFrame(draw)}
function resize(){R.setPixelRatio(Math.min(1.75,devicePixelRatio));R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();last=0;wake()}
function draw(now){
 raf=0
 const f=!last||matchMedia('(prefers-reduced-motion: reduce)').matches?1:1-Math.exp(-(now-last)/103);last=now
 function mix(a,b){if(Math.abs(a-b)<.0005)return b;wake();return a+(b-a)*f}
 open=mix(open,mode?1:0);spread=mix(spread,mode===2?1:0)
 root.rotation.order='YXZ';root.rotation.x=mix(root.rotation.x,tx);root.rotation.y=mix(root.rotation.y,ty);root.rotation.z=mix(root.rotation.z,mode?0:.076)
 hinge.rotation.x=open*pi
 base.position.y=2.17*open;base.position.z=-.11+spread*-7
 const wide=cam.aspect>1.32
 modules.forEach((g,i)=>{
 let x=i%2?1.481:-1.481,y=0
 if(wide){x+=((i-1.5)*3.18-x)*spread;y=spread*-2.17}
 else{x*=1+.12*spread;y=spread*-.22}
 g.position.set(x,y,(i<2?1:-1)*(-.5+spread*7))
 })
 base.children.forEach(p=>{if(p!==hinge&&!modules.includes(p))p.visible=spread<.98})
 lid.children.forEach(p=>{if(!modules.includes(p))p.visible=spread<.98})
 let size=mode===0?Math.max(7.35,8.78/cam.aspect):mode===1?Math.max(12.38,8.13/cam.aspect):wide?Math.max(6.9,14/cam.aspect):Math.max(11.4,7.87/cam.aspect)
 target=mix(target,size)
 cam.position.z=target/(2*Math.tan(12.5*pi/180));cam.updateMatrixWorld()
 root.position.y=target*.012;root.updateMatrixWorld()
 dots.forEach((el,i)=>{
 el.hidden=open<.997||Math.cos(ty)*Math.cos(tx)<.35||spread>.002&&spread<.998
 if(!el.hidden){let v=modules[i].localToWorld(new T.Vector3(.89,1.23,.56)).project(cam);el.style.left=(1+v.x)*50+'%';el.style.top=(1-v.y)*50+'%'}
 })
 R.render(S,cam)
}
function shoot(){
 const world=new T.Scene();world.environment=S.environment;world.environmentIntensity=S.environmentIntensity
 S.children.filter(l=>l.isLight).forEach(l=>world.add(l.clone()))
 const camera=cam.clone();camera.aspect=1;camera.updateProjectionMatrix()
 let n=4
 function next(){
 if(n<0)return
 let i=n--,model=(i===4?base:modules[i]).clone()
 if(i===4){model.children[0].rotation.x=0;model.traverse(o=>o.visible=true)}
 model.position.set(0,0,0);model.rotation.set(.18,i===4?-.36:-.21,i===4?-.09:.055)
 world.add(model);camera.position.z=(i===4?8.97:4.82)/(2*Math.tan(12.5*pi/180))
 let size=R.getSize(new T.Vector2()),ratio=R.getPixelRatio()
 R.setPixelRatio(1);R.setSize(620,620,false);R.render(world,camera)
 parent.postMessage({shot:i,src:C.toDataURL('image/png')},location.origin)
 world.remove(model);R.setPixelRatio(ratio);R.setSize(size.x,size.y);R.render(S,cam)
 setTimeout(next,125)}
 next()
}
view(0);onresize=resize;resize()
let timer=setInterval(()=>{if(last&&logo.image){clearInterval(timer);shoot()}},250)
