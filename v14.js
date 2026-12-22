const F={acc:'',t:'',mes:'',cat:'',per:''};let q14='';
const match=m=>(!F.acc||m.acc==F.acc||m.to==F.acc)&&(!F.t||m.t==F.t)&&(!F.mes||m.d.startsWith(F.mes))&&(!F.cat||m.t=='gasto'&&m.cat==F.cat)&&(!F.per||m.owe?.p==F.per||m.p==F.per);
function setF(k,v){F[k]=v;draw();const s=$('#m input[type=search]');if(s&&q14){s.value=q14;find_(q14)}}
function clearF(){Object.keys(F).forEach(k=>F[k]='');q14='';draw()}
document.addEventListener('input',e=>{if(e.target.type=='search')q14=e.target.value});
const list14=V.movimientos;
V.movimientos=()=>{const all=S.mov,sel=(k,label,list)=>`<select class="${F[k]?'on':''}" aria-label="${label}" onchange="setF('${k}',this.value)">${opts([['',label],...list],F[k])}</select>`;
const months=[...new Set(all.map(m=>m.d.slice(0,7)))].sort().reverse().map(x=>[x,new Date(x+'-15T12:00').toLocaleDateString('es-CO',{month:'long',year:'numeric'})]);
const bar14=`<div class="flt">${sel('acc','Todas las cuentas',S.acc.map(a=>[a.id,a.n]))}${sel('t','Todos los tipos',[['gasto','Gastos'],['ingreso','Ingresos'],['transf','Transferencias'],['abono','Abonos'],['ajuste','Ajustes']])}${sel('mes','Todos los meses',months)}${sel('cat','Categorías',S.cat.map(c=>[c[0],c[0]]))}${sel('per','Personas',people().map(p=>[p,p]))}<button onclick="clearF()">Limpiar filtros</button></div>`;
const L=all.filter(match),sum=t=>L.filter(m=>t.includes(m.t)).reduce((s,m)=>s+cop(m),0);
S.mov=L;let html;try{html=list14()}finally{S.mov=all}
if(!L.length&&all.length)html=html.replace('Sin movimientos. Toca + para registrar el primero.','Ningún movimiento coincide con estos filtros.');
return bar14+`<div class="split"><div><small>Gastos (${L.length} movimientos)</small><b>${money(sum(['gasto']))}</b></div><div><small>Entradas</small><b>${money(sum(['ingreso','abono']))}</b></div></div>`+html};
function pickers(m){const none=`<p>Aún no tienes personas. Créalas en <b>Me deben → + Persona</b>.</p>`,P=people();
const op=D.querySelector('.owebox input[name=op]');if(op){op.type='hidden';op.value='';op.removeAttribute('placeholder');if(!P.length)op.insertAdjacentHTML('beforebegin',none)}
const p=D.querySelector('[data-k=abono] input[name=p]');if(p){const box=p.closest('[data-k]');box.innerHTML=`<label>¿Quién te pagó?</label>${P.length?`<div class="chips">${P.map((n,i)=>pick('p',n,n,n==m?.p,'',COL[i%8])).join('')}</div>`:none}`}}
const form14=form;form=m=>{form14(m);if(D.querySelector('#f [name=t]'))pickers(m)};
