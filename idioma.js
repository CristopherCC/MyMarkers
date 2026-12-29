(()=>{
const PAIRS=`Inicio|Home
Contacto|Contact
PORTAFOLIO|PORTFOLIO
CURRICULUM|RESUME
PROYECTOS|PROJECTS
MARCADORES|BOOKMARKS
Marcadores|Markers
Enlaces a sitios web que me han ayudado mucho.|Links to websites that have helped me a lot.
Todos|All
Diseño|Design
Herramientas|Tools
Música|Music
Videos|Videos
Redes sociales|Social media
Juegos|Games
Compras|Shopping
Correo y trabajo|Email and work
Estudio|Study
General|General
Categorías|Categories
Categoría|Category
Nombre|Name
Dirección (ejemplo.com)|Address (example.com)
Agregar|Add
Buscar|Search
Nueva categoría|New category
Agregar categoría|Add category
Importar marcadores del navegador|Import browser bookmarks
Borrar todos los marcadores|Delete all bookmarks
Acceso admin|Admin login
Salir de admin|Log out
Contraseña de administrador|Administrator password
Contraseña incorrecta o servidor sin configurar.|Wrong password or server not set up.
No se pudieron guardar los cambios en el servidor.|Changes could not be saved to the server.
Quitar|Remove
Editar|Edit
Eliminar|Delete
Guardar|Save
¿Seguro?|Sure?
Sí, importar|Yes, import
Cancelar|Cancel
Marcador agregado.|Bookmark added.
Escribe una dirección web válida.|Enter a valid web address.
Ya existe esa categoría.|That category already exists.
No hay marcadores que borrar.|There are no bookmarks to delete.
Se borraron todos los marcadores.|All bookmarks were deleted.
No se encontraron marcadores nuevos.|No new bookmarks found.
Nada coincide con tu búsqueda.|Nothing matches your search.
Aún no hay marcadores.|There are no bookmarks yet.
Aún no hay marcadores. Agrega uno o impórtalos de tu navegador.|There are no bookmarks yet. Add one or import them from your browser.`;
const map={};
PAIRS.split('\n').forEach(l=>{const [es,en]=l.split('|');map[es]=map[en]={es,en}});
let lang='es';
try{if(localStorage.getItem('idioma')==='en')lang='en'}catch(e){}
const tr=s=>{
  if(map[s])return map[s][lang];
  if(lang==='es')return s;
  return s.replace(/^Se encontraron (\d+) marcadores\. ¿Está seguro que desea importarlos\?$/,'Found $1 bookmarks. Are you sure you want to import them?')
    .replace(/^Marcadores importados: (\d+)\.$/,'Bookmarks imported: $1.')
    .replace(/^¿Seguro\? Se borrarán (\d+) marcadores\. Presiona el bote otra vez\.$/,'Sure? $1 bookmarks will be deleted. Press the trash can again.')
    .replace(/([^:,]+): (\d+)(?=,|$)/g,(m,c,n)=>{const k=c.trim();return map[k]?c.replace(k,map[k].en)+': '+n:m});
};
window.tr=tr;
function apply(){
  document.querySelectorAll('#c option').forEach(o=>{if(!o.hasAttribute('value'))o.setAttribute('value',o.textContent)});
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n;n=walk.nextNode();){
    if(n.parentElement.closest('script,#list a,#lang'))continue;
    const s=n.nodeValue.trim();if(!s)continue;
    const t=tr(s);if(t!==s)n.nodeValue=n.nodeValue.replace(s,()=>t);
  }
  document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e=>['placeholder','title','aria-label'].forEach(a=>{
    const s=e.getAttribute(a);if(s&&tr(s)!==s)e.setAttribute(a,tr(s))}));
}
const btn=document.getElementById('lang');
const label=()=>{btn.textContent=lang==='es'?'EN':'ES';btn.setAttribute('aria-pressed',lang==='en');document.documentElement.lang=lang};
btn.onclick=()=>{
  lang=lang==='es'?'en':'es';
  try{localStorage.setItem('idioma',lang)}catch(e){}
  label();apply();
};
new MutationObserver(apply).observe(document.body,{childList:true,subtree:true,characterData:true});
label();apply();
})();
