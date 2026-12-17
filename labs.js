// Qadam Math — small interactive labs shown inside each lesson.
const T=(en,ru,kz)=>({en,ru,kz});
let LG='en';
const tr=o=>typeof o==='string'?o:(o[LG]??o.en);
const NS='http://www.w3.org/2000/svg';

// ---------- number formatting ----------
function fmt(x,dp=2){if(!isFinite(x))return '—';let r=Math.round(x*10**dp)/10**dp;if(Math.abs(r)<1e-12)r=0;
  let s=Number.isInteger(r)?String(r):r.toFixed(dp).replace(/0+$/,'').replace(/\.$/,'');
  if(LG!=='en')s=s.replace('.',',');return s.replace('-','−')}
const sg=v=>v<0?` − ${fmt(-v)}`:` + ${fmt(v)}`;          // " + 3" / " − 3"
const sgz=v=>Math.abs(v)<1e-12?'':sg(v);
const par=v=>v<0?`(${fmt(v)})`:fmt(v);
const Pt=(n,p)=>`${n}(${fmt(p[0])}; ${fmt(p[1])})`;
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
const fact=n=>{let r=1;for(let i=2;i<=n;i++)r*=i;return r};
const C=(n,k)=>k<0||k>n?0:Math.round(fact(n)/(fact(k)*fact(n-k)));

// ---------- shared words ----------
const W={lab:T('Lab · try it','Лаба · попробуй сам','Зертхана · өзің байқап көр'),
  play:T('▶ Play','▶ Показать','▶ Көрсету'),fx:T('Formula','Формула','Формула'),you:T('With your numbers','С твоими числами','Сенің сандарыңмен'),
  check:T('Check','Проверка','Тексеру'),yes:T('yes','да','иә'),no:T('no','нет','жоқ')};

// ---------- DOM / SVG helpers ----------
const S=(tag,a,p)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const pts=P=>P.map(([x,y])=>`${x},${-y}`).join(' ');
const poly=(g,P,cls)=>S('polygon',{points:pts(P),class:cls},g);
const line=(g,a,b,cls)=>S('line',{x1:a[0],y1:-a[1],x2:b[0],y2:-b[1],class:cls},g);
const dot=(g,p,cls,r)=>S('circle',{cx:p[0],cy:-p[1],r,class:cls},g);
const txt=(g,p,s,cls='',anchor='start')=>{const e=S('text',{x:p[0],y:-p[1],class:cls,'text-anchor':anchor},g);e.textContent=s;return e};
function handle(g,p,k,cls,u,label){dot(g,p,cls,.2*u);
  S('circle',{cx:p[0],cy:-p[1],r:.6*u,class:'hit','data-k':k,'data-x':p[0],'data-y':p[1],tabindex:0,role:'button','aria-label':`${label||k} (${fmt(p[0])}; ${fmt(p[1])})`},g)}
function arrow(g,a,b,cls,u){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<1e-6)return;
  const h=Math.min(.5*u,L*.45),ux=dx/L,uy=dy/L,base=[b[0]-ux*h,b[1]-uy*h];line(g,a,base,cls);
  poly(g,[b,[base[0]-uy*h*.5,base[1]+ux*h*.5],[base[0]+uy*h*.5,base[1]-ux*h*.5]],cls+' ah')}
function plane(fig,R,step=1,every=R>6?2:1){const u=R/8;fig.innerHTML='';
  const svg=S('svg',{viewBox:`${-R} ${-R} ${2*R} ${2*R}`,style:`--tw:${.12*u}px;font-size:${.58*u}px`},fig);svg.dataset.r=R;
  const g=S('g',{class:'bg'},svg);
  for(let i=Math.ceil(-R/step);i*step<=R+1e-9;i++){const v=+(i*step).toFixed(6);if(!v)continue;
    S('line',{x1:v,y1:-R,x2:v,y2:R,class:'g0'},g);S('line',{x1:-R,y1:v,x2:R,y2:v,class:'g0'},g)}
  S('line',{x1:-R,y1:0,x2:R,y2:0,class:'ax'},g);S('line',{x1:0,y1:-R,x2:0,y2:R,class:'ax'},g);
  for(let i=Math.ceil(-R/every);i*every<R-1e-9;i++){const v=+(i*every).toFixed(6);if(!v||Math.abs(v)>=R-1e-9)continue;
    txt(g,[v,-.75*u],fmt(v),'tk','middle');txt(g,[-.25*u,v-.2*u],fmt(v),'tk','end')}
  txt(g,[R-.35*u,.3*u],'x','tk','end');txt(g,[.3*u,R-.75*u],'y','tk');txt(g,[-.25*u,-.75*u],'O','tk','end');
  return svg}
function chart(fig,w=420,h=250){fig.innerHTML='';return S('svg',{viewBox:`0 0 ${w} ${h}`,class:'chart',style:'--tw:3px;font-size:12px'},fig)}
function drag(svg,on,snap=1){const R=+svg.dataset.r;let key=null;
  const pt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [p.x,-p.y]};
  const fix=([x,y])=>{if(snap){x=Math.round(x/snap)*snap;y=Math.round(y/snap)*snap}return [Math.max(-R,Math.min(R,x)),Math.max(-R,Math.min(R,y))]};
  svg.addEventListener('pointerdown',e=>{const k=e.target.dataset?.k;if(k==null)return;key=k;svg.setPointerCapture(e.pointerId);svg.classList.add('dragging');e.preventDefault()});
  svg.addEventListener('pointermove',e=>{if(key!=null)on(key,...fix(pt(e)))});
  const end=()=>{key=null;svg.classList.remove('dragging')};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  svg.addEventListener('keydown',e=>{const k=e.target.dataset?.k;if(k==null)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d)return;
    e.preventDefault();const s=snap||.25;on(k,...fix([+e.target.dataset.x+d[0]*s,+e.target.dataset.y+d[1]*s]));svg.querySelector(`[data-k="${k}"]`)?.focus()})}
// controls
function seg(ctl,label,opts,val,on){const d=document.createElement('div');d.className='cgrp';
  d.innerHTML=(label?`<span class="clab">${label}</span>`:'')+`<div class="lseg">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(v)===String(val)}">${tr(l)}</button>`).join('')}</div>`;
  const bs=[...d.querySelectorAll('button')];bs.forEach(b=>b.addEventListener('click',()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.v)}));
  ctl.appendChild(d);return {set(v){bs.forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===String(v)))}}}
function slider(ctl,label,min,max,step,val,on,show=fmt){const d=document.createElement('label');d.className='cgrp';
  d.innerHTML=`<span class="clab"><span>${label}</span><output>${show(val)}</output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}">`;
  const i=d.querySelector('input'),o=d.querySelector('output');i.addEventListener('input',()=>{const v=+i.value;o.textContent=show(v);on(v)});
  ctl.appendChild(d);return {set(v){i.value=v;o.textContent=show(v)}}}
