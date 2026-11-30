(() => {
  const script = document.currentScript;
  const widget = new URL('./widget.html', script.src);
  const origin = widget.origin;
  const frame = document.createElement('iframe');
  frame.src = widget.href;
  frame.title = 'Чат APEX DETAILING';
  Object.assign(frame.style,{position:'fixed',right:'16px',bottom:'16px',width:'74px',height:'74px',border:'0',zIndex:'2147483000',colorScheme:'dark'});
  let isOpen=false;
  function resize(){const width = document.documentElement.clientWidth; const height = Math.min(window.innerHeight, window.visualViewport?.height || window.innerHeight); frame.style.bottom = `${16 + Math.max(0, window.innerHeight - ((window.visualViewport?.height || window.innerHeight) + (window.visualViewport?.offsetTop || 0)))}px`; frame.style.width = isOpen ? `${Math.min(410, Math.max(0, width - 32))}px` : '74px'; frame.style.height = isOpen ? `${Math.min(640, Math.max(0, height - 32))}px` : '74px';}
  window.addEventListener('message', event => {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    if (event.data?.type === 'studio:size') {
      isOpen = event.data.open === true;
      resize();
    }
    if (event.data?.type === 'studio:action') {
      if (event.data.action === 'booking') document.querySelector('.nav-cta').click();
      if (event.data.action === 'contact') location.hash = 'contacts';
      if (event.data.action === 'service') {
        const select=document.querySelector('#service');
        const option=Array.from(select.options).find(item=>item.value===event.data.service && item.value);
        if (!option) return;
        select.value=option.value;
        document.querySelector('.nav-cta').click();
      }
    }
  });
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('scroll',resize);
  window.addEventListener('apex:close-chat',()=>frame.contentWindow.postMessage({type:'apex:close'},origin));
  document.addEventListener('focusin',event=>{if(event.target.closest('#lead-form'))frame.style.visibility='hidden';});
  document.addEventListener('focusout',()=>{frame.style.visibility='visible';});
  document.body.append(frame);
})();
