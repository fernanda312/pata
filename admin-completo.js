/* Admin completo SITIDY — camada funcional (design/textos aprovados intactos).
   Edições guardadas neste aparelho (localStorage) + exportar/importar;
   pedidos/chat usam o Supabase existente quando há sessão admin.
   Acesso: senha admin inicial "admin123" (trocar no painel) ou e-mail admin
   Supabase existente + a sua senha. Pagamento online: depois (decisão dona). */
(function(){
"use strict";
var SLUG="pata",BRAND="pata";
var KEY=SLUG+"_admin_content_v1",SESS=SLUG+"_ac_admin";
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return{}}}
var S=load();
S.texts=S.texts||{};S.media=S.media||{};S.links=S.links||{};S.settings=S.settings||{};
S.itemEdits=S.itemEdits||{};S.hiddenItems=S.hiddenItems||{};S.addedItems=S.addedItems||[];
S.catsAdded=S.catsAdded||[];S.catsHidden=S.catsHidden||{};S.catRenames=S.catRenames||{};
S.itemCat=S.itemCat||{};S.orderStatus=S.orderStatus||{};S.replies=S.replies||[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){
  alert("Sem espaço neste aparelho para guardar (ficheiro grande?). Apague media antiga ou exporte e limpe.");return false}}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
async function hash(t){try{var b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(SLUG+":"+t));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
  catch(e){var h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return "h"+h}}
function pathOf(el){var p=[];while(el&&el!==document.body){var par=el.parentNode;if(!par)break;
  p.unshift(el.tagName+":"+[...par.children].indexOf(el));el=par}return p.join("/")}
function byPath(p){var el=document.body;for(var seg of p.split("/")){var[t,i]=seg.split(":");
  el=el&&el.children[+i];if(!el||el.tagName!==t)return null}return el}
function inModal(el){return !!el.closest(".modal,.drawer,.sheet,.overlay,#ov,#acPanel,[id*=Modal],[id*=modal],script,style,template")}
function ctxOf(el){var sec=el.closest("section,header,footer,main");if(!sec)return"";
  var h=sec.querySelector("h1,h2");return (sec.id||(h?h.textContent.trim().slice(0,40):""))}
var applying=false;
function textEls(){var out=[];document.querySelectorAll("h1,h2,h3,h4,p,span,a,button,li,small,strong,em,label,td,th,div").forEach(function(el){
  if(inModal(el)||el.closest("#acPanel"))return;
  var direct=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim();
  if(direct.length<2)return;
  if(el.children.length&&![...el.children].every(c=>["BR","SPAN","STRONG","EM","I","B","SMALL"].includes(c.tagName)))return;
  out.push({el:el,text:direct,key:pathOf(el),ctx:ctxOf(el)})});return out.slice(0,500)}
function mediaEls(){var out=[];document.querySelectorAll("img,video").forEach(function(el){
  if(inModal(el))return;out.push({el:el,key:pathOf(el),ctx:ctxOf(el),
  label:(el.getAttribute("alt")||el.getAttribute("src")||"media").slice(0,60),video:el.tagName==="VIDEO"})});return out}
function linkEls(){var out=[];document.querySelectorAll("a[href]").forEach(function(el){
  if(inModal(el))return;out.push({el:el,key:pathOf(el),text:el.textContent.trim().slice(0,50),href:el.getAttribute("href")})});return out}
function priceElOf(el){var cands=[...el.querySelectorAll("*")].filter(x=>/\d[\d.\s]*\s*MT/.test(x.textContent)&&!x.querySelector("h2,h3,h4"));
  return cands.sort((a,b)=>a.textContent.length-b.textContent.length)[0]}
function cards(){var cand=[];document.querySelectorAll("article,li,button.card,.card,.pkCard").forEach(function(el){
  if(inModal(el)||el.closest("#acPanel"))return;
  var hd=el.querySelector("h2,h3,h4");if(!hd)return;
  if(!/\d[\d.\s]*\s*MT/.test(el.textContent))return;
  if(el.querySelectorAll("h2,h3,h4").length>1)return;
  cand.push(el)});
  return cand.filter(el=>!cand.some(o=>o!==el&&o.contains(el))).map(function(el){
    if(!el.dataset.acOrig)el.dataset.acOrig=(el.querySelector("h2,h3,h4")||{}).textContent.trim();
    var pe=priceElOf(el),descEl=el.querySelector("p");
    return{el:el,name:el.dataset.acOrig,price:pe?pe.textContent.trim():"",
      desc:descEl?descEl.textContent.trim():"",img:el.querySelector("img"),
      cat:el.dataset.cat||el.dataset.category||ctxOf(el)||"Geral",grid:el.parentElement}})}
function filterBtns(){var out=[];document.querySelectorAll("#filters button,[data-filter],[data-cat],.filters button,.filter button").forEach(function(b){
  if(inModal(b))return;var t=b.textContent.trim();if(t&&t.length<40)out.push({el:b,name:t})});return out}
