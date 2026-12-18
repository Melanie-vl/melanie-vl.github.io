/* Scroll-driven project index: a pile of project cards on the left flows upward
   while the list on the right moves the active project to the middle. */
(function(){
  var wi=document.querySelector('.wi'); if(!wi) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide=window.matchMedia('(min-width: 861px)');
  var cards=[].slice.call(wi.querySelectorAll('.wi-card'));
  var items=[].slice.call(wi.querySelectorAll('.wi-list li'));
  var list=wi.querySelector('.wi-list'), right=wi.querySelector('.wi-right');
  var n=items.length, rot=[-14,9,-5,15,-11,6,-16,12,-7,10,-13,4,-9];
  var live=false, last=-1;
  var setLive=function(){
    live=!reduce&&wide.matches;
    wi.classList.toggle('wi-live',live);
    if(!live){cards.forEach(function(c){c.style.transform='';});list.style.transform='';}
  };
  setLive(); if(wide.addEventListener) wide.addEventListener('change',setLive);
  var tick=function(){
    if(live){
      var r=wi.getBoundingClientRect(), total=wi.offsetHeight-innerHeight;
      var p=Math.min(1,Math.max(0,-r.top/total)), f=p*(n-1);
      if(Math.abs(f-last)>0.0005){
        last=f;
        var ih=items[0].offsetHeight, mid=right.clientHeight/2;
        list.style.transform='translateY('+(mid-(f+0.5)*ih)+'px)';
        var a=Math.round(f);
        items.forEach(function(li,i){li.classList.toggle('on',i===a);});
        right.style.setProperty('--wc',getComputedStyle(items[a]).getPropertyValue('--c'));
        var ch=cards[0].offsetHeight;
        cards.forEach(function(c,i){
          var d=i-f, ad=Math.abs(d);
          var y=d*ch*0.62, x=Math.sin(i*1.7)*36, s=1-Math.min(ad,3)*0.05, rz=rot[i%rot.length]+d*5;
          c.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) rotate('+rz+'deg) scale('+s+')';
          c.style.zIndex=String(100-Math.round(ad*10));
          c.style.opacity=ad>3.2?'0':'1';
          c.classList.toggle('on',i===a);
        });
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
