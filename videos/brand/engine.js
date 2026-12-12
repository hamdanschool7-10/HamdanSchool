/* محرّك توقيت صغير وحتمي: كل ما يظهر دالة في الزمن t فقط.
   المُصيِّر يستدعي window.__seek(t) لكل إطار، فتخرج كل نسخة مطابقة للأخرى.
   لا Date.now ولا Math.random ولا مؤقّتات. */
(function(){
  const clamp=(x)=>x<0?0:x>1?1:x;
  const E={
    linear:t=>t,
    expoOut:t=>t===1?1:1-Math.pow(2,-10*t),
    p4Out:t=>1-Math.pow(1-t,4),
    p3In:t=>t*t*t,
    p2InOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
    // نابض مخمَّد (نسبة تخميد ~0.75) — للمواضع والأحجام فقط، لا للشفافية
    spring:t=>{ if(t>=1) return 1; const z=.75,w=14,wd=w*Math.sqrt(1-z*z);
      return 1-Math.exp(-z*w*t)*(Math.cos(wd*t)+(z*w/wd)*Math.sin(wd*t)); }
  };
  const DEF={x:0,y:0,scale:1,rot:0,opacity:1,blur:0,clip:100};
  const tweens=[], calls=[], els=new Map();
  function reg(el){ if(typeof el==='string') el=document.querySelector(el); if(!els.has(el)) els.set(el,{}); return el; }
  /* to(el, {prop:[from,to]}, start, dur, ease) */
  function to(el,props,start,dur,ease){ el=reg(el);
    for(const k in props) tweens.push({el,k,from:props[k][0],to:props[k][1],start,dur:Math.max(dur,1e-6),ease:E[ease||'expoOut']});
  }
  function set(el,props,at){ const p={}; for(const k in props) p[k]=[props[k],props[k]]; to(el,p,at||0,0,'linear'); }
  function call(fn){ calls.push(fn); }
  function seek(t){
    const st=new Map();
    for(const [el] of els) st.set(el,Object.assign({},DEF));
    const byKey=new Map();
    for(const tw of tweens){ const key=tw; const id=tw.k; const s=st.get(tw.el);
      if(!byKey.has(tw.el)) byKey.set(tw.el,{});
      const bk=byKey.get(tw.el); (bk[id]||(bk[id]=[])).push(tw); }
    for(const [el,bk] of byKey){ const s=st.get(el);
      for(const k in bk){ const L=bk[k].slice().sort((a,b)=>a.start-b.start);
        let v=L[0].from;
        for(const tw of L){ if(t<tw.start) break; const p=tw.ease(clamp((t-tw.start)/tw.dur)); v=tw.from+(tw.to-tw.from)*p; }
        s[k]=v; } }
    for(const [el,s] of st){
      el.style.transform=`translate(${s.x}px,${s.y}px) scale(${s.scale}) rotate(${s.rot}deg)`;
      el.style.opacity=s.opacity;
      el.style.filter=s.blur>0.05?`blur(${s.blur}px)`:'none';
      el.style.visibility=s.opacity<=0.001?'hidden':'visible';
      if(s.clip<100) el.style.clipPath=`inset(0 0 0 ${100-s.clip}%)`; else el.style.clipPath='none';
    }
    for(const fn of calls) fn(t);
  }
  /* انتقالات الهوية الموحّدة */
  const T={
    // دخول كلمة بكلمة: تشويش 8px ← 0 دون إزاحة (لا نقسم الحروف العربية)
    wordsIn(sel,start,gap=0.08,dur=0.22){ document.querySelectorAll(sel).forEach((w,i)=>{
      to(w,{opacity:[0,1],blur:[8,0]},start+i*gap,dur,'p4Out'); }); },
    // خروج بالتشويش (أقصر من الدخول)
    blurOut(el,start,dur=0.18){ to(el,{opacity:[1,0],blur:[0,10]},start,dur,'p3In'); },
    // وصول بنابض من حجم أكبر قليلًا (للأجهزة والبطاقات)
    settle(el,start,dur=0.7){ to(el,{scale:[1.08,1],opacity:[0,1]},start,dur,'expoOut'); },
    // دخول من اليمين (اتجاه القراءة العربية)
    fromRight(el,start,dist=140,dur=0.6){ to(el,{x:[dist,0],opacity:[0,1]},start,dur,'expoOut'); }
  };
  window.HF={to,set,call,seek,E,T};
  window.__seek=seek;
})();