function categories(){var set={};filterBtns().forEach(f=>{if(!/^(todos|todas|all)$/i.test(f.name))set[f.name]=1});
  cards().forEach(c=>{if(c.cat)set[c.cat]=1});S.catsAdded.forEach(c=>set[c]=1);
  Object.keys(S.catRenames).forEach(k=>{if(set[k]){delete set[k];set[S.catRenames[k]]=1}});
  return Object.keys(set).filter(c=>!S.catsHidden[c])}
function itemCat(c){return S.itemCat[c.name]||S.catRenames[c.cat]||c.cat}
function apply(){
  if(applying)return;applying=true;
  try{
    textEls().forEach(function(t){if(S.texts[t.key]!=null&&t.el.childNodes.length){
      var nodes=[...t.el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());
      if(nodes.length===1&&nodes[0].textContent.trim()!==S.texts[t.key])nodes[0].textContent=S.texts[t.key];
      else if(nodes.length>1&&t.el.textContent.trim()!==S.texts[t.key]&&!t.el.querySelector("a,button,img"))t.el.textContent=S.texts[t.key];}});
    mediaEls().forEach(function(m){if(S.media[m.key]&&m.el.getAttribute("src")!==S.media[m.key]){m.el.src=S.media[m.key];if(m.video)m.el.load&&m.el.load()}});
    linkEls().forEach(function(l){if(S.links[l.key])l.el.setAttribute("href",S.links[l.key])});
    filterBtns().forEach(function(f){if(S.catRenames[f.name])f.el.textContent=S.catRenames[f.name];
      if(S.catsHidden[f.name]||S.catsHidden[S.catRenames[f.name]])f.el.style.display="none"});
    cards().forEach(function(c){var ed=S.itemEdits[c.name];
      c.el.style.display=S.hiddenItems[c.name]?"none":"";
      if(ed){var h=c.el.querySelector("h2,h3,h4");if(h&&ed.name)h.textContent=ed.name;
        var pe=priceElOf(c.el);
        if(pe&&ed.price)pe.textContent=ed.price;
        var de=c.el.querySelector("p");if(de&&ed.desc)de.textContent=ed.desc;
        if(c.img&&ed.img&&c.img.getAttribute("src")!==ed.img)c.img.src=ed.img;}
      c.el.dataset.acCat=itemCat(c);});
    S.addedItems.forEach(function(it){if(document.querySelector('[data-ac-added="'+it.id+'"]'))return;
      var grid=byPath(it.grid);if(!grid)return;var tpl=[...grid.children].find(x=>x.querySelector("h2,h3,h4")&&/MT/.test(x.textContent))||grid.firstElementChild;
      if(!tpl)return;var node=tpl.cloneNode(true);node.dataset.acAdded=it.id;node.dataset.acOrig=it.name;
      node.removeAttribute("onclick");node.querySelectorAll("[onclick]").forEach(x=>x.removeAttribute("onclick"));
      var h=node.querySelector("h2,h3,h4");if(h)h.textContent=it.name;
      var pe=priceElOf(node);
      if(pe)pe.textContent=it.price;var de=node.querySelector("p");if(de)de.textContent=it.desc||"";
      var im=node.querySelector("img");if(im&&it.img)im.src=it.img;
      node.dataset.acCat=it.cat;node.style.display=S.hiddenItems[it.name]?"none":"";
      node.addEventListener("click",function(){alert(it.name+"\n"+it.price+"\n"+(it.desc||"")+"\n\nPara encomendar/reservar, fale connosco no chat da sua conta.")});
      grid.appendChild(node)});
    if(S.settings.nome){document.title=S.settings.nome+" — "+document.title.split("—").slice(1).join("—").trim();
      document.querySelectorAll(".logo,.flogo,.brand,[class*=logo]").forEach(function(l){
        if(!inModal(l)&&l.textContent.trim().length<30)l.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.trim())n.textContent=S.settings.nome})})}
    if(S.settings.whatsapp&&!document.getElementById("acWa")){
      var a=document.createElement("a");a.id="acWa";a.target="_blank";a.rel="noopener";
      a.href="https://wa.me/"+S.settings.whatsapp.replace(/\D/g,"");
      a.textContent="WhatsApp";a.style.cssText="position:fixed;right:14px;bottom:14px;z-index:9998;background:#25d366;color:#fff;padding:12px 18px;border-radius:999px;font:700 14px system-ui;text-decoration:none;box-shadow:0 6px 20px #0005";
      document.body.appendChild(a)}
    showReplies();
  }finally{applying=false}}
/* ---- chat: respostas visíveis ao cliente ---- */
function myConv(){try{return localStorage.getItem(SLUG+"_conv")||localStorage.getItem(SLUG.replace("detailing","")+"_conv")||""}catch(e){return""}}
async function fetchReplies(){
  var out=S.replies.slice();
  try{if(typeof api==="function"&&myConv()){var rows=await api("/rest/v1/rpc/get_site_chat_messages","POST",
    {p_site:SLUG,p_conversation:myConv()});
    (rows||[]).filter(r=>r.sender==="admin").forEach(r=>out.push({text:String(r.message).replace(/^[^:]+:\s/,""),at:r.created_at}))}}catch(e){}
  return out}
