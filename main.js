(function(){
  /* photo viewer */
  var dlg=document.getElementById('lightbox');
  if(dlg&&dlg.showModal){
    var big=dlg.querySelector('img'), count=dlg.querySelector('.count');
    var list=[], i=0;
    var show=function(){var im=list[i];big.src=im.getAttribute('src');big.alt=im.alt;count.textContent=(i+1)+' / '+list.length;};
    var open=function(imgs,n){list=imgs;i=n;show();dlg.showModal();};
    document.querySelectorAll('[data-gallery]').forEach(function(g){
      var imgs=[].slice.call(g.querySelectorAll('img'));
      g._open=function(n){open(imgs,n||0);};
      g.querySelectorAll('button').forEach(function(b,n){
        b.setAttribute('aria-label',(dlg.getAttribute('data-enlarge')||'Enlarge photo: ')+imgs[n].alt);
        b.addEventListener('click',function(){open(imgs,n);});
      });
      var all=g.parentNode.querySelector('.all');
      if(all){
        all.textContent=(all.getAttribute('data-label')||'View all {n} photos').replace('{n}',imgs.length);
        all.addEventListener('click',function(){open(imgs,0);});
      }
    });
    /* cut-out stickers open the gallery at their own photo */
    document.querySelectorAll('.stickers').forEach(function(box){
      var g=box.parentNode.querySelector('[data-gallery]'); if(!g) return;
      box.querySelectorAll('.st').forEach(function(b){
        b.setAttribute('aria-label',(dlg.getAttribute('data-enlarge')||'Enlarge photo: ')+b.querySelector('img').alt);
        b.addEventListener('click',function(){g._open(parseInt(b.getAttribute('data-photo'),10));});
      });
    });
    var step=function(d){i=(i+d+list.length)%list.length;show();};
    dlg.querySelector('.prev').onclick=function(){step(-1)};
    dlg.querySelector('.next').onclick=function(){step(1)};
    dlg.querySelector('.close').onclick=function(){dlg.close()};
    dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.classList.contains('lb'))dlg.close();});
    document.addEventListener('keydown',function(e){if(!dlg.open)return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);});
    /* scroll with a mouse wheel or touchpad: one gesture = one photo */
    var acc=0, locked=false, idle=null, maxLock=null;
    var unlock=function(){locked=false;acc=0;clearTimeout(maxLock);};
    dlg.addEventListener('wheel',function(e){
      e.preventDefault();
      var d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(e.deltaMode===1)d*=30;
      clearTimeout(idle); idle=setTimeout(unlock,200);
      if(locked)return;
      acc+=d;
      if(Math.abs(acc)>40){step(acc>0?1:-1);locked=true;acc=0;maxLock=setTimeout(unlock,900);}
    },{passive:false});
    /* swipe on a phone or tablet */
    var tx=null, ty=null;
    dlg.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY;},{passive:true});
    dlg.addEventListener('touchend',function(e){
      if(tx===null)return;
      var dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty; tx=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);
    },{passive:true});
  }

  /* reveal blocks as they scroll into view */
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    var sel='.stats li,.steps li,.values li,.timeline li,.cats > li,.about > *,.project,.more-work,.quote blockquote,.site-foot';
    var els=[].slice.call(document.querySelectorAll(sel)).filter(function(el){return el.getBoundingClientRect().top>window.innerHeight*0.9;});
    if(els.length){
      document.documentElement.classList.add('js-reveal');
      els.forEach(function(el){
        el.classList.add('rv');
        var sib=el.parentNode.children, k=[].indexOf.call(sib,el);
        if(el.matches('.stats li,.steps li,.values li,.timeline li,.cats > li')) el.style.setProperty('--d',(k%4*0.08)+'s');
      });
      var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:0.08});
      els.forEach(function(el){io.observe(el);});
    }
  }

  /* gentle depth on scroll: layers move at slightly different speeds */
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var layers=[].slice.call(document.querySelectorAll('[data-speed]'));
  if(!layers.length) return;
  var bases=layers.map(function(el){return el.getAttribute('data-base')||'';});
  var ticking=false;
  var update=function(){
    var vh=window.innerHeight;
    layers.forEach(function(el,k){
      var box=(el.closest('.stage,.head-art,.portrait')||el.parentNode).getBoundingClientRect();
      if(box.bottom<-200||box.top>vh+200) return;
      var off=box.top+box.height/2-vh/2;
      el.style.transform=bases[k]+' translateY('+(off*parseFloat(el.getAttribute('data-speed'))).toFixed(1)+'px)';
    });
    ticking=false;
  };
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
  window.addEventListener('resize',update);
  update();
})();