function button(ctl,label,on){const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent=label;b.addEventListener('click',on);ctl.appendChild(b);return b}
function show(c,rows,leg='',extra=''){c.out.innerHTML=rows.map(([k,v])=>`<div class="fxrow"><span class="fxk">${tr(k)}</span><code>${v}</code></div>`).join('')+(leg?`<p class="fxleg">${tr(leg)}</p>`:'')+extra}
const chips=a=>`<div class="maps">${a.map(s=>`<span>${s}</span>`).join('')}</div>`;
const RM=matchMedia('(prefers-reduced-motion: reduce)');let animId=0;
function anim(f,dur=1400){const id=++animId;if(RM.matches){f(1);return}const t0=performance.now(),ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;f(0);
  const step=now=>{if(id!==animId)return;const t=Math.min(1,(now-t0)/dur);f(ease(t));if(t<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const area=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;
const N3=['A','B','C'];

// =====================================================================
const LABS={
// ---------- 1. movements ----------
mov:{title:T('Movements of the plane','Движения плоскости','Жазықтықтың қозғалыстары'),
 hint:T('Drag the vertices A, B, C (and the centre O when rotating). Pick a movement and press Play.','Двигай вершины A, B, C (а при повороте и центр O). Выбери движение и нажми «Показать».','A, B, C төбелерін (бұруда O центрін де) жылжыт. Қозғалысты таңдап, «Көрсету» бас.'),
 init:()=>({type:'tr',a:4,b:-3,ang:90,O:[0,0],axis:'ox',P:[[1,1],[4,1],[2,3]],t:1}),
 build(c){const st=c.st,R=8,u=1;
  seg(c.ctl,'',[['tr',T('Translation','Параллельный перенос','Параллель көшіру')],['rot',T('Rotation','Поворот','Бұру')],['ref',T('Symmetry','Симметрия','Симметрия')]],st.type,v=>{st.type=v;st.t=1;c.rebuild()});
  if(st.type==='tr'){slider(c.ctl,tr(T('a — shift along x','a — сдвиг по x','a — x бойынша ығысу')),-6,6,1,st.a,v=>{st.a=v;st.t=1;draw()});slider(c.ctl,tr(T('b — shift along y','b — сдвиг по y','b — y бойынша ығысу')),-6,6,1,st.b,v=>{st.b=v;st.t=1;draw()})}
  if(st.type==='rot')slider(c.ctl,tr(T('α — angle','α — угол','α — бұрыш')),-180,180,15,st.ang,v=>{st.ang=v;st.t=1;draw()},v=>fmt(v)+'°');
  if(st.type==='ref')seg(c.ctl,tr(T('Axis or centre','Ось или центр','Ось немесе центр')),[['ox','Ox'],['oy','Oy'],['yx','y = x'],['ymx','y = −x'],['o',T('point O','точка O','O нүктесі')]],st.axis,v=>{st.axis=v;st.t=1;draw()});
  button(c.ctl,tr(W.play),()=>anim(t=>{st.t=t;draw()}));
  const svg=plane(c.fig,R),g=S('g',{},svg);
  drag(svg,(k,x,y)=>{if(k==='O')st.O=[x,y];else st.P[+k]=[x,y];st.t=1;draw()});
  const rot=(p,o,deg)=>{const a=deg*Math.PI/180,x=p[0]-o[0],y=p[1]-o[1];return [o[0]+x*Math.cos(a)-y*Math.sin(a),o[1]+x*Math.sin(a)+y*Math.cos(a)]};
  const mir={ox:([x,y])=>[x,-y],oy:([x,y])=>[-x,y],yx:([x,y])=>[y,x],ymx:([x,y])=>[-y,-x],o:([x,y])=>[-x,-y]};
  const f=(p,t)=>st.type==='tr'?[p[0]+st.a*t,p[1]+st.b*t]:st.type==='rot'?rot(p,st.O,st.ang*t):lerp(p,mir[st.axis](p),t);
  function draw(){g.innerHTML='';const F=st.P.map(p=>f(p,1)),I=st.P.map(p=>f(p,st.t));
   if(st.type==='ref'){const ax={ox:[[-R,0],[R,0]],oy:[[0,-R],[0,R]],yx:[[-R,-R],[R,R]],ymx:[[-R,R],[R,-R]]}[st.axis];if(ax)line(g,ax[0],ax[1],'axl');else dot(g,[0,0],'axd',.25);
     st.P.forEach((p,i)=>line(g,p,F[i],'gd'))}
   if(st.type==='tr')st.P.forEach((p,i)=>arrow(g,p,F[i],'gd',u));
   if(st.type==='rot'){st.P.forEach((p,i)=>{line(g,st.O,p,'gd');line(g,st.O,I[i],'gd')})}
   poly(g,st.P,'f0');if(st.t>0)poly(g,I,'f1');
   I.forEach((p,i)=>{if(st.t>0){dot(g,p,'d1',.16);txt(g,[p[0]+.3,p[1]+.3],N3[i]+'′','t1')}});
   st.P.forEach((p,i)=>{handle(g,p,i,'d0',u,N3[i]);txt(g,[p[0]+.3,p[1]+.3],N3[i],'t0')});
   if(st.type==='rot'){handle(g,st.O,'O','dO',u,'O');txt(g,[st.O[0]-.3,st.O[1]-.75],'O','tO','end')}
   let gen,you,leg;
   if(st.type==='tr'){gen='x′ = x + a,&nbsp; y′ = y + b';you=`x′ = x${sg(st.a)},&nbsp; y′ = y${sg(st.b)}`;
     leg=T('a moves the figure right (a > 0) or left (a < 0); b moves it up (b > 0) or down (b < 0). Every point moves by the same vector (a; b).','a сдвигает фигуру вправо (a > 0) или влево (a < 0); b — вверх (b > 0) или вниз (b < 0). Каждая точка сдвигается на один и тот же вектор (a; b).','a фигураны оңға (a > 0) не солға (a < 0) жылжытады; b — жоғары (b > 0) не төмен (b < 0). Әр нүкте бірдей (a; b) векторына жылжиды.')}
   else if(st.type==='rot'){const a=st.ang*Math.PI/180,co=Math.cos(a),si=Math.sin(a),[x0,y0]=st.O;
     gen='x′ = x₀ + (x − x₀)·cos α − (y − y₀)·sin α<br>y′ = y₀ + (x − x₀)·sin α + (y − y₀)·cos α';
     you=`α = ${fmt(st.ang)}°: cos α = ${fmt(co,3)}, sin α = ${fmt(si,3)}, O(${fmt(x0)}; ${fmt(y0)})<br>x′ = ${fmt(x0)} + (x${sgz(-x0)})·${par(+co.toFixed(3))} − (y${sgz(-y0)})·${par(+si.toFixed(3))}<br>y′ = ${fmt(y0)} + (x${sgz(-x0)})·${par(+si.toFixed(3))} + (y${sgz(-y0)})·${par(+co.toFixed(3))}`;
     leg=T('(x₀; y₀) is the centre O, α is the angle. α > 0 turns anticlockwise, α < 0 clockwise. About O(0; 0) by 90°: (x; y) → (−y; x); by 180°: (x; y) → (−x; −y).','(x₀; y₀) — центр O, α — угол. α > 0 — против часовой стрелки, α < 0 — по часовой. Вокруг O(0; 0) на 90°: (x; y) → (−y; x); на 180°: (x; y) → (−x; −y).','(x₀; y₀) — O центрі, α — бұрыш. α > 0 — сағат тіліне қарсы, α < 0 — сағат тілімен. O(0; 0) маңында 90°: (x; y) → (−y; x); 180°: (x; y) → (−x; −y).')}
   else{const m={ox:'(x; y) → (x; −y)',oy:'(x; y) → (−x; y)',yx:'(x; y) → (y; x)',ymx:'(x; y) → (−y; −x)',o:'(x; y) → (−x; −y)'};gen=m[st.axis];
     you=st.P.map((p,i)=>`${N3[i]}: (${fmt(p[0])}; ${fmt(p[1])}) → (${fmt(F[i][0])}; ${fmt(F[i][1])})`).join('<br>');
     leg=T('A point and its image are at the same distance from the axis (or from O), and the segment joining them is perpendicular to the axis (or passes through O).','Точка и её образ на одном расстоянии от оси (или от O), а отрезок между ними перпендикулярен оси (или проходит через O).','Нүкте мен оның кескіні осьтен (не O-дан) бірдей қашықтықта, ал оларды қосатын кесінді оське перпендикуляр (не O арқылы өтеді).')}
   show(c,[[W.fx,gen],[W.you,you]],leg,chips(st.P.map((p,i)=>`${Pt(N3[i],p)} → ${Pt(N3[i]+'′',F[i])}`))+
     `<p class="fxleg">${tr(T('A movement keeps lengths:','Движение сохраняет длины:','Қозғалыс ұзындықтарды сақтайды:'))} AB = ${fmt(dist(st.P[0],st.P[1]))}, A′B′ = ${fmt(dist(F[0],F[1]))}; BC = ${fmt(dist(st.P[1],st.P[2]))}, B′C′ = ${fmt(dist(F[1],F[2]))}.</p>`)}
  draw()}},

// ---------- 2. homothety ----------
hom:{title:T('Homothety','Гомотетия','Гомотетия'),
 hint:T('Drag the centre O and the vertices. Change k and press Play to watch the figure grow or shrink.','Двигай центр O и вершины. Меняй k и нажимай «Показать» — фигура растянется или сожмётся.','O центрін және төбелерді жылжыт. k-ны өзгертіп, «Көрсету» бас — фигура үлкейеді не кішірейеді.'),
 init:()=>({k:2,O:[-5,-4],P:[[-3,-3],[0,-3],[-2,0]],t:1}),
 build(c){const st=c.st,R=10,u=R/8;
  const sk=slider(c.ctl,tr(T('k — coefficient','k — коэффициент','k — коэффициент')),-3,3,.5,st.k,v=>{if(v===0){v=st.k>0?-.5:.5;sk.set(v)}st.k=v;st.t=1;draw()});
  button(c.ctl,tr(W.play),()=>anim(t=>{st.t=t;draw()}));
  const svg=plane(c.fig,R),g=S('g',{},svg);
  drag(svg,(k,x,y)=>{if(k==='O')st.O=[x,y];else st.P[+k]=[x,y];st.t=1;draw()});
  const f=(p,k)=>[st.O[0]+k*(p[0]-st.O[0]),st.O[1]+k*(p[1]-st.O[1])];
  function draw(){g.innerHTML='';const kk=1+(st.k-1)*st.t,F=st.P.map(p=>f(p,st.k)),I=st.P.map(p=>f(p,kk));
   st.P.forEach((p,i)=>{line(g,st.O,dist(st.O,p)>dist(st.O,F[i])||st.k<0?p:F[i],'gd');if(st.k<0)line(g,st.O,F[i],'gd')});
   poly(g,st.P,'f0');poly(g,I,'f1');I.forEach((p,i)=>{dot(g,p,'d1',.16*u);txt(g,[p[0]+.3*u,p[1]+.3*u],N3[i]+'′','t1')});
   st.P.forEach((p,i)=>{handle(g,p,i,'d0',u,N3[i]);txt(g,[p[0]+.3*u,p[1]+.3*u],N3[i],'t0')});
   handle(g,st.O,'O','dO',u,'O');txt(g,[st.O[0]-.3*u,st.O[1]-.8*u],'O','tO','end');
   const [x0,y0]=st.O,k=st.k,a0=area(st.P),a1=area(F);
   show(c,[[W.fx,'x′ = x₀ + k·(x − x₀),&nbsp; y′ = y₀ + k·(y − y₀)'],
     [W.you,`O(${fmt(x0)}; ${fmt(y0)}), k = ${fmt(k)}<br>x′ = ${fmt(x0)} + ${par(k)}·(x${sgz(-x0)}),&nbsp; y′ = ${fmt(y0)} + ${par(k)}·(y${sgz(-y0)})`],
     [T('Similarity','Подобие','Ұқсастық'),`A′B′ : AB = |k| = ${fmt(Math.abs(k))} &nbsp;(${fmt(dist(F[0],F[1]))} : ${fmt(dist(st.P[0],st.P[1]))})<br>S′ : S = k² = ${fmt(k*k)} &nbsp;(${fmt(a1)} : ${fmt(a0)})`]],
     T('O is the centre, k the coefficient. |k| > 1 enlarges, |k| < 1 shrinks, k < 0 puts the image on the other side of O. The image is similar to the figure with ratio |k|.','O — центр, k — коэффициент. |k| > 1 — увеличение, |k| < 1 — уменьшение, k < 0 — образ по другую сторону от O. Образ подобен фигуре с коэффициентом |k|.','O — центр, k — коэффициент. |k| > 1 — үлкейту, |k| < 1 — кішірейту, k < 0 — кескін O-ның арғы жағында. Кескін фигураға |k| коэффициентімен ұқсас.'),
     chips(st.P.map((p,i)=>`${Pt(N3[i],p)} → ${Pt(N3[i]+'′',F[i])}`)))}
  draw()}},

// ---------- 3. vectors ----------
vec:{title:T('Vectors','Векторы','Векторлар'),
 hint:T('Drag the ends of the vectors a and b, then choose what to do with them.','Двигай концы векторов a и b и выбери действие.','a және b векторларының ұштарын жылжытып, амалды таңда.'),
 init:id=>({a:[3,1],b:[1,3],op:id==='g13'?'dot':id==='g11'?'coord':'add',k:2}),
 build(c){const st=c.st,R=8,u=1;
  seg(c.ctl,'',[['coord',T('Coordinates','Координаты','Координаталар')],['add','a + b'],['sub','a − b'],['mul','k·a'],['dot','a · b']],st.op,v=>{st.op=v;c.rebuild()});
  if(st.op==='mul')slider(c.ctl,'k',-3,3,.5,st.k,v=>{st.k=v;draw()});
  const svg=plane(c.fig,R),g=S('g',{},svg);drag(svg,(k,x,y)=>{st[k]=[x,y];draw()});
  function draw(){g.innerHTML='';const [a,b]=[st.a,st.b],O=[0,0];let res=null;
   if(st.op==='add'){res=[a[0]+b[0],a[1]+b[1]];arrow(g,a,res,'gd',u);arrow(g,b,res,'gd',u)}
   if(st.op==='sub'){res=[a[0]-b[0],a[1]-b[1]];arrow(g,b,a,'vr2',u)}
   if(st.op==='mul')res=[st.k*a[0],st.k*a[1]];
   if(st.op==='dot'){const a1=Math.atan2(a[1],a[0]),a2=Math.atan2(b[1],b[0]);let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const r=1.1,e=[r*Math.cos(a1+d),r*Math.sin(a1+d)];
     S('path',{d:`M ${r*Math.cos(a1)} ${-r*Math.sin(a1)} A ${r} ${r} 0 0 ${d>0?0:1} ${e[0]} ${-e[1]}`,class:'arc'},g)}
   if(res)arrow(g,O,res,'vr',u);
   arrow(g,O,a,'va',u);if(st.op!=='mul')arrow(g,O,b,'vb',u);
   handle(g,a,'a','da',u,'a');txt(g,[a[0]+.3,a[1]+.3],'a','ta');
   if(st.op!=='mul'){handle(g,b,'b','db',u,'b');txt(g,[b[0]+.3,b[1]+.3],'b','tb')}
   if(res)txt(g,[res[0]+.3,res[1]-.7],{add:'a + b',sub:'a − b',mul:'k·a'}[st.op],'tr');
   const L=v=>`√(${par(v[0])}² + ${par(v[1])}²) = √${fmt(v[0]**2+v[1]**2)} ≈ ${fmt(Math.hypot(...v))}`;
   const la=Math.hypot(...a),lb=Math.hypot(...b);
   if(st.op==='coord')show(c,[[W.fx,'a(x; y),&nbsp; |a| = √(x² + y²)'],[W.you,`a(${fmt(a[0])}; ${fmt(a[1])}),&nbsp; |a| = ${L(a)}<br>b(${fmt(b[0])}; ${fmt(b[1])}),&nbsp; |b| = ${L(b)}`]],
     T('A vector from the origin to the point (x; y) has coordinates (x; y). For a vector from A(x₁; y₁) to B(x₂; y₂): AB(x₂ − x₁; y₂ − y₁).','Вектор из начала координат в точку (x; y) имеет координаты (x; y). Для вектора из A(x₁; y₁) в B(x₂; y₂): AB(x₂ − x₁; y₂ − y₁).','Бас нүктеден (x; y) нүктесіне дейінгі вектордың координаталары (x; y). A(x₁; y₁)-ден B(x₂; y₂)-ге: AB(x₂ − x₁; y₂ − y₁).'));
   if(st.op==='add')show(c,[[W.fx,'a + b = (x₁ + x₂; y₁ + y₂)'],[W.you,`(${fmt(a[0])} + ${par(b[0])}; ${fmt(a[1])} + ${par(b[1])}) = (${fmt(res[0])}; ${fmt(res[1])})`],[T('Length','Длина','Ұзындығы'),`|a + b| = ${L(res)}`]],
     T('Parallelogram rule: the sum is the diagonal of the parallelogram built on a and b (dashed). Triangle rule: put the start of b at the end of a.','Правило параллелограмма: сумма — диагональ параллелограмма на векторах a и b (пунктир). Правило треугольника: начало b ставим в конец a.','Параллелограмм ережесі: қосынды — a мен b-ға салынған параллелограмның диагоналі (пунктир). Үшбұрыш ережесі: b-ның басын a-ның ұшына қоямыз.'));
   if(st.op==='sub')show(c,[[W.fx,'a − b = (x₁ − x₂; y₁ − y₂)'],[W.you,`(${fmt(a[0])} − ${par(b[0])}; ${fmt(a[1])} − ${par(b[1])}) = (${fmt(res[0])}; ${fmt(res[1])})`],[T('Length','Длина','Ұзындығы'),`|a − b| = ${L(res)}`]],
     T('a − b goes from the end of b to the end of a (the short green arrow), and the same vector is drawn from O.','a − b идёт из конца b в конец a (короткая зелёная стрелка); тот же вектор отложен от O.','a − b векторы b-ның ұшынан a-ның ұшына бағытталған (қысқа жасыл нұсқар); дәл сол вектор O-дан да салынған.'));
   if(st.op==='mul')show(c,[[W.fx,'k·a = (k·x; k·y),&nbsp; |k·a| = |k|·|a|'],[W.you,`${par(st.k)}·(${fmt(a[0])}; ${fmt(a[1])}) = (${fmt(res[0])}; ${fmt(res[1])}),&nbsp; |k·a| = ${fmt(Math.abs(st.k))}·${fmt(la)} = ${fmt(Math.abs(st.k)*la)}`]],
     T('k > 0 keeps the direction, k < 0 turns it the opposite way; |k| stretches (|k| > 1) or shrinks (|k| < 1). k·a and a are collinear.','k > 0 — направление то же, k < 0 — противоположное; |k| > 1 растягивает, |k| < 1 сжимает. k·a и a коллинеарны.','k > 0 — бағыт сол, k < 0 — қарама-қарсы; |k| > 1 созады, |k| < 1 қысады. k·a мен a коллинеар.'));
   if(st.op==='dot'){const d=a[0]*b[0]+a[1]*b[1],co=la&&lb?d/(la*lb):NaN,ang=Math.acos(Math.max(-1,Math.min(1,co)))*180/Math.PI;
     show(c,[[W.fx,'a · b = x₁x₂ + y₁y₂ = |a|·|b|·cos φ'],[W.you,`a · b = ${fmt(a[0])}·${par(b[0])} + ${fmt(a[1])}·${par(b[1])} = ${fmt(d)}`],[T('Angle','Угол','Бұрыш'),`cos φ = ${fmt(d)} / (${fmt(la)}·${fmt(lb)}) = ${fmt(co,3)} &nbsp;→&nbsp; φ ≈ ${fmt(ang,1)}°`]],
     T('a · b = 0 means the vectors are perpendicular; a · b > 0 — the angle is acute; a · b < 0 — obtuse.','a · b = 0 — векторы перпендикулярны; a · b > 0 — угол острый; a · b < 0 — тупой.','a · b = 0 — векторлар перпендикуляр; a · b > 0 — бұрыш сүйір; a · b < 0 — доғал.'),
     Math.abs(d)<1e-9?`<p class="note">⊥ ${tr(T('perpendicular!','перпендикулярны!','перпендикуляр!'))}</p>`:'')}}
  draw()}},

// ---------- 4. unit circle ----------
circ:{title:T('Unit circle','Единичная окружность','Бірлік шеңбер'),
 hint:T('Drag the point P along the circle or move the slider. P has coordinates (cos α; sin α).','Двигай точку P по окружности или ползунок. Координаты P — (cos α; sin α).','P нүктесін шеңбер бойымен немесе жүгірткіні жылжыт. P координаталары — (cos α; sin α).'),
 init:id=>({deg:{a41:60,a42:30,a43:120,a44:45}[id]??30}),
 build(c){const st=c.st,R=1.45,u=R/8;
  const sl=slider(c.ctl,'α',0,360,5,st.deg,v=>{st.deg=v;qs.set(v);draw()},v=>v+'°');
  const qs=seg(c.ctl,tr(T('Table angles','Табличные углы','Кесте бұрыштары')),[0,30,45,60,90,120,135,150,180,210,270,315].map(v=>[v,v+'°']),st.deg,v=>{st.deg=+v;sl.set(st.deg);draw()});
  button(c.ctl,tr(W.play),()=>anim(t=>{st.deg=Math.round(72*t)*5;sl.set(st.deg);qs.set(st.deg);draw()},4000));
  const svg=plane(c.fig,R,.25,1),g=S('g',{},svg);
  drag(svg,(k,x,y)=>{let d=Math.round(Math.atan2(y,x)*180/Math.PI/5)*5;if(d<0)d+=360;st.deg=d;sl.set(d);qs.set(d);draw()},0);
  const E={0:'0',30:'1/2',45:'√2/2',60:'√3/2',90:'1'},Et={0:'0',30:'√3/3',45:'1',60:'√3'};
  function exact(d,fn){const r=d%90===0||d%30===0||d%45===0;if(!r)return null;const m=((d%360)+360)%360,ref=m<=90?m:m<=180?180-m:m<=270?m-180:360-m;
    const v=fn==='sin'?Math.sin(d*Math.PI/180):fn==='cos'?Math.cos(d*Math.PI/180):Math.tan(d*Math.PI/180);const s=Math.abs(v)<1e-9?'':v<0?'−':'';
    const e=fn==='sin'?E[ref]:fn==='cos'?E[90-ref]:Et[ref];return e==null?null:(e==='0'?'0':s+e)}
  function radStr(d){if(!d)return '0';const g0=gcd(d,180),n=d/g0,q=180/g0;return (n===1?'':n)+'π'+(q===1?'':'/'+q)}
  function draw(){g.innerHTML='';const a=st.deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a),P=[co,si];
   S('circle',{cx:0,cy:0,r:1,class:'uc'},g);
   if(st.deg%360){const r=.22,e=[r*co,r*si];if(st.deg>=360)S('circle',{cx:0,cy:0,r,class:'arc'},g);else S('path',{d:`M ${r} 0 A ${r} ${r} 0 ${st.deg>180?1:0} 0 ${e[0]} ${-e[1]}`,class:'arc'},g)}
   if(Math.abs(co)>.08){const tn=si/co;if(Math.abs(tn)<=R-.05){line(g,[0,0],[1,tn],'gd');line(g,[1,0],[1,tn],'tanl');txt(g,[1.04,tn/2],'tg α','tt')}}
   line(g,[0,0],P,'rad');line(g,[0,0],[co,0],'cosl');line(g,[co,0],P,'sinl');line(g,[0,si],P,'gd');
   txt(g,[co/2,si>=0?-.13:.07],'cos α','tc','middle');txt(g,[co+(co>=0?-.05:.05),si/2],'sin α','ts',co>=0?'end':'start');
   handle(g,P,'P','dP',u,'P');txt(g,[co+(co>=0?.07:-.07),si+(si>=0?.07:-.15)],'P','tP',co>=0?'start':'end');
   const ex=f=>{const e=exact(st.deg,f),v=f==='sin'?si:f==='cos'?co:si/co;return (e&&e!==fmt(v,3)?`${e} ≈ `:'')+fmt(v,3)};
   const q=st.deg%90===0?null:Math.floor((st.deg%360)/90)+1;
   const tg=Math.abs(co)<1e-9?tr(T('not defined (cos α = 0)','не существует (cos α = 0)','анықталмаған (cos α = 0)')):ex('tg');
   show(c,[[T('Degrees → radians','Градусы → радианы','Градус → радиан'),`α = ${st.deg}° = ${st.deg}·π/180 = ${radStr(st.deg)} ≈ ${fmt(a,3)}`],
     ['sin α = y<sub>P</sub>',ex('sin')],['cos α = x<sub>P</sub>',ex('cos')],['tg α = sin α / cos α',tg],
     [W.check,`sin²α + cos²α = ${fmt(si*si,3)} + ${fmt(co*co,3)} = 1`]],
     q?T(`Quarter ${q}: sin α ${si>0?'> 0':'< 0'}, cos α ${co>0?'> 0':'< 0'}, tg α ${si*co>0?'> 0':'< 0'}.`,`${q}-я четверть: sin α ${si>0?'> 0':'< 0'}, cos α ${co>0?'> 0':'< 0'}, tg α ${si*co>0?'> 0':'< 0'}.`,`${q}-ширек: sin α ${si>0?'> 0':'< 0'}, cos α ${co>0?'> 0':'< 0'}, tg α ${si*co>0?'> 0':'< 0'}.`)
      :T('P is on an axis, so one of sin α, cos α is 0.','P лежит на оси, поэтому sin α или cos α равен 0.','P осьте жатыр, сондықтан sin α не cos α нөлге тең.'))}
  draw()}},

// ---------- 5. sequences ----------
seq:{title:T('Progressions','Прогрессии','Прогрессиялар'),
 hint:T('Choose the first term and the step. The bars are the terms; switch to “Sums” to see Sₙ grow.','Выбери первый член и шаг. Столбики — члены; переключи на «Суммы», чтобы увидеть рост Sₙ.','Бірінші мүше мен қадамды таңда. Бағандар — мүшелер; Sₙ өсуін көру үшін «Қосындылар» таңда.'),
 init:id=>({type:id==='a33'||id==='a34'?'geo':'ar',a1:id==='a34'?8:id==='a33'?1:2,d:3,q:id==='a34'?.5:2,n:6,view:id==='a34'?'sum':'term'}),
 build(c){const st=c.st;
  seg(c.ctl,'',[['ar',T('Arithmetic','Арифметическая','Арифметикалық')],['geo',T('Geometric','Геометрическая','Геометриялық')]],st.type,v=>{st.type=v;c.rebuild()});
  slider(c.ctl,st.type==='ar'?'a₁':'b₁',-10,10,1,st.a1,v=>{st.a1=v;draw()});
  if(st.type==='ar')slider(c.ctl,tr(T('d — difference','d — разность','d — айырым')),-5,5,1,st.d,v=>{st.d=v;draw()});
  else{const sq=slider(c.ctl,tr(T('q — ratio','q — знаменатель','q — еселік')),-2,2,.25,st.q,v=>{if(v===0){v=st.q>0?-.25:.25;sq.set(v)}st.q=v;draw()})}
  slider(c.ctl,'n',1,12,1,st.n,v=>{st.n=v;draw()});
  seg(c.ctl,'',[['term',T('Terms','Члены','Мүшелер')],['sum',T('Sums Sₙ','Суммы Sₙ','Қосындылар Sₙ')]],st.view,v=>{st.view=v;draw()});
  const svg=chart(c.fig),g=S('g',{},svg);
  function draw(){g.innerHTML='';const ar=st.type==='ar',a1=st.a1,K=12,t=k=>ar?a1+(k-1)*st.d:a1*st.q**(k-1);
   const terms=Array.from({length:K},(_,i)=>t(i+1)),sums=terms.map((_,i)=>terms.slice(0,i+1).reduce((s,x)=>s+x,0));
   const inf=!ar&&Math.abs(st.q)<1?a1/(1-st.q):null,vals=st.view==='term'?terms:sums;
   let lo=Math.min(0,...vals,...(st.view==='sum'&&inf!=null?[inf]:[])),hi=Math.max(0,...vals,...(st.view==='sum'&&inf!=null?[inf]:[]));if(hi-lo<1e-9){hi+=1;lo-=1}
   const X0=46,X1=410,Y0=18,Y1=222,bw=(X1-X0)/K,Y=v=>Y1-(v-lo)/(hi-lo)*(Y1-Y0),X=k=>X0+(k-.5)*bw;
   S('line',{x1:X0,y1:Y(0),x2:X1,y2:Y(0),class:'ax'},g);
   [lo,hi].forEach(v=>{S('line',{x1:X0,y1:Y(v),x2:X1,y2:Y(v),class:'g0'},g);const e=S('text',{x:X0-6,y:Y(v)+4,class:'tk','text-anchor':'end'},g);e.textContent=fmt(v)});
   const z=S('text',{x:X0-6,y:Y(0)+4,class:'tk','text-anchor':'end'},g);z.textContent='0';
   for(let k=1;k<=K;k++){const e=S('text',{x:X(k),y:240,class:'tk','text-anchor':'middle'},g);e.textContent=k}
   if(st.view==='term')terms.forEach((v,i)=>{const k=i+1,y=Y(v),y0=Y(0);S('rect',{x:X(k)-bw*.36,y:Math.min(y,y0),width:bw*.72,height:Math.max(1,Math.abs(y0-y)),class:k===st.n?'sb now':k<st.n?'sb on':'sb',rx:3},g)});
   else{if(inf!=null){S('line',{x1:X0,y1:Y(inf),x2:X1,y2:Y(inf),class:'lim'},g);const e=S('text',{x:X1,y:Y(inf)-6,class:'tl','text-anchor':'end'},g);e.textContent='S = '+fmt(inf)}
     S('polyline',{points:sums.map((v,i)=>`${X(i+1)},${Y(v)}`).join(' '),class:'sline'},g);
     sums.forEach((v,i)=>S('circle',{cx:X(i+1),cy:Y(v),r:i+1===st.n?6:3.5,class:i+1===st.n?'sdot now':'sdot'},g))}
   const v=vals[st.n-1],lab=S('text',{x:X(st.n),y:Math.max(12,Math.min(Y(v)+(v>=0?-8:18),236)),class:'tl','text-anchor':'middle'},g);lab.textContent=fmt(v);
   const n=st.n,an=terms[n-1],Sn=sums[n-1],sup=s=>`<sup>${s}</sup>`;
   if(ar)show(c,[[W.fx,'aₙ = a₁ + (n − 1)·d,&nbsp; Sₙ = (a₁ + aₙ)·n / 2'],[W.you,`a${sub(n)} = ${fmt(a1)} + ${n-1}·${par(st.d)} = <b>${fmt(an)}</b><br>S${sub(n)} = (${fmt(a1)} + ${par(an)})·${n} / 2 = <b>${fmt(Sn)}</b>`]],
     T('a₁ is the first term, d the difference: each term is the previous one plus d. d > 0 — increasing, d < 0 — decreasing.','a₁ — первый член, d — разность: каждый член равен предыдущему плюс d. d > 0 — возрастает, d < 0 — убывает.','a₁ — бірінші мүше, d — айырым: әр мүше алдыңғысына d қосқанға тең. d > 0 — өспелі, d < 0 — кемімелі.'));
   else{const q=st.q,rows=[[W.fx,`bₙ = b₁·q${sup('n−1')},&nbsp; Sₙ = b₁·(q${sup('n')} − 1) / (q − 1)`],
     [W.you,`b${sub(n)} = ${fmt(a1)}·${par(q)}${sup(n-1)} = <b>${fmt(an,3)}</b><br>S${sub(n)} = ${q===1?`${n}·${fmt(a1)}`:`${fmt(a1)}·(${par(q)}${sup(n)} − 1) / (${fmt(q)} − 1)`} = <b>${fmt(Sn,3)}</b>`]];
     rows.push([T('Infinite sum','Бесконечная сумма','Шексіз қосынды'),inf!=null?`|q| < 1: S = b₁ / (1 − q) = ${fmt(a1)} / (1 − ${par(q)}) = <b>${fmt(inf,3)}</b>`:tr(T('does not exist, because |q| ≥ 1','не существует, так как |q| ≥ 1','жоқ, себебі |q| ≥ 1'))]);
     show(c,rows,T('b₁ is the first term, q the ratio: each term is the previous one times q. With |q| < 1 the sums Sₙ get closer and closer to S.','b₁ — первый член, q — знаменатель: каждый член равен предыдущему, умноженному на q. При |q| < 1 суммы Sₙ всё ближе к S.','b₁ — бірінші мүше, q — еселік: әр мүше алдыңғысын q-ға көбейткенге тең. |q| < 1 болса, Sₙ қосындылары S-ке жақындай береді.'))}}
  const sub=n=>String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join('');
  draw()}},

// ---------- 6. combinatorics ----------
pas:{title:T('Pascal’s triangle','Треугольник Паскаля','Паскаль үшбұрышы'),
 hint:T('Pick n and k. The highlighted number is Cₙᵏ; it is the sum of the two numbers above it.','Выбери n и k. Выделенное число — Cₙᵏ; оно равно сумме двух чисел над ним.','n мен k-ны таңда. Белгіленген сан — Cₙᵏ; ол үстіндегі екі санның қосындысына тең.'),
 init:()=>({n:5,k:2}),
 build(c){const st=c.st;let sk;
  slider(c.ctl,'n',0,10,1,st.n,v=>{st.n=v;if(st.k>v){st.k=v}sk.el.max=v;sk.set(st.k);draw()});
  sk=slider(c.ctl,'k',0,10,1,st.k,v=>{if(v>st.n){v=st.n;sk.set(v)}st.k=v;draw()});sk.el=c.ctl.querySelectorAll('input')[1];sk.el.max=st.n;
  c.fig.innerHTML='<div class="pas"></div>';const box=c.fig.firstChild;
  function draw(){const {n,k}=st;
   box.innerHTML=Array.from({length:11},(_,r)=>`<div class="prow${r===n?' cur':''}"><span class="pr">${r}</span>${Array.from({length:r+1},(_,j)=>{const cl=r===n&&j===k?'pc now':(n>0&&r===n-1&&(j===k-1||j===k))?'pc par':r===n?'pc rw':'pc';return `<span class="${cl}">${C(r,j)}</span>`}).join('')}</div>`).join('');
   const sup=s=>`<sup>${s}</sup>`,term=j=>{const cf=C(n,j),pa=n-j,pb=j;const A=pa?('a'+(pa>1?sup(pa):'')):'',B=pb?('b'+(pb>1?sup(pb):'')):'';return (cf>1?cf:'')+A+B||'1'};
   const nf=n?Array.from({length:n},(_,i)=>i+1).join('·'):'1';
   show(c,[['n! = 1·2·…·n',`${n}! = ${nf} = <b>${fact(n)}</b>`],
     [T('Arrangements','Размещения','Орналастырулар'),`A${sub(n)}${sup(k)} = n! / (n − k)! = ${fact(n)} / ${fact(n-k)} = <b>${fact(n)/fact(n-k)}</b>`],
     [T('Combinations','Сочетания','Терулер'),`C${sub(n)}${sup(k)} = n! / (k!·(n − k)!) = ${fact(n)} / (${fact(k)}·${fact(n-k)}) = <b>${C(n,k)}</b>`],
     [T('Pascal rule','Правило Паскаля','Паскаль ережесі'),n?`C${sub(n)}${sup(k)} = C${sub(n-1)}${sup(k-1)} + C${sub(n-1)}${sup(k)} = ${C(n-1,k-1)} + ${C(n-1,k)} = ${C(n,k)}`:'C₀⁰ = 1'],
     [T('Newton’s binomial','Бином Ньютона','Ньютон биномы'),`(a + b)${sup(n)} = ${Array.from({length:n+1},(_,j)=>term(j)).join(' + ')}`]],
     T('Order matters → arrangements A; order does not matter → combinations C. Row n of the triangle gives the coefficients of (a + b)ⁿ.','Порядок важен → размещения A; не важен → сочетания C. Строка n треугольника — коэффициенты (a + b)ⁿ.','Реті маңызды → орналастыру A; маңызды емес → теру C. Үшбұрыштың n-жолы — (a + b)ⁿ коэффициенттері.'))}
  const sub=n=>String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join('');
  draw()}},

// ---------- 7. triangle ----------
tri:{title:T('Solving a triangle','Решение треугольника','Үшбұрышты шешу'),
 hint:T('Drag the vertices. All sides, angles and the area are recalculated, and both theorems are checked.','Двигай вершины — стороны, углы и площадь пересчитываются, обе теоремы проверяются.','Төбелерді жылжыт — қабырғалар, бұрыштар мен аудан қайта есептеледі, екі теорема да тексеріледі.'),
 init:()=>({P:[[-4,-3],[4,-3],[1,3]]}),
 build(c){const st=c.st,R=6,u=R/8;
  const svg=plane(c.fig,R),g=S('g',{},svg);drag(svg,(k,x,y)=>{st.P[+k]=[x,y];draw()},.5);
  c.ctl.innerHTML=`<p class="small mute">${tr(T('a = BC, b = CA, c = AB. Angle A is opposite side a.','a = BC, b = CA, c = AB. Угол A лежит против стороны a.','a = BC, b = CA, c = AB. A бұрышы a қабырғасына қарсы жатыр.'))}</p>`;
  function draw(){g.innerHTML='';const [A,B,Cc]=st.P,a=dist(B,Cc),b=dist(Cc,A),cc=dist(A,B),S0=area(st.P);
   const ang=(x,y,z)=>Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-x*x)/(2*y*z))))*180/Math.PI,An=ang(a,b,cc),Bn=ang(b,a,cc),Cn=180-An-Bn,G=[(A[0]+B[0]+Cc[0])/3,(A[1]+B[1]+Cc[1])/3];
   poly(g,st.P,'f0');
   [[B,Cc,'a',a],[Cc,A,'b',b],[A,B,'c',cc]].forEach(([p,q,n,l])=>{const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],d=[m[0]-G[0],m[1]-G[1]],L=Math.hypot(...d)||1;txt(g,[m[0]+d[0]/L*.55*u,m[1]+d[1]/L*.55*u-.2*u],`${n} = ${fmt(l)}`,'ts2','middle')});
   st.P.forEach((p,i)=>{const d=[p[0]-G[0],p[1]-G[1]],L=Math.hypot(...d)||1;handle(g,p,i,'d0',u,N3[i]);txt(g,[p[0]+d[0]/L*.7*u,p[1]+d[1]/L*.7*u-.2*u],`${N3[i]} ${fmt([An,Bn,Cn][i],1)}°`,'t0','middle')});
   if(S0<.05){show(c,[[T('Triangle','Треугольник','Үшбұрыш'),tr(T('the points are on one line — no triangle','точки на одной прямой — треугольника нет','нүктелер бір түзуде — үшбұрыш жоқ'))]]);return}
   const rad=x=>x*Math.PI/180,p=(a+b+cc)/2,R2=a/Math.sin(rad(An));
   show(c,[[T('Law of cosines','Теорема косинусов','Косинустар теоремасы'),`c² = a² + b² − 2ab·cos C<br>${fmt(cc*cc)} = ${fmt(a*a)} + ${fmt(b*b)} − 2·${fmt(a)}·${fmt(b)}·${fmt(Math.cos(rad(Cn)),3)} = ${fmt(a*a+b*b-2*a*b*Math.cos(rad(Cn)))}`],
     [T('Law of sines','Теорема синусов','Синустар теоремасы'),`a / sin A = b / sin B = c / sin C = 2R<br>${fmt(a/Math.sin(rad(An)))} = ${fmt(b/Math.sin(rad(Bn)))} = ${fmt(cc/Math.sin(rad(Cn)))} &nbsp;→&nbsp; R ≈ ${fmt(R2/2)}`],
     [T('Area','Площадь','Аудан'),`S = ½·a·b·sin C = ½·${fmt(a)}·${fmt(b)}·${fmt(Math.sin(rad(Cn)),3)} = <b>${fmt(.5*a*b*Math.sin(rad(Cn)))}</b>`],
     [T('Heron','Герон','Герон'),`p = ${fmt(p)},&nbsp; S = √(p(p − a)(p − b)(p − c)) = <b>${fmt(Math.sqrt(Math.max(0,p*(p-a)*(p-b)*(p-cc))))}</b>`]],
     T(`Angles: A + B + C = ${fmt(An,1)}° + ${fmt(Bn,1)}° + ${fmt(Cn,1)}° = 180°. ${Cn>90.05?'C is obtuse, so cos C < 0.':Math.abs(Cn-90)<.05?'C = 90°: cos C = 0 and the law of cosines becomes Pythagoras.':''}`,
       `Углы: A + B + C = ${fmt(An,1)}° + ${fmt(Bn,1)}° + ${fmt(Cn,1)}° = 180°. ${Cn>90.05?'C тупой, поэтому cos C < 0.':Math.abs(Cn-90)<.05?'C = 90°: cos C = 0, и теорема косинусов становится теоремой Пифагора.':''}`,
       `Бұрыштар: A + B + C = ${fmt(An,1)}° + ${fmt(Bn,1)}° + ${fmt(Cn,1)}° = 180°. ${Cn>90.05?'C доғал, сондықтан cos C < 0.':Math.abs(Cn-90)<.05?'C = 90°: cos C = 0, косинустар теоремасы Пифагор теоремасына айналады.':''}`))}
  draw()}},