async function showReplies(){
  var logged=false;try{logged=!!(localStorage.getItem(SLUG+"_token")||localStorage.getItem("nav_user")||
    localStorage.getItem("onix_session")||localStorage.getItem("pata_user")||localStorage.getItem("florea_session"))}catch(e){}
  if(!logged||document.getElementById("acReplies"))return;
  var reps=await fetchReplies();if(!reps.length)return;
  var d=document.createElement("div");d.id="acReplies";
  d.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9997;background:#111;color:#fff;border-radius:16px;padding:14px 16px;font:14px system-ui;box-shadow:0 10px 30px #0008;max-height:40vh;overflow:auto";
  d.innerHTML="<b>Respostas da "+esc(BRAND)+"</b><button style='float:right;background:none;border:0;color:#fff;font-size:18px' onclick=\"this.parentNode.remove()\">×</button>"+
    reps.slice(-10).map(r=>"<p style='margin:8px 0'>"+esc(r.text)+"</p>").join("");
  document.body.appendChild(d)}
/* ---- painel ---- */
var CSS="#acPanel{position:fixed;inset:0;z-index:99999;background:#f6f4ef;color:#1c1a17;font:15px system-ui;overflow:auto}"+
"#acPanel .wrap{max-width:760px;margin:0 auto;padding:18px 16px 60px}#acPanel h2{font-size:22px;margin:6px 0}"+
"#acPanel .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}#acPanel .tabs button{padding:9px 13px;border-radius:999px;border:1px solid #ccc;background:#fff;cursor:pointer}"+
"#acPanel .tabs button.on{background:#1c1a17;color:#fff}#acPanel label{display:block;font-weight:700;margin:14px 0 5px;font-size:13px}"+
"#acPanel input,#acPanel textarea,#acPanel select{width:100%;padding:11px;border:1px solid #ccc;border-radius:10px;background:#fff;box-sizing:border-box;font:inherit}"+
"#acPanel .card{background:#fff;border:1px solid #e3ded2;border-radius:14px;padding:14px;margin:12px 0}"+
"#acPanel .btn{background:#1c1a17;color:#fff;border:0;padding:12px 18px;border-radius:999px;cursor:pointer;font-weight:700;margin:8px 6px 0 0}"+
"#acPanel .btn.ghost{background:#fff;color:#1c1a17;border:1px solid #bbb}#acPanel .btn.danger{background:#b3261e}"+
"#acPanel img.thumb{width:90px;height:70px;object-fit:cover;border-radius:8px}#acPanel .mut{color:#6f6a5f;font-size:13px}"+
"#acPanel .row{display:flex;gap:10px;align-items:flex-start}#acPanel .row>*{flex:1}";
function panel(html){var p=document.getElementById("acPanel");if(!p){p=document.createElement("div");p.id="acPanel";
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);document.body.appendChild(p)}
  p.innerHTML='<div class="wrap">'+html+"</div>";p.style.display="block";document.body.style.overflow="hidden";return p}
function closePanel(){var p=document.getElementById("acPanel");if(p)p.style.display="none";document.body.style.overflow="";apply()}
function isAdmin(){return sessionStorage.getItem(SESS)==="1"}
async function login(){
  panel("<h2>Área admin — "+esc(BRAND)+"</h2><p class='mut'>Senha admin (inicial: admin123 — troque no painel) "+
   "ou e-mail admin Supabase + a sua senha.</p>"+
   "<label>E-mail admin (só se usar Supabase)</label><input id='acEmail' type='email' autocomplete='username'>"+
   "<label>Senha</label><input id='acPass' type='password' autocomplete='current-password'>"+
   "<p id='acErr' style='color:#b3261e'></p><button class='btn' id='acGo'>Entrar</button>"+
   "<button class='btn ghost' id='acClose'>Voltar ao site</button>");
  document.getElementById("acClose").onclick=closePanel;
  document.getElementById("acGo").onclick=async function(){
    var em=document.getElementById("acEmail").value.trim().toLowerCase(),pw=document.getElementById("acPass").value;
    var want=S.passHash||await hash("admin123");
    if(await hash(pw)===want){sessionStorage.setItem(SESS,"1");return home()}
    var adminEmail=(typeof SB_ADMIN!=="undefined"&&SB_ADMIN)||(typeof ADMIN_EMAIL!=="undefined"&&ADMIN_EMAIL)||"";
    if(em&&adminEmail&&em===adminEmail&&typeof sbAuth==="function"){
      try{if(await sbAuth(em,pw,false)){sessionStorage.setItem(SESS,"1");sessionStorage.setItem(SESS+"_sb","1");return home()}}catch(e){}}
    document.getElementById("acErr").textContent="Senha incorreta."};}
var TABS=[["conteudo","Conteúdo"],["media","Fotos e vídeos"],["itens","Produtos / Serviços"],
 ["categorias","Categorias"],["contactos","Contactos e taxas"],["botoes","Botões e links"],
 ["pedidos","Pedidos e clientes"],["chat","Chat"],["conta","Senha e cópia"]];
