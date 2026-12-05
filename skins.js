/* زر مظهر البوابة 🎨: يحفظ اختيار المستخدم في جهازه ويطبّقه فورًا */
(function(){
  var SKINS=[
    {id:'',      name:'الكلاسيكي', bg:'#eee4cf', card:'#f8f2e6', a:'#7a2630', g:['#178a6e','#1a5fae']},
    {id:'night', name:'الليل',     bg:'#0f1726', card:'#1a2438', a:'#e3b55b', g:['#d6a640','#b27a22']},
    {id:'brown', name:'البني', bg:'#e6d3bf', card:'#fbf5ee', a:'#6b4123', g:['#93603a','#5b3a20']},
    {id:'oasis', name:'الواحة',    bg:'#edf2e3', card:'#fbfcf6', a:'#3d6b27', g:['#4f8f31','#a5792a']},
    {id:'rose',  name:'الورد',     bg:'#f8ecf2', card:'#fffafc', a:'#b0386c', g:['#c93f7e','#7a3fa6']}
  ];
  var KEY='portalSkin';
  function get(){ try{ return localStorage.getItem(KEY)||''; }catch(e){ return ''; } }
  function apply(id){
    if(id) document.documentElement.setAttribute('data-skin',id); else document.documentElement.removeAttribute('data-skin');
    var m=document.querySelector('meta[name="theme-color"]'), s=SKINS.filter(function(x){return x.id===id;})[0]||SKINS[0];
    if(m) m.setAttribute('content',s.bg);
  }
  function set(id){ try{ id?localStorage.setItem(KEY,id):localStorage.removeItem(KEY); }catch(e){} apply(id); }
  apply(get());
  /* عند الطباعة يعود المظهر الكلاسيكي حتى تخرج الورقة واضحة */
  window.addEventListener('beforeprint',function(){ document.documentElement.removeAttribute('data-skin'); });
  window.addEventListener('afterprint',function(){ apply(get()); });
  window.openSkins=function(){
    var cur=get(), bg=document.createElement('div'); bg.className='sk-bg';
    bg.innerHTML='<div class="sk-sheet" role="dialog" aria-label="مظهر البوابة"><div class="grab"></div><h4>مظهر البوابة</h4><p>اختر المظهر الذي يعجبك، ويمكنك تغييره متى شئت.</p><div class="sk-grid">'+
      SKINS.map(function(s){ return '<button class="sk-opt" role="radio" aria-checked="'+(s.id===cur)+'" data-id="'+s.id+'"><div class="sk-sw" style="background:'+s.bg+'">'+
        '<s style="background:'+s.a+'"></s><u style="background:'+s.a+'"></u><b style="background:linear-gradient(90deg,'+s.g[0]+','+s.g[1]+')"></b></div><span>'+s.name+'</span></button>'; }).join('')+
      '</div></div>';
    bg.onclick=function(e){ if(e.target===bg) bg.remove(); };
    bg.querySelectorAll('.sk-opt').forEach(function(b){ b.onclick=function(){ set(b.dataset.id);
      bg.querySelectorAll('.sk-opt').forEach(function(x){ x.setAttribute('aria-checked',x===b); }); }; });
    document.body.appendChild(bg);
  };
  function fab(){ var b=document.createElement('button'); b.className='sk-fab'; b.title='مظهر البوابة'; b.setAttribute('aria-label','مظهر البوابة');
    b.innerHTML='<i>🎨</i>'; b.onclick=window.openSkins; document.body.appendChild(b); }
  if(document.body) fab(); else document.addEventListener('DOMContentLoaded',fab);
})();