// ---------- 8. regular polygon and circle ----------
poly:{title:T('Regular polygon and circle','Правильный многоугольник и окружность','Дұрыс көпбұрыш және шеңбер'),
 hint:T('Change the number of sides n, the radius R and the sector angle α.','Меняй число сторон n, радиус R и угол сектора α.','Қабырға саны n-ді, R радиусын және сектор бұрышы α-ны өзгерт.'),
 init:id=>({n:6,R:3,sec:id==='g42'?120:60}),
 build(c){const st=c.st,RR=5,u=RR/8;
  slider(c.ctl,'n',3,12,1,st.n,v=>{st.n=v;draw()});slider(c.ctl,'R',1,4.5,.5,st.R,v=>{st.R=v;draw()});slider(c.ctl,tr(T('α — sector','α — сектор','α — сектор')),0,360,5,st.sec,v=>{st.sec=v;draw()},v=>v+'°');
  const svg=plane(c.fig,RR,1,1),g=S('g',{},svg);
  function draw(){g.innerHTML='';const {n,R}=st,h=Math.PI/n,V=Array.from({length:n},(_,i)=>{const a=Math.PI/2+2*Math.PI*i/n;return [R*Math.cos(a),R*Math.sin(a)]}),r=R*Math.cos(h),a=2*R*Math.sin(h);
   const al=st.sec*Math.PI/180;if(st.sec>0){if(st.sec>=360)S('circle',{cx:0,cy:0,r:R,class:'sect'},g);else S('path',{d:`M 0 0 L ${R} 0 A ${R} ${R} 0 ${st.sec>180?1:0} 0 ${R*Math.cos(al)} ${-R*Math.sin(al)} Z`,class:'sect'},g)}
   S('circle',{cx:0,cy:0,r:R,class:'uc'},g);S('circle',{cx:0,cy:0,r,class:'inc'},g);poly(g,V,'f0');
   poly(g,[[0,0],V[0],V[1]],'f2');const M=[(V[0][0]+V[1][0])/2,(V[0][1]+V[1][1])/2];line(g,[0,0],M,'gd');
   dot(g,[0,0],'dO',.1);txt(g,[M[0]*1.08,M[1]*1.08+.1],'a','ts2','middle');txt(g,[V[0][0]+.15,V[0][1]/2],'R','ta');txt(g,[M[0]/2-.1,M[1]/2],'r','tb','end');
   const P=n*a,Sp=P*r/2,int=(n-2)*180/n,l=Math.PI*R*st.sec/180,Ss=Math.PI*R*R*st.sec/360;
   show(c,[[T('Side and inradius','Сторона и радиус вписанной','Қабырға және іштей сызылған радиус'),`a = 2R·sin(180°/n) = 2·${fmt(R)}·sin ${fmt(180/n,1)}° = <b>${fmt(a)}</b><br>r = R·cos(180°/n) = <b>${fmt(r)}</b>`],
     [T('Polygon','Многоугольник','Көпбұрыш'),`P = n·a = ${fmt(P)},&nbsp; S = ½·P·r = <b>${fmt(Sp)}</b><br>${tr(T('interior angle','внутренний угол','ішкі бұрыш'))} = (n − 2)·180° / n = ${fmt(int,1)}°`],
     [T('Circle','Окружность','Шеңбер'),`C = 2πR = <b>${fmt(2*Math.PI*R)}</b>,&nbsp; S = πR² = <b>${fmt(Math.PI*R*R)}</b>`],
     [T('Arc and sector','Дуга и сектор','Доға және сектор'),`l = πRα / 180° = <b>${fmt(l)}</b>,&nbsp; S<sub>sect</sub> = πR²α / 360° = <b>${fmt(Ss)}</b>`]],
     T(`The more sides, the closer the polygon is to the circle: P = ${fmt(P)} vs C = ${fmt(2*Math.PI*R)}.`,`Чем больше сторон, тем ближе многоугольник к окружности: P = ${fmt(P)} и C = ${fmt(2*Math.PI*R)}.`,`Қабырға көбейген сайын көпбұрыш шеңберге жақындайды: P = ${fmt(P)} және C = ${fmt(2*Math.PI*R)}.`))}
  draw()}},