function home(tab){tab=tab||"conteudo";
  var head="<h2>Painel admin — "+esc(BRAND)+"</h2><p class='mut'>Edições guardadas neste aparelho e aplicadas ao site. "+
   "Pedidos/chat: Supabase quando há sessão admin Supabase; senão, registos deste aparelho. Pagamento online fica para depois.</p>"+
   "<div class='tabs'>"+TABS.map(t=>"<button data-tab='"+t[0]+"' class='"+(t[0]===tab?"on":"")+"'>"+t[1]+"</button>").join("")+"</div>"+
   "<button class='btn ghost' id='acView'>Ver site</button><button class='btn ghost' id='acOut'>Sair</button><div id='acBody'></div>";
  panel(head);
  document.querySelectorAll("#acPanel [data-tab]").forEach(b=>b.onclick=()=>home(b.dataset.tab));
  document.getElementById("acView").onclick=closePanel;
  document.getElementById("acOut").onclick=function(){sessionStorage.removeItem(SESS);closePanel()};
  ({conteudo:tabConteudo,media:tabMedia,itens:tabItens,categorias:tabCategorias,contactos:tabContactos,
    botoes:tabBotoes,pedidos:tabPedidos,chat:tabChat,conta:tabConta}[tab])(document.getElementById("acBody"))}
function tabConteudo(el){
  el.innerHTML="<p class='mut'>Nome/logo, hero e todas as secções: edite qualquer texto e guarde. "+
   "Morada, cidade e horários também aparecem aqui e em Contactos.</p>"+
   "<label>Procurar texto</label><input id='acQ' placeholder='ex.: horário, endereço, hero…'><div id='acList'></div>";
  var items=textEls();
  function render(q){document.getElementById("acList").innerHTML=items.filter(t=>!q||
    (t.text+" "+t.ctx).toLowerCase().includes(q)).slice(0,120).map(function(t,i){
    return "<div class='card'><div class='mut'>"+esc(t.ctx||"site")+" · "+esc(t.el.tagName.toLowerCase())+"</div>"+
    "<textarea rows='2' data-k='"+esc(t.key)+"'>"+esc(S.texts[t.key]!=null?S.texts[t.key]:t.text)+"</textarea></div>"}).join("")+
    "<button class='btn' id='acSaveT'>Guardar textos</button>";
    document.getElementById("acSaveT").onclick=function(){
      document.querySelectorAll("#acList textarea").forEach(function(ta){
        var orig=items.find(t=>t.key===ta.dataset.k);
        if(orig&&ta.value.trim()!==orig.text)S.texts[ta.dataset.k]=ta.value.trim();
        else delete S.texts[ta.dataset.k]});
      if(save()){apply();alert("Textos guardados. Toque em «Ver site» para confirmar.")}}}
  render("");document.getElementById("acQ").oninput=function(){render(this.value.toLowerCase())}}
function fileToData(file,video,cb){
  if(video){if(file.size>4500000){alert("Vídeo grande para guardar no aparelho (máx. ~4,5 MB). Comprima e tente outra vez.");return}
    var r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(file);return}
  var img=new Image();img.onload=function(){var c=document.createElement("canvas");
    var sc=Math.min(1,1600/Math.max(img.width,img.height));
    c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);cb(c.toDataURL("image/jpeg",0.82))};
  img.src=URL.createObjectURL(file)}
