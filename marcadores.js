(()=>{
const $=id=>document.getElementById(id), KEY='marcadores';
let items=[{u:'https://www.pexels.com/',t:'Pexels',c:'Diseño'},{u:'https://www.flaticon.com/',t:'Flaticon',c:'Diseño'},{u:'https://origin.fontawesome.com/',t:'Fonticons',c:'Diseño'},{u:'https://www.iloveimg.com/es',t:'iloveimg',c:'Herramientas'},{u:'https://www.virustotal.com/gui/home/upload',t:'VirusTotal',c:'Herramientas'},{u:'https://compressor.io/',t:'compressor.io',c:'Herramientas'},{u:'https://ezgif.com/',t:'ezgif',c:'Herramientas'},{u:'https://tympanus.net/codrops/',t:'Codrops',c:'Diseño'},{u:'https://www.deepl.com/es/translator',t:'DeepL Translator',c:'Herramientas'},{u:'https://uiverse.io/',t:'uiverse',c:'Diseño'},{u:'https://pinetools.com/es/',t:'Pinetools',c:'Herramientas'},{u:'https://pagespeed.web.dev/',t:'Pagespeed',c:'Herramientas'},{u:'https://flacdownloader.com/',t:'FLAC Downloader',c:'Música'}];
try{const s=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(s))items=s}catch(e){}
let admin=false,pass='',loaded=false,empty=false,queue=Promise.resolve();
const API='/api/marcadores';
function save(){
  if(!admin)return;
  const body=JSON.stringify({items,cats});
  queue=queue.then(()=>fetch(API,{method:'PUT',headers:{'content-type':'application/json','x-admin':pass},body}))
    .then(x=>{if(!x.ok)throw 0})
    .catch(()=>alert(tr('No se pudieron guardar los cambios en el servidor.')));
}
function fix(u){u=u.trim();if(!u)return null;if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(u))u='https://'+u;try{const x=new URL(u);return /^https?:$/.test(x.protocol)?x.href:null}catch(e){return null}}
function el(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
let cat='';
let cats=['Diseño','Herramientas','Música'];
try{const s=JSON.parse(localStorage.getItem('categorias'));if(Array.isArray(s))cats=s}catch(e){}
const all=()=>[...new Set(['General',...cats,...items.map(i=>i.c)])].sort((a,b)=>a.localeCompare(b,'es'));
function change(old,next){
  cats=all().filter(c=>c!==old);
  if(next&&!cats.includes(next))cats.push(next);
  items.forEach(i=>{if(i.c===old)i.c=next||'General'});
  if(cat===old)cat=next||'';
  save();draw();
}
function catRow(n){
  const li=el('li'),name=el('span',n),ed=el('button','Editar'),del=el('button','Eliminar');
  ed.onclick=()=>{
    if(ed.textContent===tr('Editar')){
      const inp=el('input');inp.value=n;inp.setAttribute('aria-label','Nuevo nombre');
      inp.onkeydown=e=>{if(e.key==='Enter')ed.click();if(e.key==='Escape')draw()};
      name.replaceWith(inp);ed.textContent='Guardar';inp.focus();return}
    const v=li.querySelector('input').value.trim();
    if(!v||v===n){draw();return}
    if(all().some(c=>c!==n&&c.toLowerCase()===v.toLowerCase())){$('msg').textContent='Ya existe esa categoría.';$('msg').scrollIntoView({block:'center'});return}
    change(n,v);
  };
  del.onclick=()=>{
    if(del.textContent===tr('Eliminar')){del.textContent='¿Seguro?';setTimeout(()=>del.textContent='Eliminar',3000);return}
    change(n,'');
  };
  li.append(name);if(n!=='General')li.append(ed,del);return li;
}
function nav(){
  const sel=$('c').value;
  $('c').replaceChildren(...all().map(n=>new Option(n)));
  $('c').value='General';
  if(all().includes(sel))$('c').value=sel;
  $('clist').replaceChildren(...all().sort((a,b)=>(b==='General')-(a==='General')).map(catRow));
  const names=all();
  const bar=el('div');bar.className='bar';
  bar.append(...(admin?[null,'']:['']).concat(names).map(n=>{
    const b=el('button',n===null?'Inicio':n||'Todos');
    b.setAttribute('aria-pressed',n===cat);
    b.onclick=()=>{cat=n;draw();$('nav').querySelector('[aria-pressed="true"]').focus()};
    return b}));
  $('nav').replaceChildren(bar);
}
function draw(){
  nav();
  const home=cat===null;
  $('home').hidden=$('cats').hidden=!home;
  $('q').hidden=$('list').hidden=home;
  const q=$('q').value.toLowerCase(), groups=new Map();
  items.filter(i=>(!cat||i.c===cat)&&(i.t+' '+i.u+' '+i.c).toLowerCase().includes(q)).forEach(i=>{if(!groups.has(i.c))groups.set(i.c,[]);groups.get(i.c).push(i)});
  $('list').replaceChildren();
  if(!groups.size)$('list').append(el('p',items.length&&q?'Nada coincide con tu búsqueda.':(admin?'Aún no hay marcadores. Agrega uno o impórtalos de tu navegador.':'Aún no hay marcadores.')));
  [...groups].sort((a,b)=>a[0].localeCompare(b[0],'es')).forEach(([name,g])=>{
    g.sort((a,b)=>a.t.localeCompare(b.t,'es'));
    const ul=el('ul');
    g.forEach(i=>{
      const li=el('li'),a=el('a',i.t),b=el('button','Quitar');
      a.href=i.u;a.target='_blank';a.rel='noopener';a.append(el('small',new URL(i.u).hostname));
      const ico=el('span',new URL(i.u).hostname.replace(/^www\./,'')[0].toUpperCase());ico.className='ico';
      const fi=new Image(24,24);fi.className='ico';fi.alt='';
      fi.onload=()=>ico.replaceWith(fi);fi.src=new URL('/favicon.ico',i.u).href;
      li.prepend(ico);
      b.onclick=()=>{
        if(b.textContent===tr('Quitar')){b.textContent='¿Seguro?';setTimeout(()=>b.textContent='Quitar',3000);return}
        items.splice(items.indexOf(i),1);save();draw()};
      li.append(a);if(admin)li.append(b);ul.append(li)});
    $('list').append(el('h2',name),el('div'),ul)});
}
$('add').onclick=()=>{
  const u=fix($('u').value);
  if(!u){$('msg').textContent='Escribe una dirección web válida.';return}
  items.push({u,t:$('t').value.trim()||new URL(u).hostname,c:$('c').value.trim()||'General'});
  $('t').value=$('u').value='';$('msg').textContent='Marcador agregado.';setTimeout(()=>{if($('msg').textContent===tr('Marcador agregado.'))$('msg').textContent=''},1000);save();draw();
};
const RULES=[
['Música',/spotify|soundcloud|deezer|tidal|bandcamp|music|flac/],
['Videos',/youtube|youtu\.be|netflix|twitch|vimeo|primevideo|disneyplus|crunchyroll|max\.com/],
['Redes sociales',/facebook|instagram|twitter|(^|\.)x\.com|tiktok|reddit|whatsapp|linkedin|telegram|discord|pinterest/],
['Juegos',/steam|epicgames|gog\.com|game|indiegala|hoyolab|itch\.io|nuuvem/],
['Compras',/amazon|mercadolibre|ebay|aliexpress|walmart|liverpool|shein|temu/],
['Correo y trabajo',/mail|outlook|drive\.google|docs\.google|office|notion|slack|zoom/],
['Estudio',/wikipedia|coursera|udemy|duolingo|khanacademy|\.edu(\.|$)/],
['Herramientas',/pdf|convert|translate|github|canva|openai|claude|chatgpt|speedtest/]];
const GENERIC=/^(barra de (marcadores|favoritos)|bookmarks( bar| toolbar| menu)?|favorites( bar)?|otros (marcadores|favoritos)|other (bookmarks|favorites)|marcadores|favoritos|sin clasificar|general|importad[oa]s?)$/i;
function guess(folder,u){
  let c=folder&&!GENERIC.test(folder)?folder:'';
  if(!c){const h=new URL(u).hostname.replace(/^www\./,'');const rule=RULES.find(x=>x[1].test(h));c=rule?rule[0]:'General'}
  return all().find(x=>x.toLowerCase()===c.toLowerCase())||c;
}
$('f').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const doc=new DOMParser().parseFromString(await file.text(),'text/html');
  e.target.value='';
  const seen=new Set(items.map(i=>i.u)),found=[];
  doc.querySelectorAll('a[href]').forEach(a=>{
    const h=a.getAttribute('href');if(!/^https?:/i.test(h))return;
    const u=fix(h);if(!u||seen.has(u))return;
    const dl=a.closest('dl'),head=dl&&(dl.previousElementSibling||dl.parentElement.querySelector(':scope>h3'));
    found.push({u,t:a.textContent.trim()||new URL(u).hostname,c:guess(head&&head.tagName==='H3'?head.textContent.trim():'',u)});
    seen.add(u)});
  const box=$('conf');
  if(!found.length){box.hidden=true;$('msg').textContent='No se encontraron marcadores nuevos.';return}
  $('msg').textContent='';
  const count={};found.forEach(i=>count[i.c]=(count[i.c]||0)+1);
  const yes=el('button','Sí, importar'),no=el('button','Cancelar');yes.className='primary';
  yes.onclick=()=>{
    const have=new Set(items.map(i=>i.u));items.push(...found.filter(i=>!have.has(i.u)));
    box.hidden=true;$('msg').textContent='Marcadores importados: '+found.length+'.';save();draw()};
  no.onclick=()=>{box.hidden=true};
  const row=el('div');row.className='row';row.append(yes,no);
  box.replaceChildren(el('strong','Se encontraron '+found.length+' marcadores. ¿Está seguro que desea importarlos?'),el('p',Object.keys(count).sort((a,b)=>a.localeCompare(b,'es')).map(c=>c+': '+count[c]).join(', ')),row);
  box.hidden=false;
};
let sure=0;
$('wipe').onclick=()=>{
  if(!items.length){$('msg').textContent='No hay marcadores que borrar.';return}
  if(Date.now()-sure>4000){sure=Date.now();$('msg').textContent='¿Seguro? Se borrarán '+items.length+' marcadores. Presiona el bote otra vez.';setTimeout(()=>{if($('msg').textContent.startsWith(tr('¿Seguro?')))$('msg').textContent=''},4000);return}
  sure=0;items=[];$('conf').hidden=true;$('msg').textContent='Se borraron todos los marcadores.';save();draw();
};
$('addc').onclick=()=>{
  const n=$('nc').value.trim();
  if(!n||all().some(c=>c.toLowerCase()===n.toLowerCase()))return;
  cats.push(n);$('nc').value='';
  save();
  draw();$('c').value=n;
};
$('q').oninput=draw;
draw();

async function load(){
  try{
    const x=await fetch(API,{cache:'no-store'});
    if(!x.ok)throw 0;
    const d=await x.json();
    if(d){items=d.items;cats=d.cats}
    loaded=true;empty=!d;draw();
  }catch(e){loaded=false}
}
async function enter(p){
  const x=await fetch(API,{method:'POST',headers:{'x-admin':p}}).catch(()=>null);
  if(!x||!x.ok)return false;
  await load();
  if(!loaded)return false;
  admin=true;pass=p;sessionStorage.setItem('admin',p);cat=null;
  $('login').textContent='Salir de admin';draw();if(empty)save();return true;
}
$('login').onclick=async()=>{
  if(admin){sessionStorage.removeItem('admin');location.reload();return}
  const p=prompt(tr('Contraseña de administrador'));
  if(p&&!await enter(encodeURIComponent(p)))alert(tr('Contraseña incorrecta o servidor sin configurar.'));
};
load().then(()=>{const p=sessionStorage.getItem('admin');if(p)enter(p)});
})();
