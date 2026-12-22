const $=q=>document.querySelector(q),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const fmt=(n,c='COP')=>(c=='USD'?'US$':'$')+Math.round(n*(c=='USD'?100:1)).valueOf()/(c=='USD'?100:1);
const money=(n,c='COP')=>(n<0?'-':'')+(c=='USD'?'US$':'$')+Math.abs(n).toLocaleString('es-CO',{maximumFractionDigits:c=='USD'?2:0});
function num(s){s=String(s).replace(/[^\d.,]/g,'');const m=s.match(/[.,](\d{1,2})$/);return +((m?s.slice(0,m.index):s).replace(/[.,]/g,'')+(m?'.'+m[1]:''))||0}
const A=(id,n,type='banco',cur='COP')=>({id,n,type,cur,ini:0,cut:'',pay:''});
let S={v:1,acc:[A('banc','Bancolombia'),A('nu','Nu'),A('rap','Rappi'),A('tc','Rappi Tarjeta','credito'),A('glo','Global'),A('uala','Ualá'),A('usd','Dólares','banco','USD'),A('inv','Inversiones','inversion'),A('efe','Efectivo','efectivo')],
mov:[],cat:[['Vivienda',30],['Mercado y comida',20],['Transporte',10],['Ocio',10],['Ahorro',20],['Otros',10]],salary:0,rate:4000,year:new Date().getFullYear(),uvt:{2026:52374},other:0,recurring:[],pin:null},db,view='inicio',year=S.year;
const save=()=>db&&db.transaction('s','readwrite').objectStore('s').put(S,'state');
const acc=id=>S.acc.find(a=>a.id==id)||{n:'?',cur:'COP'};
const cop=(m,v=m.amt,id=m.acc)=>acc(id).cur=='USD'?v*(m.rate||S.rate):v;
function bal(a){return S.mov.reduce((s,m)=>{if(m.acc==a.id)s+=(m.t=='ingreso'||m.t=='abono')?m.amt:-m.amt;if(m.t=='transf'&&m.to==a.id)s+=m.amt2||m.amt;return s},+a.ini)}
function debts(){const P={};[...S.mov].sort((a,b)=>a.d.localeCompare(b.d)).forEach(m=>{if(m.owe)(P[m.owe.p]??={items:[],paid:0}).items.push({n:m.note||m.cat,d:m.d,v:cop(m,m.owe.amt)})});
S.mov.forEach(m=>{if(m.t=='abono'&&P[m.p])P[m.p].paid+=cop(m)});
return Object.entries(P).map(([p,x])=>{let paid=x.paid;const items=x.items.map(i=>{const u=Math.min(paid,i.v);paid-=u;return{...i,v:i.v-u}}).filter(i=>i.v>0);return{p,items,total:items.reduce((s,i)=>s+i.v,0)}}).filter(x=>x.total)}
function text(x){const l=x.items.map(i=>`${i.n} (${new Date(i.d+'T12:00').toLocaleDateString('es-CO',{day:'numeric',month:'short'}).replace('.','').replace(' de ',' ')}) ${money(i.v)}`);return `Me debes ${money(x.total)}: ${l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0]}.`}
const row=(a,b,extra='',on='')=>`<div class="row" ${on&&`onclick="${on}"`}><div style="flex:1">${a}${extra}</div><div>${b}</div></div>`;
const bar=(v,max)=>{const p=max?v/max*100:v?101:0,c=p>100?'r':p>=70?'a':'';return `<div class="bar"><i class="${c}" style="width:${Math.min(p,100)}%"></i></div><small class="${c}">${Math.round(p)}%${p>100?' · excedido':p>=90?' · alerta 90':p>=80?' · alerta 80':p>=70?' · alerta 70':''}</small>`};
const box=(t,h)=>`<h2>${t}</h2><div class="box">${h||row('<small>Aún no hay nada. Toca + para registrar.</small>','')}</div>`;
function accounts(){const tot=S.acc.reduce((s,a)=>s+(a.type=='credito'?0:bal(a)*(a.cur=='USD'?S.rate:1)),0);
return `<h2>Cuánto tengo</h2><div class="big">${money(tot)}</div><div class="box">${S.acc.map(a=>{const b=bal(a);return row(esc(a.n),a.type=='credito'?`<span class="${b<0?'a':''}">Debes ${money(Math.max(-b,0))}</span>`:money(b,a.cur),a.type=='credito'?`<small>Corte día ${esc(a.cut)||'—'} · pago día ${esc(a.pay)||'—'}</small>`:'',`editAcc('${a.id}')`)}).join('')}</div><button onclick="editAcc()">Agregar cuenta</button>`}
function budget(){const mo=today().slice(0,7),ms=S.mov.filter(m=>m.d.startsWith(mo));const inc=ms.filter(m=>m.t=='ingreso'&&m.tag=='ingreso').reduce((s,m)=>s+cop(m),0)||S.salary;
return box('En qué se va este mes',S.cat.map(([n,p])=>{const lim=inc*p/100,g=ms.filter(m=>m.t=='gasto'&&m.cat==n).reduce((s,m)=>s+cop(m,m.amt-(m.owe?.amt||0)),0);return row(esc(n)+` <small>${p}% · gastado ${money(g)}</small>`,(lim-g<0?'Excede ':'Quedan ')+money(Math.abs(lim-g)),bar(g,lim))}).join(''))}
function owed(full){const D=debts();return box('Quién me debe',D.map((x,i)=>row(`<b>${esc(x.p)}</b> · ${money(x.total)}${full?x.items.map(t=>`<small>${esc(t.n)} ${t.d} ${money(t.v)}</small>`).join(''):''}`,`<button onclick="copy(${i})">Copiar texto plano</button>${full?` <button onclick="window.form({t:'abono',p:debts()[${i}].p})">Abono</button>`:''}`)).join(''))}
function tax(){const y=year,u=S.uvt[y],ms=S.mov.filter(m=>m.d.startsWith(y));const sum=f=>ms.reduce((s,m)=>s+f(m),0),liquid=id=>!['credito','efectivo'].includes(acc(id).type);
const ing=sum(m=>m.t=='ingreso'&&m.tag=='ingreso'?cop(m):0),sin=sum(m=>(m.t=='ingreso'||m.t=='abono')&&liquid(m.acc)&&m.tag!='traslado_propio'?cop(m):0),own=sum(m=>m.t=='transf'&&liquid(m.to)?cop(m,m.amt2||m.amt,m.to):m.tag=='traslado_propio'&&m.t=='ingreso'&&liquid(m.acc)?cop(m):0);
const pat=S.acc.reduce((s,a)=>s+Math.max(bal(a),0)*(a.cur=='USD'?S.rate:1),0)+debts().reduce((s,x)=>s+x.total,0)+ +S.other;
const L=(n,v,k=1400)=>row(n,money(v),u?bar(v,k*u)+`<small>Tope ${money(k*u)}</small>`:'');
return `<label>Año<select onchange="year=+this.value;draw()">${[2026,2027,2028].map(a=>`<option ${a==y?'selected':''}>${a}</option>`)}</select></label><label>UVT ${y}<input inputmode="numeric" value="${u||''}" placeholder="Escribe la UVT que fije la DIAN" onchange="S.uvt[year]=num(this.value);save();draw()"></label>`+box('Renta '+y,L('Ingresos brutos',ing)+L('Consignaciones sin traslados propios',sin)+L('Consignaciones con traslados propios',sin+own)+L('Compras y consumos',sum(m=>m.t=='gasto'?cop(m):0))+L('Consumos con tarjeta de crédito',sum(m=>m.t=='gasto'&&acc(m.acc).type=='credito'?cop(m):0))+L('Patrimonio bruto estimado (saldos de hoy)',pat,4500))+`<label>Otros bienes (COP)<input inputmode="numeric" value="${S.other||''}" onchange="S.other=num(this.value);save();draw()"></label><p><small>Es una ayuda con lo que registres, no asesoría tributaria. Confirma con un contador si tus traslados propios suman.</small></p>`}
const V={inicio:()=>accounts()+budget()+owed()+`<h2>Renta ${year}</h2><button onclick="go('renta')">Ver topes</button>`,
movimientos:()=>box('Movimientos',[...S.mov].sort((a,b)=>b.d.localeCompare(a.d)).map(m=>row(esc(m.note||m.cat||m.p||'Transferencia'),(m.t=='gasto'?'-':'')+money(m.amt,acc(m.acc).cur),`<small>${m.d} · ${esc(acc(m.acc).n)}${m.t=='transf'?' a '+esc(acc(m.to).n):''}</small>`,`form(S.mov.find(x=>x.id=='${m.id}'))`)).join('')),
presupuesto:()=>`<label>Salario mensual<input inputmode="numeric" value="${S.salary||''}" onchange="S.salary=num(this.value);save();draw()"></label><label>Categorías, una por línea: nombre, porcentaje<textarea id="cats" rows="7" style="width:100%;font:inherit">${esc(S.cat.map(c=>c.join(', ')).join('\n'))}</textarea></label><button class="cta" onclick="saveCats()">Guardar categorías</button><small>Suman ${S.cat.reduce((s,c)=>s+c[1],0)}%</small>`+budget(),
deudas:()=>owed(1),renta:tax,
ajustes:()=>`<label>Tasa USD a COP<input inputmode="numeric" value="${S.rate}" onchange="S.rate=num(this.value)||S.rate;save()"></label><h2>Copia de seguridad</h2><div class="act"><button onclick="down('libreta.json',JSON.stringify(S))">Exportar JSON</button><button onclick="csv()">Exportar CSV</button></div><label>Importar JSON (reemplaza todo)<input type="file" accept=".json" onchange="imp(this.files[0])"></label>`};
const I={inicio:'M3 11l9-7 9 7v9H3z',movimientos:'M7 7h13m-4-4 4 4-4 4M17 17H4m4-4-4 4 4 4',presupuesto:'M12 3a9 9 0 109 9h-9z',deudas:'M16 20v-2a4 4 0 00-8 0v2M12 11a3 3 0 100-6 3 3 0 000 6z'};
function draw(){$('#m').innerHTML=V[view]();$('#n').innerHTML=Object.keys(I).map(k=>`<button class="${k==view?'on':''}" onclick="go('${k}')"><svg viewBox="0 0 24 24"><path d="${I[k]}"/></svg>${k=='deudas'?'Me deben':k[0].toUpperCase()+k.slice(1)}</button>`).join('')}
const go=v=>{view=v;draw();scrollTo(0,0)};
function saveCats(){const c=$('#cats').value.split('\n').map(l=>{const i=l.lastIndexOf(',');return[l.slice(0,i).trim(),parseFloat(l.slice(i+1))||0]}).filter(x=>x[0]);S.cat=c;save();draw()}
const opts=(list,v)=>list.map(([k,n])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(n)}</option>`).join('');
const sheet=h=>{$('#d').innerHTML=h;$('#d').open||$('#d').showModal()};
function form(m={}){const t=m.t||'gasto',as=S.acc.map(a=>[a.id,a.n]);
sheet(`<form method="dialog" id="f"><label>Tipo<select name="t" onchange="kind()">${opts([['gasto','Gasto'],['ingreso','Ingreso'],['transf','Transferencia'],['abono','Abono de deuda']],t)}</select></label>
<label>Monto<input class="big" name="amt" inputmode="decimal" required value="${m.amt??''}"></label>
<label>Cuenta<select name="acc">${opts(as,m.acc)}</select></label>
<div data-k="transf"><label>Cuenta destino<select name="to">${opts(as,m.to)}</select></label><label>Monto que llega (si cambia la moneda)<input name="amt2" inputmode="decimal" value="${m.amt2||''}"></label></div>
<div data-k="gasto"><label>Categoría<select name="cat">${opts(S.cat.map(c=>[c[0],c[0]]),m.cat)}</select></label></div>
<div data-k="abono"><label>Persona<input name="p" value="${esc(m.p)}"></label></div>
<label>Fecha<input type="date" name="d" required value="${m.d||today()}"></label><label>Descripción<input name="note" value="${esc(m.note)}"></label>
<div data-k="gasto"><details ${m.owe?'open':''}><summary>Me lo deben</summary><label><input type="checkbox" name="o" style="width:auto" ${m.owe?'checked':''}> Sí, me lo deben</label><label>Persona<input name="op" value="${esc(m.owe?.p)}"></label><label>Monto (vacío = total)<input name="oa" inputmode="decimal" value="${m.owe?.amt||''}"></label></details></div>
<details><summary>Más: etiqueta DIAN y tasa</summary><label>Etiqueta<select name="tag">${opts([['','Automática'],...['ingreso','traslado_propio','reembolso','prestamo','otro'].map(x=>[x,x])],m.tag)}</select></label><label>Tasa COP por USD<input name="rate" inputmode="decimal" value="${m.rate||S.rate}"></label></details>
<div class="act"><button type="button" onclick="$('#d').close()">Cancelar</button>${m.id?`<button type="button" class="r" onclick="del('${m.id}')">Borrar</button>`:''}<button class="cta">Guardar</button></div></form>`);
$('#f').onsubmit=e=>{const f=Object.fromEntries(new FormData(e.target)),amt=num(f.amt);
if(!amt||(f.t=='abono'&&!f.p.trim())||(f.t=='transf'&&f.acc==f.to)||(f.o&&!f.op.trim())){e.preventDefault();return alert('Revisa el monto, la persona y las cuentas.')}
const x={id:m.id||uid(),t:f.t,d:f.d,amt,acc:f.acc,note:f.note.trim(),rate:num(f.rate),tag:f.tag||{gasto:'otro',ingreso:'ingreso',transf:'traslado_propio',abono:'reembolso'}[f.t]};
if(f.t=='gasto'){x.cat=f.cat;if(f.o)x.owe={p:f.op.trim(),amt:Math.min(num(f.oa)||amt,amt)}}if(f.t=='transf'){x.to=f.to;x.amt2=num(f.amt2)}if(f.t=='abono')x.p=f.p.trim();
S.mov=S.mov.filter(y=>y.id!=x.id).concat(x);save();setTimeout(draw)};kind()}
const kind=()=>document.querySelectorAll('[data-k]').forEach(e=>e.hidden=e.dataset.k!=$('[name=t]').value);
function del(id){if(confirm('¿Borrar este movimiento?')){S.mov=S.mov.filter(m=>m.id!=id);save();$('#d').close();draw()}}
function editAcc(id){const a=S.acc.find(x=>x.id==id)||A(uid(),'');
sheet(`<form method="dialog" id="f"><label>Nombre<input name="n" required value="${esc(a.n)}"></label><label>Tipo<select name="type">${opts(['banco','efectivo','inversion','credito'].map(x=>[x,x]),a.type)}</select></label><label>Moneda<select name="cur">${opts([['COP','COP'],['USD','USD']],a.cur)}</select></label><label>Saldo inicial (deuda de tarjeta con signo -)<input name="ini" value="${a.ini}"></label><label>Día de corte (tarjeta)<input name="cut" inputmode="numeric" value="${esc(a.cut)}"></label><label>Día de pago (tarjeta)<input name="pay" inputmode="numeric" value="${esc(a.pay)}"></label><div class="act"><button type="button" onclick="$('#d').close()">Cancelar</button><button class="cta">Guardar</button></div></form>`);
$('#f').onsubmit=e=>{const f=Object.fromEntries(new FormData(e.target));Object.assign(a,f,{ini:(f.ini.trim()[0]=='-'?-1:1)*num(f.ini)});if(!id)S.acc.push(a);save();setTimeout(draw)}}
async function copy(i){const t=text(debts()[i]);try{await navigator.clipboard.writeText(t);alert('Copiado:\n'+t)}catch{prompt('Copia el texto',t)}}
function down(n,s){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s]));a.download=n;a.click()}
const csv=()=>down('libreta.csv','\ufeff'+['fecha,tipo,monto,cuenta,destino,categoria,etiqueta,descripcion,persona'].concat(S.mov.map(m=>[m.d,m.t,m.amt,acc(m.acc).n,m.to?acc(m.to).n:'',m.cat,m.tag,m.note,m.owe?.p||m.p].map(v=>`"${String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`).join(','))).join('\n'));
async function imp(f){try{const x=JSON.parse(await f.text());if(!Array.isArray(x.acc)||!Array.isArray(x.mov))throw 0;if(confirm('¿Reemplazar todos los datos?')){S=x;save();draw()}}catch{alert('Ese archivo no es una copia de Libreta.')}}
async function ocr(blob){sheet('<p>Leyendo la captura en tu teléfono…</p>');try{
if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const w=await Tesseract.createWorker('spa'),{data:{text:t}}=await w.recognize(blob);await w.terminate();
const amt=Math.max(0,...[...t.matchAll(/\$\s?([\d.,]+\d)/g)].map(x=>num(x[1]))),shop=t.match(/\ben\s+([A-ZÁÉÍÓÚÑ0-9][^\n.,]{2,30})/),dm=t.match(/\b(\d{1,2})[\/-](\d{1,2})[\/-](20\d\d)\b/);
form({t:'gasto',amt:amt||'',note:shop?.[1].trim()||'',d:dm?`${dm[3]}-${dm[2].padStart(2,'0')}-${dm[1].padStart(2,'0')}`:today()})}catch{sheet('<p>No pude leer la imagen. La primera vez necesitas internet. Registra el pago con +.</p><form method="dialog"><button>Cerrar</button></form>')}}
V.movimientos=(base=>()=>`<label>Leer una captura de pago<input type="file" accept="image/*" onchange="ocr(this.files[0])"></label>`+base())(V.movimientos);
const r=indexedDB.open('libreta',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');
r.onsuccess=()=>{db=r.result;const g=db.transaction('s').objectStore('s').get('state');g.onsuccess=async()=>{if(g.result)S=g.result;draw();
if(location.search.includes('share')){const c=await caches.open('share'),x=await c.match('img');history.replaceState(0,'','./');if(x){await c.delete('img');ocr(await x.blob())}}}};
r.onerror=()=>alert('No se pudo abrir el almacenamiento.');
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();