function tabMedia(el){
  el.innerHTML="<p class='mut'>Troque qualquer foto/vídeo (logo, hero, secções, produtos) por ficheiro do telemóvel. Nunca por link.</p>"+
   mediaEls().map(function(m,i){return "<div class='card'><div class='row'><div>"+
    (m.video?"<div class='mut'>Vídeo</div>":"<img class='thumb' src='"+esc(S.media[m.key]||m.el.getAttribute("src")||"")+"'>")+
    "</div><div><div class='mut'>"+esc(m.ctx||"site")+" · "+esc(m.label)+"</div>"+
    "<input type='file' accept='"+(m.video?"video/*":"image/*")+"' data-mk='"+esc(m.key)+"' data-v='"+(m.video?1:0)+"'>"+
    (S.media[m.key]?"<button class='btn ghost' data-rm='"+esc(m.key)+"'>Repor original</button>":"")+
    "</div></div></div>"}).join("");
  el.querySelectorAll("input[type=file]").forEach(function(inp){inp.onchange=function(){
    if(!inp.files[0])return;fileToData(inp.files[0],inp.dataset.v==="1",function(data){
      S.media[inp.dataset.mk]=data;if(save()){apply();home("media");alert("Media guardada e aplicada ao site.")}})}});
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=function(){delete S.media[b.dataset.rm];save();location.reload()})}
function tabItens(el){
  var cs=cards(),cats=categories();
  el.innerHTML="<p class='mut'>Editar nome, preço, descrição, foto e categoria; apagar (esconder) ou adicionar novo.</p>"+
   cs.map(function(c,i){var ed=S.itemEdits[c.name]||{};var added=c.el.dataset.acAdded;
    return "<div class='card'><b>"+esc(ed.name||c.name)+"</b>"+(S.hiddenItems[c.name]?" <span class='mut'>(apagado/escondido)</span>":"")+
    "<label>Nome</label><input data-f='name' data-i='"+i+"' value='"+esc(ed.name||c.name)+"'>"+
    "<label>Preço (ex.: 450 MT)</label><input data-f='price' data-i='"+i+"' value='"+esc(ed.price||c.price)+"'>"+
    "<label>Descrição</label><textarea rows='2' data-f='desc' data-i='"+i+"'>"+esc(ed.desc||c.desc)+"</textarea>"+
    "<label>Categoria</label><select data-f='cat' data-i='"+i+"'>"+cats.map(k=>"<option "+(itemCat(c)===k?"selected":"")+">"+esc(k)+"</option>").join("")+"</select>"+
    "<label>Foto (ficheiro)</label><input type='file' accept='image/*' data-f='img' data-i='"+i+"'>"+
    "<button class='btn' data-save='"+i+"'>Guardar</button>"+
    "<button class='btn "+(S.hiddenItems[c.name]?"ghost":"danger")+"' data-del='"+i+"'>"+(S.hiddenItems[c.name]?"Repor":"Apagar")+"</button></div>"}).join("")+
   "<div class='card'><b>Novo produto/serviço</b>"+
   "<label>Nome</label><input id='acNewName'><label>Preço (ex.: 500 MT)</label><input id='acNewPrice'>"+
   "<label>Descrição</label><textarea id='acNewDesc' rows='2'></textarea>"+
   "<label>Categoria</label><select id='acNewCat'>"+cats.map(k=>"<option>"+esc(k)+"</option>").join("")+"</select>"+
   "<label>Foto (ficheiro)</label><input type='file' id='acNewImg' accept='image/*'>"+
   "<button class='btn' id='acAdd'>Adicionar ao site</button></div>";
  function val(i,f){var x=el.querySelector("[data-f='"+f+"'][data-i='"+i+"']");return x?x.value.trim():""}
  el.querySelectorAll("[data-save]").forEach(function(b){b.onclick=function(){var i=+b.dataset.save,c=cs[i];
    var ed=S.itemEdits[c.name]||{};ed.name=val(i,"name");ed.price=val(i,"price");ed.desc=val(i,"desc");
    S.itemEdits[c.name]=ed;S.itemCat[c.name]=val(i,"cat");
    var f=el.querySelector("[data-f='img'][data-i='"+i+"']");
    function done(){if(save()){apply();alert("Guardado. Veja no site.")}}
    if(f&&f.files[0])fileToData(f.files[0],false,function(d){ed.img=d;done()});else done()}});
  el.querySelectorAll("[data-del]").forEach(function(b){b.onclick=function(){var c=cs[+b.dataset.del];
    if(S.hiddenItems[c.name])delete S.hiddenItems[c.name];else S.hiddenItems[c.name]=1;
    save();apply();home("itens")}});
  document.getElementById("acAdd").onclick=function(){
    var name=document.getElementById("acNewName").value.trim();
    if(!name||!cs.length)return alert("Escreva o nome.");
    var it={id:"a"+Date.now(),name:name,price:document.getElementById("acNewPrice").value.trim()||"— MT",
      desc:document.getElementById("acNewDesc").value.trim(),cat:document.getElementById("acNewCat").value,
      grid:pathOf(cs[0].grid),img:""};
    var f=document.getElementById("acNewImg");
    function done(){S.addedItems.push(it);S.itemCat[name]=it.cat;
      if(save()){apply();home("itens");alert("Adicionado ao site na categoria "+it.cat+".")}}
    if(f.files[0])fileToData(f.files[0],false,function(d){it.img=d;done()});else done()}}
function tabCategorias(el){
  var cats=categories();
  el.innerHTML="<p class='mut'>Adicionar, renomear e apagar categorias. Atribua produtos/serviços em Produtos/Serviços. "+
   "Categoria nova aparece como filtro no site.</p>"+
   cats.map(function(c,i){return "<div class='card'><div class='row'><input id='acCat"+i+"' value='"+esc(c)+"'>"+
    "<button class='btn' data-ren='"+i+"'>Renomear</button>"+
    "<button class='btn danger' data-delc='"+i+"'>Apagar</button></div></div>"}).join("")+
   "<div class='card'><b>Nova categoria</b><label>Nome</label><input id='acNewCatName'>"+
   "<button class='btn' id='acAddCat'>Adicionar categoria</button></div>";
  el.querySelectorAll("[data-ren]").forEach(function(b){b.onclick=function(){var old=cats[+b.dataset.ren];
    var nw=document.getElementById("acCat"+b.dataset.ren).value.trim();if(!nw||nw===old)return;
    Object.keys(S.catRenames).forEach(k=>{if(S.catRenames[k]===old)S.catRenames[k]=nw});
    if(!Object.values(S.catRenames).includes(nw))S.catRenames[old]=nw;
    S.catsAdded=S.catsAdded.map(c=>c===old?nw:c);
    Object.keys(S.itemCat).forEach(k=>{if(S.itemCat[k]===old)S.itemCat[k]=nw});
    S.addedItems.forEach(it=>{if(it.cat===old)it.cat=nw});
    save();apply();home("categorias");alert("Categoria renomeada para "+nw+".")}});
  el.querySelectorAll("[data-delc]").forEach(function(b){b.onclick=function(){var c=cats[+b.dataset.delc];
    if(!confirm("Apagar a categoria "+c+"? Os itens ficam sem filtro dessa categoria."))return;
    S.catsAdded=S.catsAdded.filter(x=>x!==c);S.catsHidden[c]=1;
    Object.keys(S.catRenames).forEach(k=>{if(S.catRenames[k]===c)S.catsHidden[k]=1});
    save();apply();home("categorias")}});
  document.getElementById("acAddCat").onclick=function(){
    var n=document.getElementById("acNewCatName").value.trim();if(!n)return;
    if(!S.catsAdded.includes(n))S.catsAdded.push(n);delete S.catsHidden[n];
    save();apply();home("categorias");alert("Categoria "+n+" criada. Atribua itens em Produtos/Serviços; o filtro aparece no site.")}}
