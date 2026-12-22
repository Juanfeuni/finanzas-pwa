const D=$('#d'),shut=D.close.bind(D);let timer;
D.close=()=>{if(!D.open)return;D.classList.add('out');timer=setTimeout(()=>{D.classList.remove('out');shut()},200)};
const openSheet=sheet;
sheet=h=>{clearTimeout(timer);D.classList.remove('out');openSheet(h);D.scrollTop=0;
paintMoney(D)};
D.addEventListener('click',e=>{if(e.target==D&&e.clientY<D.getBoundingClientRect().top)D.close()});
toast=(t,label,fn)=>{document.querySelectorAll('.toast').forEach(e=>e.remove());const e=document.createElement('div');e.className='toast';e.role='status';e.textContent=t;
if(fn){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();e.remove()};e.append(b)}
(D.open&&!D.classList.contains('out')?D:document.body).append(e);setTimeout(()=>e.remove(),fn?5000:2800)};
del=id=>{const m=S.mov.find(x=>x.id==id);S.mov=S.mov.filter(x=>x!=m);save();D.close();draw();toast('Movimiento borrado','Deshacer',()=>{S.mov.push(m);save();draw()})};
const openForm=form;
form=m=>{openForm(m);const to=D.querySelectorAll('[name=to]');if(!m?.to&&to[1])to[1].checked=true;
if(!m?.id&&D.querySelector('[name=amt]'))setTimeout(()=>D.querySelector('[name=amt]').focus(),250)};
const editFull=editAcc;
editAcc=id=>{if(!id)return editFull();const a=acc(id),L=S.mov.filter(m=>m.acc==id||m.to==id).sort((x,y)=>y.d.localeCompare(x.d)).slice(0,8);
sheet(`<h2>${esc(a.n)}</h2><div class="hero"><span>${a.type=='credito'?'Saldo pendiente':'Saldo'}</span><b>${money(a.type=='credito'?Math.max(-bal(a),0):bal(a),a.cur)}</b></div><div class="act"><button id="ed">Editar cuenta</button><button class="cta" id="nw">Registrar aquí</button></div><h2>Últimos movimientos</h2>${L.map(m=>`<div class="line"><div class="g"><b>${esc(m.note||m.cat||m.p||'Transferencia')}</b><small>${m.d}</small></div><b>${m.t=='gasto'||(m.t=='transf'&&m.acc==id)?'-':'+'}${money(m.to==id?m.amt2||m.amt:m.amt,a.cur)}</b></div>`).join('')||'<p>Sin movimientos todavía.</p>'}`);
$('#ed').onclick=()=>editFull(id);$('#nw').onclick=()=>form({acc:id})};
const listMov=V.movimientos;
V.movimientos=()=>`<input type="search" placeholder="Buscar por descripción, cuenta o monto" aria-label="Buscar" oninput="find_(this.value)">`+listMov();
function find_(q){q=q.toLowerCase();let head,any=false;const end=()=>{if(head)head.hidden=!any};
[...$('#m').children].forEach(e=>{if(e.tagName=='H2'){end();head=e;any=false}else if(e.matches('div.line')){e.hidden=!e.textContent.toLowerCase().includes(q);any||=!e.hidden}});end()}
const paint=draw,ORDER=['inicio','movimientos','presupuesto','deudas','renta','ajustes'];let prev='inicio';
draw=()=>{if(view!=prev)document.body.style.setProperty('--dx',(ORDER.indexOf(view)>ORDER.indexOf(prev)?28:-28)+'px');prev=view;paint();
const day=n=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4-n*864e5).toISOString().slice(0,10);
if(view=='movimientos')$('#m').querySelectorAll('h2').forEach(h=>{const t=h.textContent;h.textContent=t==day(0)?'Hoy':t==day(1)?'Ayer':new Date(t+'T12:00').toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})})};
function ring(zero){const svg=$('.donut');if(!svg)return;let at=0;[...svg.querySelectorAll('circle')].slice(1).forEach((c,i)=>{const p=zero?0:Math.max(0,Math.min(S.cat[i][1],100-at));c.style.strokeDasharray=p+' '+(100-p);c.style.strokeDashoffset=-at;at+=p})}
function budgetLive(){const svg=$('.donut'),sum=S.cat.reduce((s,c)=>s+c[1],0),h=svg.nextElementSibling;h.textContent=sum+'% repartido'+(sum>100?', te pasaste':', libre '+(100-sum)+'%');h.className=sum>100?'r':''}
const paintAll=draw;let seen;
draw=()=>{const enter=view=='presupuesto'&&seen!=view;seen=view;paintAll();if(view!='presupuesto')return;
if(enter){ring(true);$('.donut').getBoundingClientRect();requestAnimationFrame(()=>ring())}else ring();
$('#m').querySelectorAll('input[type=range]').forEach(r=>{r.onchange=()=>{save();$('.donut').classList.remove('live');const t=[...$('#m').querySelectorAll('h2')].at(-1);while(t.nextSibling)t.nextSibling.remove();t.insertAdjacentHTML('afterend',spendList())};
r.addEventListener('input',()=>{$('.donut').classList.add('live');ring();budgetLive()})})};
D.addEventListener('submit',e=>{const f=new FormData(e.target);if(f.get('t')=='transf'&&acc(f.get('acc')).cur!=acc(f.get('to')).cur&&!num(f.get('amt2')||'')){e.preventDefault();e.stopPropagation();toast('Las cuentas usan monedas distintas: escribe el monto que llega.')}},true);