/* fit poster titles: shrink until the longest word fits the card and the title stays in the top half */
(function(){
  var els=document.querySelectorAll('.wi-label b,.mq-t'); if(!els.length) return;
  var fit=function(){
    els.forEach(function(el){
      el.style.fontSize='';
      var card=el.closest('.wi-card,.mq-card'); if(!card||!card.offsetWidth) return;
      var size=parseFloat(getComputedStyle(el).fontSize), maxH=card.offsetHeight*0.44, w=el.clientWidth, guard=40;
      while(guard-- && size>10 && (el.scrollWidth>w+1 || el.offsetHeight>maxH)){size*=0.94;el.style.fontSize=size+'px';}
    });
  };
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('load',fit); window.addEventListener('resize',function(){clearTimeout(fit.t);fit.t=setTimeout(fit,150);});
  fit();
})();


/* endless poster row: drifts left-to-right by itself; a touchpad swipe, mouse wheel or drag moves it */
(function(){
  var mq=document.querySelector('.mq'); if(!mq) return;
  var track=mq.querySelector('.mq-track'), set=track.querySelector('.mq-set');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var x=0, v=0, auto=reduce?0:0.45, hover=false, drag=null, moved=0, last=performance.now();
  var wrap=function(){var w=set.offsetWidth; if(!w) return; while(x>0) x-=w; while(x<=-w) x+=w;};
  mq.addEventListener('mouseenter',function(){hover=true;});
  mq.addEventListener('mouseleave',function(){hover=false;});
  mq.addEventListener('wheel',function(e){
    var dx=e.deltaX, dy=e.deltaY;
    if(Math.abs(dx)>Math.abs(dy)*0.6 || e.shiftKey){
      e.preventDefault(); e.stopPropagation();
      var d=(e.shiftKey&&!dx?dy:dx)*(e.deltaMode===1?30:1);
      v-=d*0.9; v=Math.max(-90,Math.min(90,v));
    }
  },{passive:false});
  mq.addEventListener('pointerdown',function(e){if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,start:x};moved=0;});
  window.addEventListener('pointermove',function(e){
    if(!drag) return; var dx=e.clientX-drag.x;
    if(Math.abs(dx)>4){mq.classList.add('dragging');}
    moved=Math.max(moved,Math.abs(dx)); var nx=drag.start+dx; v=nx-x; x=nx;
  });
  window.addEventListener('pointerup',function(){if(!drag) return;drag=null;setTimeout(function(){mq.classList.remove('dragging');},0);});
  mq.addEventListener('click',function(e){if(moved>6){e.preventDefault();moved=0;}},true);
  mq.addEventListener('dragstart',function(e){e.preventDefault();});
  (function loop(t){
    var dt=Math.min(3,(t-last)/16.67); last=t;
    if(!drag){
      x+=v*dt; v*=Math.pow(0.9,dt);
      if(Math.abs(v)<0.05) v=0;
      if(!hover&&Math.abs(v)<1) x+=auto*dt;
    }
    wrap(); track.style.transform='translateX('+x+'px)';
    requestAnimationFrame(loop);
  })(last);
})();