function tabContactos(el){
  var st=S.settings;
  var F=[["nome","Nome da marca / logo"],["morada","Morada"],["cidade","Cidade / zona"],
   ["telefone","Telefone"],["whatsapp","WhatsApp (número com indicativo, ex.: 25884… )"],
   ["email","E-mail"],["horarios","Horários"],["taxaEntrega","Taxa de entrega / serviço (MT)"],
   ["taxaEntrega2","Taxa 2 — outra zona (MT, se houver)"]];
  el.innerHTML="<p class='mut'>Ao guardar, morada/cidade/horários/telefone/e-mail substituem os textos iguais no site; "+
   "WhatsApp cria o botão verde. Textos soltos também se editam em Conteúdo.</p>"+
   F.map(f=>"<label>"+f[1]+"</label><input id='acS_"+f[0]+"' value='"+esc(st[f[0]]||"")+"'>").join("")+
   "<button class='btn' id='acSaveS'>Guardar contactos e taxas</button>";
  document.getElementById("acSaveS").onclick=function(){
    F.forEach(function(f){var v=document.getElementById("acS_"+f[0]).value.trim();
      var old=S.settings[f[0]];S.settings[f[0]]=v;
      if(v&&old&&old!==v){textEls().forEach(function(t){var cur=S.texts[t.key]!=null?S.texts[t.key]:t.text;
        if(cur.includes(old))S.texts[t.key]=cur.split(old).join(v)})}
      if(v&&!old&&["morada","cidade","horarios"].includes(f[0])){
        /* primeira vez: substituir a linha de contacto detetada */
        var cand=textEls().find(t=>/endere|morada|hor[aá]rio|seg|avenida|av\.|rua|bairro/i.test(t.text)&&t.text.length<160);
        if(cand&&f[0]==="morada")S.texts[cand.key]=v+(S.settings.cidade?", "+S.settings.cidade:"")}});
    if(S.settings.telefone)linkEls().forEach(function(l){if(l.href.startsWith("tel:"))
      S.links[l.key]="tel:"+S.settings.telefone.replace(/[^\d+]/g,"")});
    if(S.settings.email)linkEls().forEach(function(l){if(l.href.startsWith("mailto:"))
      S.links[l.key]="mailto:"+S.settings.email});
    var wa=document.getElementById("acWa");if(wa)wa.remove();
    if(save()){apply();alert("Contactos e taxas guardados.")}}}
function tabBotoes(el){
  el.innerHTML="<p class='mut'>Texto do botão/link edita-se em Conteúdo; aqui muda-se o destino (link).</p>"+
   linkEls().slice(0,80).map(function(l,i){return "<div class='card'><b>"+esc(l.text||"(sem texto)")+"</b>"+
    "<label>Destino</label><input data-lk='"+esc(l.key)+"' value='"+esc(S.links[l.key]||l.href)+"'></div>"}).join("")+
   "<button class='btn' id='acSaveL'>Guardar destinos</button>";
  document.getElementById("acSaveL").onclick=function(){
    el.querySelectorAll("[data-lk]").forEach(function(inp){S.links[inp.dataset.lk]=inp.value.trim()});
    if(save()){apply();alert("Destinos guardados.")}}}
function localData(){
  function g(k,d){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch(e){return d}}
  var orders=[],msgs=[],users=[];
  orders=orders.concat(g("nav_records",[]).map(r=>({ref:r.num||r.when,cliente:r.who,item:r.type+" — "+r.item,total:r.price,estado:"",extra:r.when})));
  orders=orders.concat(g("onix_books",[]).map(r=>({ref:r.date+" "+r.time,cliente:r.name+" · "+r.email,item:r.pack,total:"",estado:r.status,extra:r.car+" · "+(r.note||"")})));
  orders=orders.concat(g("pata_orders",[]).map(r=>({ref:r.ref,cliente:r.name||r.email||"",item:r.items||"",total:r.total,estado:r.status,extra:r.pay||""})));
  orders=orders.concat(g("florea_orders",[]).map(r=>({ref:r.ref||r.data||"",cliente:r.nome||r.email||"",item:r.produto||r.item||"",total:r.total||r.preco||"",estado:r.estado||r.status||"",extra:r.pagamento||""})));
  msgs=msgs.concat(g("nav_msgs",[]).map(m=>({de:m.who||"Cliente",texto:m.text||m.txt||m})));
  msgs=msgs.concat(g("onix_msgs",[]).map(m=>({de:m.name+" · "+m.email,texto:m.txt,conv:""})));
  msgs=msgs.concat(g("pata_msgs",[]).map(m=>({de:m.name+" · "+m.contact,texto:m.text,conv:""})));
  msgs=msgs.concat(g("florea_msgs",[]).map(m=>({de:m.nome+" · "+m.email,texto:"["+(m.assunto||"")+"] "+m.texto,conv:""})));
  var pu=g("pata_users",[]);if(Array.isArray(pu))users=users.concat(pu.map(u=>({nome:u.name,email:u.email})));
  var fu=g("florea_users",{});Object.keys(fu).forEach(e=>users.push({nome:fu[e].nome,email:e}));
  var pend=g(SLUG+"_sb_pendente",[]);
  return{orders:orders,msgs:msgs,users:users,pendentes:pend}}