// ---------- 9. graphs: systems and inequalities ----------
gr:{title:T('Parabola and line','Парабола и прямая','Парабола және түзу'),
 hint:T('Move the sliders to change y = x² + c and y = kx + m. Drag the point T to test the inequality.','Двигай ползунки, чтобы менять y = x² + c и y = kx + m. Перетащи точку T, чтобы проверить неравенство.','y = x² + c және y = kx + m графиктерін жүгірткімен өзгерт. Теңсіздікті тексеру үшін T нүктесін жылжыт.'),
 init:id=>({c:-2,k:1,m:1,sh:id==='a12'?'gt':'none',T:[1,4]}),
 build(c){const st=c.st,R=8,u=1;
  slider(c.ctl,'c',-6,6,1,st.c,v=>{st.c=v;draw()});slider(c.ctl,'k',-4,4,.5,st.k,v=>{st.k=v;draw()});slider(c.ctl,'m',-6,6,1,st.m,v=>{st.m=v;draw()});
  seg(c.ctl,tr(T('Shade','Закрасить','Бояу')),[['none',T('none','нет','жоқ')],['gt','y > x² + c'],['lt','y < x² + c']],st.sh,v=>{st.sh=v;draw()});
  const svg=plane(c.fig,R),g=S('g',{},svg);drag(svg,(k,x,y)=>{st.T=[x,y];draw()},.5);
  function draw(){g.innerHTML='';const f=x=>x*x+st.c,xs=[];for(let x=-R;x<=R+1e-9;x+=.1)xs.push([x,Math.max(-R-2,Math.min(R+2,f(x)))]);
   if(st.sh!=='none')poly(g,[...xs,[R,st.sh==='gt'?R+2:-R-2],[-R,st.sh==='gt'?R+2:-R-2]],'shade');
   S('polyline',{points:pts(xs),class:st.sh==='none'?'par':'par dash'},g);line(g,[-R,-R*st.k+st.m],[R,R*st.k+st.m],'lin');
   const D=st.k*st.k-4*(st.c-st.m),roots=D<-1e-9?[]:Math.abs(D)<1e-9?[st.k/2]:[(st.k-Math.sqrt(D))/2,(st.k+Math.sqrt(D))/2];
   roots.forEach(x=>{const p=[x,st.k*x+st.m];dot(g,p,'d1',.2);txt(g,[p[0]+.3,p[1]-.6],Pt('',p),'t1')});
   const [tx,ty]=st.T,fv=f(tx),ok=st.sh==='lt'?ty<fv:ty>fv;handle(g,st.T,'T',st.sh==='none'?'dO':ok?'dok':'dno',u,'T');txt(g,[tx+.3,ty+.3],'T','tO');
   const lin=(k,m)=>{let s=Math.abs(k)<1e-12?'':(k===1?'x':k===-1?'−x':fmt(k)+'x');if(Math.abs(m)>1e-12)s+=s?sg(m):fmt(m);return s||'0'};
   const eq=`x²${Math.abs(st.k)<1e-12?'':st.k===1?' − x':st.k===-1?' + x':sg(-st.k)+'x'}${sgz(st.c-st.m)} = 0`;
   const rows=[[T('System','Система','Жүйе'),`y = x²${sgz(st.c)},&nbsp; y = ${lin(st.k,st.m)}`],[T('Equate','Приравняем','Теңестіреміз'),eq],
     ['D = k² − 4(c − m)',`${par(st.k)}² − 4·${par(st.c-st.m)} = <b>${fmt(D)}</b>`],
     [T('Solutions','Решения','Шешімдер'),roots.length?roots.map(x=>Pt('',[x,st.k*x+st.m])).join(', '):tr(T('none (D < 0)','нет (D < 0)','жоқ (D < 0)'))]];
   if(st.sh!=='none')rows.push([T('Test point T','Проверка точки T','T нүктесін тексеру'),`${Pt('T',st.T)}: ${fmt(ty)} ${st.sh==='gt'?'>':'<'} ${par(tx)}²${sgz(st.c)} = ${fmt(fv)} → <b>${ok?tr(W.yes):tr(W.no)}</b>`]);
   show(c,rows,st.sh==='none'?T(`D > 0 — two common points, D = 0 — one (the line touches), D < 0 — none. Here: ${roots.length}.`,`D > 0 — две общие точки, D = 0 — одна (касание), D < 0 — ни одной. Сейчас: ${roots.length}.`,`D > 0 — екі ортақ нүкте, D = 0 — біреу (жанасу), D < 0 — жоқ. Қазір: ${roots.length}.`)
     :T('The shaded part is every point (x; y) that satisfies the inequality; the parabola itself is the border (dashed if the sign is strict).','Закрашено множество всех точек (x; y), где неравенство верно; парабола — граница (не входит при строгом знаке).','Боялған бөлік — теңсіздікті қанағаттандыратын барлық (x; y) нүктелері; парабола — шекара (қатаң таңбада кірмейді).'))}
  draw()}},

