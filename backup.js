let tok,exp=0;
const bk=()=>S.bk??={every:7,last:0,cid:''};
const due=()=>bk().every>0&&S.mov.length&&Date.now()-bk().last>=bk().every*864e5;
const bkName=()=>`libreta-backup-${today()}.txt`;
const done=t=>{bk().last=Date.now();save();draw();toast(t)};
function gsi(){if(window.google?.accounts)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>{s.remove();no(Error('Sin conexión con Google'))};document.head.append(s)})}
async function token(){if(!bk().cid)throw Error('Primero pega tu ID de cliente en Ajustes');if(tok&&Date.now()<exp)return tok;await gsi();
return new Promise((ok,no)=>google.accounts.oauth2.initTokenClient({client_id:bk().cid,scope:'https://www.googleapis.com/auth/drive.file',callback:r=>{if(r.error)return no(Error(r.error));tok=r.access_token;exp=Date.now()+(r.expires_in-60)*1000;ok(tok)},error_callback:()=>no(Error('No se abrió o se cerró la ventana de Google. Toca de nuevo'))}).requestAccessToken({prompt:''}))}
async function api(url,o={}){const r=await fetch('https://www.googleapis.com/'+url,{...o,headers:{Authorization:'Bearer '+await token(),...o.headers}});if(!r.ok){if(r.status==401)tok='';throw Error('Drive respondió '+r.status)}return r}
async function toDrive(){try{toast('Subiendo a Drive…');const b='libreta'+uid(),part=(t,x)=>`--${b}\r\nContent-Type: ${t}\r\n\r\n${x}\r\n`;
await api('upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:part('application/json; charset=UTF-8',JSON.stringify({name:bkName()}))+part('text/plain; charset=UTF-8',JSON.stringify(S))+`--${b}--`});done('Copia guardada en Google Drive')}catch(e){toast(e.message)}}
async function fromDrive(){try{const q=encodeURIComponent("name contains 'libreta-backup' and trashed=false"),{files}=await(await api(`drive/v3/files?q=${q}&orderBy=createdTime desc&pageSize=1`)).json();if(!files.length)return toast('No encontré copias en tu Drive');
const f=await(await api(`drive/v3/files/${files[0].id}?alt=media`)).blob(),cid=bk().cid;await imp(f);bk().cid=cid;save()}catch(e){toast(e.message)}}
const saveBk=()=>{down(bkName(),JSON.stringify(S));done('Copia guardada en Descargas')};
V.ajustes=()=>{const b=bk();if(b.cid)gsi().catch(()=>{});return `<label>Tasa USD a COP<input inputmode="numeric" value="${S.rate}" onchange="S.rate=num(this.value)||S.rate;save()"></label><h2>Copia de seguridad</h2><p>Última copia: ${b.last?new Date(b.last).toLocaleDateString('es-CO',{dateStyle:'long'}):'nunca'}</p>
<label>Recordar cada<select onchange="bk().every=+this.value;save()">${opts([[1,'día'],[7,'semana'],[15,'15 días'],[30,'mes'],[0,'nunca']],b.every)}</select></label>
<button class="cta wide" style="margin-top:20px" onclick="toDrive()">Subir a Google Drive</button><button class="wide" onclick="saveBk()">Guardar en el teléfono</button><button class="wide" onclick="csv()">Exportar CSV para Excel</button>
<h2>Restaurar</h2><button class="wide" onclick="fromDrive()">Traer la última copia de Drive</button><label>Importar un archivo de copia<input type="file" accept=".json,.txt" onchange="imp(this.files[0])"></label>
<details><summary>Conexión con Google Drive</summary><label>ID de cliente de Google<input value="${esc(b.cid)}" onchange="bk().cid=this.value.trim();tok='';save();gsi().catch(()=>{})"></label></details>`};
const paint7=draw;draw=()=>{paint7();if(view=='inicio'&&due()){if(bk().cid)gsi().catch(()=>{});$('#m').insertAdjacentHTML('afterbegin',`<div class="line"><div class="g"><b>Toca hacer copia de seguridad</b><small>Protege tus registros</small></div><button class="cta" onclick="${bk().cid?'toDrive()':'go(&quot;ajustes&quot;)'}">${bk().cid?'Hacer copia':'Conectar Drive'}</button></div>`)}};