async function sbData(){
  if(typeof api!=="function")return null;
  var tok="";try{tok=localStorage.getItem(SLUG+"_token")||localStorage.getItem(SLUG.replace("detailing","")+"_token")||""}catch(e){}
  if(!tok)return null;
  try{var o=await api("/rest/v1/site_orders?site=eq."+SLUG+"&order=created_at.desc&limit=50","GET",null,tok);
    var c=[];try{c=await api("/rest/v1/site_chat_messages?site=eq."+SLUG+"&order=created_at.desc&limit=100","GET",null,tok)}catch(e){}
    return{orders:o||[],chat:c||[],tok:tok}}catch(e){return null}}
async function tabPedidos(el){
  el.innerHTML="<p class='mut'>A carregar…</p>";
  var loc=localData(),sb=await sbData();
  var orders=loc.orders.slice();
  if(sb)sb.orders.forEach(function(r){orders.unshift({ref:r.order_number,cliente:(r.customer_name||"")+" · "+(r.email||"")+" "+(r.phone||""),
    item:(r.items||[]).map(i=>i.nome||i.produto||"").join(", "),total:r.total,estado:r.status,extra:r.notes||"",id:r.id})});
  var clientes={};loc.users.forEach(u=>clientes[u.email]=u.nome);
  orders.forEach(o=>{if(o.cliente)clientes[o.cliente]=clientes[o.cliente]||""});
  el.innerHTML="<p class='mut'>"+(sb?"Ligado ao Supabase.":"Sem sessão Supabase admin: a mostrar registos deste aparelho. Entre com e-mail admin Supabase para ver todos.")+
   (loc.pendentes.length?" · "+loc.pendentes.length+" envio(s) pendente(s) neste aparelho.":"")+"</p>"+
   "<h3>Pedidos / reservas ("+orders.length+")</h3>"+
   (orders.length?orders.map(function(o,i){var st=S.orderStatus[o.ref]||o.estado||"Pendente";
     return "<div class='card'><b>"+esc(o.ref||"")+"</b> · "+esc(o.item||"")+"<br>"+esc(o.cliente||"")+
     "<br>Total: "+esc(o.total===""?"—":o.total+" MT")+" · "+esc(o.extra||"")+
     "<label>Estado</label><select data-ost='"+i+"'>"+["Pendente","Confirmado","A preparar","Entregue / Concluído","Cancelado"]
       .map(x=>"<option "+(st===x?"selected":"")+">"+x+"</option>").join("")+"</select></div>"}).join("")
     :"<p>Sem pedidos ainda.</p>")+
   "<h3>Clientes ("+Object.keys(clientes).length+")</h3>"+
   (Object.keys(clientes).length?Object.keys(clientes).map(e=>"<div class='card'>"+esc(clientes[e]||"")+" "+esc(e)+"</div>").join(""):"<p>Sem clientes registados neste aparelho.</p>");
  el.querySelectorAll("[data-ost]").forEach(function(sel){sel.onchange=async function(){
    var o=orders[+sel.dataset.ost];S.orderStatus[o.ref]=sel.value;save();
    if(sb&&o.id){try{await api("/rest/v1/site_orders?id=eq."+o.id,"PATCH",{status:sel.value},sb.tok)}catch(e){}}
    alert("Estado guardado: "+sel.value)}})}
async function tabChat(el){
  el.innerHTML="<p class='mut'>A carregar…</p>";
  var loc=localData(),sb=await sbData(),convs={};
  loc.msgs.forEach(m=>{(convs[m.de]=convs[m.de]||[]).push({de:m.de,texto:m.texto})});
  if(sb)sb.chat.forEach(function(r){var k=r.conversation_id||"geral";
    (convs[k]=convs[k]||[]).push({de:r.sender,texto:r.message,conv:r.conversation_id})});
  S.replies.forEach(r=>{(convs[r.conv||"respostas"]=convs[r.conv||"respostas"]||[]).push({de:"admin (eu)",texto:r.text})});
  var keys=Object.keys(convs);
  el.innerHTML="<p class='mut'>Responder aqui: a resposta fica guardada e o cliente vê-a no site (e no Supabase, com sessão admin).</p>"+
   (keys.length?keys.map(function(k,i){return "<div class='card'><b>"+esc(k)+"</b>"+
     convs[k].slice(-12).map(m=>"<p><b>"+esc(m.de)+":</b> "+esc(m.texto)+"</p>").join("")+
     "<label>Responder</label><textarea rows='2' id='acRep"+i+"'></textarea>"+
     "<button class='btn' data-rep='"+i+"' data-conv='"+esc(k)+"'>Enviar resposta</button></div>"}).join("")
     :"<p>Sem mensagens ainda.</p>");
  el.querySelectorAll("[data-rep]").forEach(function(b){b.onclick=async function(){
    var txt=document.getElementById("acRep"+b.dataset.rep).value.trim();if(!txt)return;
    var conv=/^[0-9a-f-]{36}$/.test(b.dataset.conv)?b.dataset.conv:(myConv()||"");
    S.replies.push({conv:conv,text:txt,at:new Date().toISOString()});save();
    var sent=false;
    if(sb&&conv){try{await api("/rest/v1/site_chat_messages","POST",
      {site:SLUG,conversation_id:conv,sender:"admin",message:BRAND+": "+txt},sb.tok);sent=true}catch(e){}}
    alert(sent?"Resposta enviada (Supabase + guardada).":"Resposta guardada; o cliente vê-a neste aparelho. Para chegar a outro aparelho, entre com o e-mail admin Supabase.");
    home("chat")}}) }