// ---------- 10. probability ----------
prob:{title:T('Probability experiment','Опыт с вероятностью','Ықтималдық тәжірибесі'),
 hint:T('Pick an event and run trials. Watch the relative frequency approach the probability.','Выбери событие и проводи испытания. Смотри, как частота приближается к вероятности.','Оқиғаны таңдап, сынақ жүргіз. Салыстырмалы жиіліктің ықтималдыққа жақындағанын көр.'),
 init:()=>({ev:'die6',n:0,hits:0,hist:[],last:[]}),
 build(c){const st=c.st;
  const EV={coin:{l:T('Coin: heads','Монета: орёл','Тиын: елтаңба'),m:1,N:2,run:()=>{const h=Math.random()<.5;return [h,h?'✓':'✗']}},
   die6:{l:T('Die: a 6','Кубик: шестёрка','Сүйек: алтылық'),m:1,N:6,run:()=>{const d=1+Math.floor(Math.random()*6);return [d===6,'⚀⚁⚂⚃⚄⚅'[d-1]]}},
   even:{l:T('Die: even','Кубик: чётное','Сүйек: жұп'),m:3,N:6,run:()=>{const d=1+Math.floor(Math.random()*6);return [d%2===0,'⚀⚁⚂⚃⚄⚅'[d-1]]}},
   sum7:{l:T('Two dice: sum 7','Два кубика: сумма 7','Екі сүйек: қосынды 7'),m:6,N:36,run:()=>{const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);return [a+b===7,'⚀⚁⚂⚃⚄⚅'[a-1]+'⚀⚁⚂⚃⚄⚅'[b-1]]}}};
  seg(c.ctl,'',Object.entries(EV).map(([k,v])=>[k,v.l]),st.ev,v=>{st.ev=v;Object.assign(st,{n:0,hits:0,hist:[],last:[]});draw()});
  const row=document.createElement('div');row.className='lseg';c.ctl.appendChild(row);
  [1,10,100,1000].forEach(k=>button(row,'+'+k,()=>{run(k)}));button(row,'↺',()=>{Object.assign(st,{n:0,hits:0,hist:[],last:[]});draw()});
  function run(k){const e=EV[st.ev];for(let i=0;i<k;i++){const [h,s]=e.run();st.n++;if(h)st.hits++;st.hist.push(st.hits/st.n);st.last.push([h,s])}st.last=st.last.slice(-12);if(st.hist.length>20000)st.hist=st.hist.filter((_,i)=>i%2===0);draw()}
  const svg=chart(c.fig),g=S('g',{},svg);
  function draw(){g.innerHTML='';const e=EV[st.ev],p=e.m/e.N,X0=40,X1=410,Y0=14,Y1=220,Y=v=>Y1-v*(Y1-Y0);
   [0,.25,.5,.75,1].forEach(v=>{S('line',{x1:X0,y1:Y(v),x2:X1,y2:Y(v),class:v?'g0':'ax'},g);const t=S('text',{x:X0-6,y:Y(v)+4,class:'tk','text-anchor':'end'},g);t.textContent=fmt(v)});
   S('line',{x1:X0,y1:Y(p),x2:X1,y2:Y(p),class:'lim'},g);const tp=S('text',{x:X1,y:Y(p)-6,class:'tl','text-anchor':'end'},g);tp.textContent=`P = ${e.m}/${e.N}`;
   const H=st.hist;if(H.length){const step=Math.max(1,Math.floor(H.length/400)),pp=[];for(let i=0;i<H.length;i+=step)pp.push([i,H[i]]);pp.push([H.length-1,H[H.length-1]]);
     const sx=i=>X0+(H.length>1?i/(H.length-1):1)*(X1-X0);S('polyline',{points:pp.map(([i,v])=>`${sx(i)},${Y(v)}`).join(' '),class:'sline'},g)}
   const nt=S('text',{x:(X0+X1)/2,y:240,class:'tk','text-anchor':'middle'},g);nt.textContent=`${tr(T('trials','испытаний','сынақ'))}: ${st.n}`;
   const fr=st.n?st.hits/st.n:0;
   show(c,[[T('Probability','Вероятность','Ықтималдық'),`P(A) = m / n = ${e.m} / ${e.N} ≈ <b>${fmt(p,3)}</b>`],
     [T('Experiment','Опыт','Тәжірибе'),st.n?`${tr(T('frequency','частота','жиілік'))} = ${st.hits} / ${st.n} ≈ <b>${fmt(fr,3)}</b> &nbsp;(${tr(T('difference','разница','айырма'))} ${fmt(Math.abs(fr-p),3)})`:tr(T('press +1, +10, +100 or +1000','нажми +1, +10, +100 или +1000','+1, +10, +100 не +1000 бас'))]],
     T('m is the number of favourable outcomes, n the number of all equally likely outcomes. With many trials the relative frequency settles near P(A).','m — число благоприятных исходов, n — число всех равновозможных исходов. При большом числе испытаний частота почти равна P(A).','m — қолайлы нәтижелер саны, n — барлық тең мүмкін нәтижелер саны. Сынақ көп болса, жиілік P(A)-ға жуық болады.'),
     st.last.length?`<div class="maps">${st.last.map(([h,s])=>`<span class="${h?'hit1':'hit0'}">${s}</span>`).join('')}</div>`:'')}
  draw()}}
};

const MAP={a11:'gr',a12:'gr',a21:'pas',a22:'pas',a23:'pas',a31:'seq',a32:'seq',a33:'seq',a34:'seq',a41:'circ',a42:'circ',a43:'circ',a44:'circ',a51:'prob',
  g11:'vec',g12:'vec',g13:'vec',g21:'mov',g22:'hom',g31:'tri',g32:'tri',g41:'poly',g42:'poly'};
const STATE={};
export const hasLab=id=>!!MAP[id];
export function mountLab(root,id,lang){LG=lang||'en';const L=LABS[MAP[id]];if(!L)return;const st=STATE[id]||(STATE[id]=L.init(id));
  root.innerHTML=`<div class="labh"><span class="labtag">${tr(W.lab)}</span><h3>${tr(L.title)}</h3></div><p class="labhint">${tr(L.hint)}</p><div class="labgrid"><div class="labfig"></div><div class="labctl"></div></div><div class="labout" aria-live="polite"></div>`;
  const c={st,fig:root.querySelector('.labfig'),ctl:root.querySelector('.labctl'),out:root.querySelector('.labout')};
  c.rebuild=()=>{animId++;c.ctl.innerHTML='';c.fig.innerHTML='';L.build(c)};c.rebuild()}
