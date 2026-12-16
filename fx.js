/* Extra motion and interaction: smooth scroll, cursor, text and image reveals,
   counters, page transitions, magnetic buttons and tile tilt.
   Everything is skipped for people who prefer reduced motion. */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root=document.documentElement;
  var isNL=(root.lang||'').indexOf('nl')===0;
  if(reduce) return;
  root.classList.add('fx');

  /* ---------- smooth scroll ---------- */
  var lenis=null;
  if(window.Lenis && fine){
    lenis=new Lenis({lerp:0.11,wheelMultiplier:1,smoothWheel:true});
    var raf=function(t){lenis.raf(t);requestAnimationFrame(raf);};
    requestAnimationFrame(raf);
    document.querySelectorAll('a[href^="#"],a[href*="index.html#"]').forEach(function(a){
      a.addEventListener('click',function(e){
        var href=a.getAttribute('href'), hash=href.slice(href.indexOf('#'));
        var samePage=href.charAt(0)==='#'||a.pathname===location.pathname;
        var target=hash.length>1&&document.querySelector(hash);
        if(samePage&&target){e.preventDefault();lenis.scrollTo(target,{offset:-20});history.replaceState(null,'',hash);}
      });
    });
    var dlg=document.getElementById('lightbox');
    if(dlg){
      new MutationObserver(function(){dlg.open?lenis.stop():lenis.start();}).observe(dlg,{attributes:true,attributeFilter:['open']});
    }
  }

  /* ---------- split text into masked lines / letters ---------- */
  var splitChars=function(el){
    var make=function(text,host){
      text.split(' ').forEach(function(word,wi){
        if(wi) host.appendChild(document.createTextNode(' '));
        var w=document.createElement('span');w.className='word';
        for(var i=0;i<word.length;i++){
          var o=document.createElement('span');o.className='ch';
          var n=document.createElement('span');n.textContent=word[i];o.appendChild(n);w.appendChild(o);
        }
        host.appendChild(w);
      });
    };
    [].slice.call(el.childNodes).forEach(function(node){
      if(node.nodeType===3){
        var t=node.textContent.replace(/\s+/g,' ').trim(); if(!t){node.remove();return;}
        var line=document.createElement('span');line.className='line';make(t,line);el.replaceChild(line,node);
      }else if(node.nodeType===1){
        var t2=node.textContent;node.textContent='';node.classList.add('line');make(t2,node);
      }
    });
    el.setAttribute('aria-label',el.textContent.replace(/\s+/g,' ').trim());
    var k=0;el.querySelectorAll('.ch > span').forEach(function(s){s.style.transitionDelay=(0.15+k*0.035)+'s';k++;});
  };
  var hero=document.querySelector('.hero h1');
  if(hero){splitChars(hero);requestAnimationFrame(function(){requestAnimationFrame(function(){hero.classList.add('in');});});}

  var wrapLine=function(el){
    var inner=document.createElement('span');inner.className='li';
    while(el.firstChild) inner.appendChild(el.firstChild);
    var mask=document.createElement('span');mask.className='lm';mask.appendChild(inner);el.appendChild(mask);
    el.classList.add('mask-up');
  };
  document.querySelectorAll('h2.section,.page-head h1,.project > header h2,.more-work h2,.big-cta .bc-title').forEach(wrapLine);

  /* ---------- image wipes ---------- */
  document.querySelectorAll('.stage > button:not(.more),.cat .photo,.about .crowd > img:first-child,.head-art .ph,.portrait > img:not(.cut)').forEach(function(el){el.classList.add('wipe');});

  /* ---------- one observer for all reveals ---------- */
  /* clipped elements have no visible area, so we watch their parent instead */
  var watch=new Map();
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting) return;
    (watch.get(e.target)||[]).forEach(function(el){el.classList.add('in');if(el.matches('.stats strong'))count(el);});
    watch.delete(e.target);io.unobserve(e.target);
  });},{rootMargin:'0px 0px -6% 0px',threshold:0});
  document.querySelectorAll('.mask-up,.wipe,.stats strong').forEach(function(el){
    var host=el.classList.contains('wipe')?el.parentElement:el;
    if(!watch.has(host)){watch.set(host,[]);io.observe(host);}
    watch.get(host).push(el);
  });

  /* ---------- counters ---------- */
  function count(el){
    var txt=el.textContent, nums=txt.match(/\d[\d.,]*/g); if(!nums) return;
    var targets=nums.map(function(n){return parseInt(n.replace(/[.,]/g,''),10);});
    var fmt=function(v,orig){var s=String(Math.round(v));if(/[.,]/.test(orig)) s=s.replace(/\B(?=(\d{3})+(?!\d))/g,isNL?'.':',');return s;};
    var isYear=function(n){return n>1900&&n<2100;};
    var t0=null,dur=1400;
    var step=function(t){
      if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3),i=0;
      el.textContent=txt.replace(/\d[\d.,]*/g,function(orig){var tg=targets[i++],from=isYear(tg)?tg-12:0;return fmt(from+(tg-from)*e,orig);});
      if(p<1)requestAnimationFrame(step);else el.textContent=txt;
    };
    requestAnimationFrame(step);
  }

  /* ---------- page transition ---------- */
  var pt=document.createElement('div');pt.className='pt';pt.setAttribute('aria-hidden','true');document.body.appendChild(pt);
  var col=sessionStorage.getItem('ptc');
  if(col){pt.style.background=col;pt.classList.add('cover');sessionStorage.removeItem('ptc');
    requestAnimationFrame(function(){requestAnimationFrame(function(){pt.classList.add('leave');});});
    setTimeout(function(){pt.className='pt';},1100);}
  window.addEventListener('pageshow',function(e){if(e.persisted)pt.className='pt';});
  document.addEventListener('click',function(e){
    var a=e.target.closest('a'); if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button) return;
    if(a.target==='_blank'||a.hasAttribute('download')||a.origin!==location.origin) return;
    if(!/\.html$|\/$/.test(a.pathname)) return;
    if(a.pathname===location.pathname) return;
    e.preventDefault();
    var host=a.closest('[style*="--c"]'), c=host?getComputedStyle(host).getPropertyValue('--c').trim():'';
    c=c||'#1f1f1f'; pt.style.background=c; sessionStorage.setItem('ptc',c);
    pt.className='pt enter';
    setTimeout(function(){location.href=a.href;},520);
  });

  if(!fine) return;

  /* ---------- custom cursor ---------- */
  var cur=document.createElement('div');cur.className='cursor';cur.setAttribute('aria-hidden','true');
  cur.innerHTML='<span></span>';document.body.appendChild(cur);
  var lab=cur.firstChild, x=-100,y=-100,cx=-100,cy=-100;
  window.addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;},{passive:true});
  (function loop(){cx+=(x-cx)*0.2;cy+=(y-cy)*0.2;cur.style.transform='translate('+cx+'px,'+cy+'px)';requestAnimationFrame(loop);})();
  var setState=function(cls,text){cur.className='cursor '+(cls||'');lab.textContent=text||'';};
  document.addEventListener('mouseover',function(e){
    var t=e.target;
    if(t.closest('.stage button,.all')) setState('big',isNL?'Bekijk':'View');
    else if(t.closest('.cat')) setState('big',isNL?'Open':'Open');
    else if(t.closest('a,button')) setState('link');
    else setState('');
  });
  document.addEventListener('mouseleave',function(){cur.classList.add('gone');});
  document.addEventListener('mouseenter',function(){cur.classList.remove('gone');});

  /* ---------- magnetic buttons ---------- */
  document.querySelectorAll('.btn,.big-cta .bc-mail').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);b.style.transform='translate('+dx*0.18+'px,'+dy*0.25+'px)';});
    b.addEventListener('mouseleave',function(){b.style.transform='';});
  });

  /* ---------- tile tilt ---------- */
  document.querySelectorAll('.cat').forEach(function(c){
    var ph=c.querySelector('.photo');
    c.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();var px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      c.style.transform='perspective(900px) rotateY('+(px*6)+'deg) rotateX('+(-py*6)+'deg) scale(1.02)';
      if(ph) ph.style.transform='translate('+(px*18)+'px,'+(py*14)+'px)';});
    c.addEventListener('mouseleave',function(){c.style.transform='';if(ph)ph.style.transform='';});
  });
})();