function tabConta(el){
  el.innerHTML="<div class='card'><b>Trocar senha admin</b>"+
   "<label>Nova senha</label><input id='acNewPass' type='password'>"+
   "<button class='btn' id='acChPass'>Guardar nova senha</button>"+
   "<p class='mut'>A senha inicial admin123 deixa de funcionar depois da troca (neste aparelho).</p></div>"+
   "<div class='card'><b>Cópia das edições</b><p class='mut'>Exporte para guardar/passsar a outro aparelho; importe para repor.</p>"+
   "<button class='btn' id='acExp'>Exportar cópia</button>"+
   "<label>Importar cópia</label><input type='file' id='acImp' accept='.json,application/json'>"+
   "<button class='btn danger' id='acReset'>Apagar todas as edições (repor original)</button></div>";
  document.getElementById("acChPass").onclick=async function(){
    var v=document.getElementById("acNewPass").value;if(v.length<6)return alert("Senha com pelo menos 6 caracteres.");
    S.passHash=await hash(v);if(save())alert("Senha admin trocada.")};
  document.getElementById("acExp").onclick=function(){
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));
    a.download=SLUG+"-admin-copia.json";a.click()};
  document.getElementById("acImp").onchange=function(){var f=this.files[0];if(!f)return;
    f.text().then(function(t){try{S=JSON.parse(t);save();alert("Cópia importada.");location.reload()}
      catch(e){alert("Ficheiro inválido.")}})};
  document.getElementById("acReset").onclick=function(){
    if(confirm("Apagar todas as edições admin e repor o site original?")){
      localStorage.removeItem(KEY);location.reload()}}}
/* ---- entrada ---- */
function openAdminCompleto(){isAdmin()?home():login()}
window.openAdminCompleto=openAdminCompleto;
function hook(){
  apply();
  var foot=document.querySelector("footer");
  if(foot&&!document.getElementById("acFootLink")){
    var a=document.createElement("a");a.id="acFootLink";a.href="#admin";a.textContent="Área admin";
    a.style.cssText="display:inline-block;margin:10px;font:inherit;color:inherit;opacity:.75";
    a.onclick=function(e){e.preventDefault();openAdminCompleto()};foot.appendChild(a)}
  document.addEventListener("click",function(e){
    var t=e.target.closest("a,button");if(!t||t.id==="acFootLink"||t.closest("#acPanel"))return;
    if(/área da (equipa|proprietária|loja)|admin/i.test(t.textContent)&&t.textContent.trim().length<40){
      e.preventDefault();e.stopPropagation();openAdminCompleto()}},true);
  if(location.hash==="#admin")openAdminCompleto();
  var mo=new MutationObserver(function(){if(!applying&&!document.getElementById("acPanel")?.offsetParent)
    setTimeout(apply,300)});
  mo.observe(document.body,{childList:true,subtree:true});
  /* filtro por categoria nova/atribuída */
  document.addEventListener("click",function(e){
    var b=e.target.closest("#acCatBar button");if(!b)return;
    var cat=b.dataset.cat;
    cards().forEach(function(c){c.el.style.display=
      (cat==="__all"||itemCat(c)===cat)&&!S.hiddenItems[c.name]?"":"none"});
    document.querySelectorAll("#acCatBar button").forEach(x=>x.style.fontWeight=x===b?"800":"400")});
  if(S.catsAdded.length&&!document.getElementById("acCatBar")){
    var cs=cards();if(cs.length){var bar=document.createElement("div");bar.id="acCatBar";
      bar.style.cssText="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:14px";
      bar.innerHTML="<button data-cat='__all'>Todos</button>"+
        categories().map(c=>"<button data-cat='"+esc(c)+"'>"+esc(c)+"</button>").join("");
      bar.querySelectorAll("button").forEach(function(x){x.style.cssText=
        "padding:9px 16px;border-radius:999px;border:1px solid #999;background:transparent;color:inherit;cursor:pointer;font:inherit"});
      cs[0].grid.parentElement.insertBefore(bar,cs[0].grid)}}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",hook);else hook();
setTimeout(apply,800);setTimeout(apply,2500);
})();
