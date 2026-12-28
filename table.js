{
const $=i=>document.getElementById(i);
const table=$('table'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const defs=[['Gatiya','gatiya.html','Gatiya','#262b28','#000','#fff'],['VR','closing-time/index.html','Closing Time','#e0262d','#8f0d13','#fff'],['eLearn','elearning/index.html','the eLearning platform','#ffd84a','#d19a05','#2b2000'],['DJ','dj/index.html','the DJ app','#2f6fe0','#123a8c','#fff'],['Reviews','reviews/index.html','the film review model','#ffa9c4','#dd6a90','#3a0a1c'],['Trends','trends.html','the trend project','#1b7a50','#043820','#fff'],['Photos','play/filters/index.html','the photo filters','#9a5528','#56290d','#fff'],['Snooker','snooker/index.html','Snooker','#e0262d','#8f0d13','#fff']];
let W,H,R,pockets=[],balls=[],raf=0,drag=null,moved=false;
const make=(tag,d)=>{const e=document.createElement(tag);e.className='ball';e.draggable=false;['c','d','t'].forEach((k,i)=>e.style.setProperty('--'+k,d[i]));table.append(e);return e};
const cue={el:make('button',['#fff','#c9cdbf','#222']),x:0,y:0,vx:0,vy:0};
cue.el.id='cue';cue.el.type='button';cue.el.setAttribute('aria-label','White ball. Press Enter to play a shot.');
balls=[cue,...defs.map(d=>{const el=make('a',d.slice(3));el.href=d[1];el.textContent=d[0];return{el,d,x:0,y:0,vx:0,vy:0}})];
const holes=[...Array(6)].map(()=>{const e=document.createElement('span');e.className='hole';table.prepend(e);return e});
const place=b=>b.el.style.transform=`translate(${b.x-R}px,${b.y-R}px)`;

const setup=()=>{
  W=table.clientWidth;H=table.clientHeight;R=Math.max(29,Math.min(38,W/16));
  const wide=W>=H,pr=R*1.12,m=pr*.55;
  pockets=[[m,m],[W-m,m],[m,H-m],[W-m,H-m],...(wide?[[W/2,m*.3],[W/2,H-m*.3]]:[[m*.3,H/2],[W-m*.3,H/2]])];
  holes.forEach((e,i)=>{e.style.cssText=`left:${pockets[i][0]}px;top:${pockets[i][1]}px;width:${pr*2}px;height:${pr*2}px`});
  $('marks').setAttribute('d',wide?`M${W*.24} 7V${H-7}M${W*.24} ${H/2-H*.17}a${H*.17} ${H*.17} 0 0 0 0 ${H*.34}`:`M7 ${H*.78}H${W-7}M${W/2-W*.17} ${H*.78}a${W*.17} ${W*.17} 0 0 0 ${W*.34} 0`);
  // rack of 8: columns of 1, 2, 3, 2
  const spots=[];[1,2,3,2].forEach((n,c)=>{for(let i=0;i<n;i++)spots.push([c*R*1.8,(i-(n-1)/2)*R*2.08])});
  const base=wide?W*.5:H*.56;
  balls.forEach((b,i)=>{b.vx=b.vy=0;b.el.style.width=b.el.style.height=R*2+'px';
    if(!i){b.x=wide?W*.17:W/2;b.y=wide?H/2:H*.84}
    else{const[s,t]=spots[i-1];b.x=wide?base+s:W/2+t;b.y=wide?H/2+t:base-s}
    b.hx=b.x;b.hy=b.y;place(b)});
};
const free=(x,y,self)=>balls.every(b=>b===self||Math.hypot(b.x-x,b.y-y)>R*2+1);
const respot=b=>{b.vx=b.vy=0;let x=b.hx,y=b.hy;for(let i=0;i<300&&!free(x,y,b);i++){x=R*2.6+Math.random()*(W-R*5.2);y=R*2.6+Math.random()*(H-R*5.2)}b.x=x;b.y=y};
const potted=b=>{respot(b);const s=$('say');
  if(b===cue){s.textContent='You potted the white. It’s back on the table.';return}
  s.textContent='Nice shot. You potted ';const a=document.createElement('a');a.href=b.d[1];a.textContent=b.d[2];s.append(a,'.')};
const step=()=>{
  for(const b of balls){
    b.x+=b.vx/4;b.y+=b.vy/4;
    if(pockets.some(p=>Math.hypot(b.x-p[0],b.y-p[1])<R*1.05)){potted(b);continue}
    const g=R+7;
    if(b.x<g){b.x=g;b.vx=Math.abs(b.vx)*.8}if(b.x>W-g){b.x=W-g;b.vx=-Math.abs(b.vx)*.8}
    if(b.y<g){b.y=g;b.vy=Math.abs(b.vy)*.8}if(b.y>H-g){b.y=H-g;b.vy=-Math.abs(b.vy)*.8}
  }
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
    const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
    if(d>=R*2)continue;
    const nx=dx/d,ny=dy/d,o=(R*2-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;
    const v=((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.96;if(v>0){a.vx-=v*nx;a.vy-=v*ny;b.vx+=v*nx;b.vy+=v*ny}
  }
};
let last=0,acc=0;
const loop=t=>{
  acc+=Math.min(50,t-last);last=t;
  while(acc>=16){acc-=16;for(let i=0;i<4;i++)step();for(const b of balls){b.vx*=.984;b.vy*=.984;if(Math.hypot(b.vx,b.vy)<.09)b.vx=b.vy=0}}
  balls.forEach(place);
  raf=balls.some(b=>b.vx||b.vy)?requestAnimationFrame(loop):0;
};
const shoot=(dx,dy)=>{const p=Math.hypot(dx,dy);if(p<8)return;const v=Math.min(30,p*.17);cue.vx=dx/p*v;cue.vy=dy/p*v;
  if(still){for(let k=0;k<900;k++){step();if(k%4===3)for(const b of balls){b.vx*=.984;b.vy*=.984}}balls.forEach(b=>{b.vx=b.vy=0;place(b)});return}
  if(!raf){last=performance.now();acc=0;raf=requestAnimationFrame(loop)}};
const line=(e,a)=>['x1','y1','x2','y2'].forEach((k,i)=>e.setAttribute(k,a[i]));
const clear=()=>{line($('aim'),[0,0,0,0]);line($('stick'),[-20,-20,-20,-20])};
cue.el.onpointerdown=e=>{if(raf)return;drag=[e.clientX,e.clientY];cue.el.setPointerCapture(e.pointerId)};
cue.el.onpointermove=e=>{if(!drag)return;const dx=drag[0]-e.clientX,dy=drag[1]-e.clientY,p=Math.hypot(dx,dy);if(p<8)return clear();
  const x=dx/p,y=dy/p,g=R+6+Math.min(p,170)*.4;
  line($('aim'),[cue.x+x*R,cue.y+y*R,cue.x+x*(R+70+p),cue.y+y*(R+70+p)]);line($('stick'),[cue.x-x*g,cue.y-y*g,cue.x-x*(g+150),cue.y-y*(g+150)])};
cue.el.onpointerup=e=>{if(!drag)return;const d=drag;drag=null;clear();shoot(d[0]-e.clientX,d[1]-e.clientY)};
cue.el.onpointercancel=()=>{drag=null;clear()};
cue.el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!raf){e.preventDefault();const b=balls[1+Math.floor(Math.random()*defs.length)];const p=Math.hypot(b.x-cue.x,b.y-cue.y)||1;shoot((b.x-cue.x)/p*150,(b.y-cue.y)/p*150)}};
$('rack').onclick=()=>{setup();$('say').textContent='Racked. Pull back the white ball and let go, or click any ball to open the project.'};
clear();setup();
let w0=table.clientWidth;const sizeWatch=new ResizeObserver(()=>{if(table.clientWidth!==w0){w0=table.clientWidth;setup()}});sizeWatch.observe(table);
}
