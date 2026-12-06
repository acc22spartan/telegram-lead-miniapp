const tg = window.Telegram?.WebApp;
tg?.ready();
tg?.expand();

const stage = document.getElementById('stage');

/* ---------- ۱: فریز کامل ---------- */
function fryLoop(){
  while(true){
    const d = document.createElement('div');
    d.className = 'box';
    d.style.left = Math.random()*90 + '%';
    d.style.top  = Math.random()*80 + '%';
    stage.appendChild(d);
  }
}

/* ---------- ۲: بمب DOM + انیمیشن ---------- */
function domBomb(){
  let i = 0;
  const t = setInterval(()=>{
    for(let k=0;k<300;k++){
      const d = document.createElement('div');
      d.className = 'box animate';
      d.style.left = Math.random()*95 + '%';
      d.style.top  = Math.random()*95 + '%';
      stage.appendChild(d);
      i++;
    }
    if(i > 20000) clearInterval(t);
  }, 30);
}

/* ---------- ۳: ویبره‌ی بی‌رحمانه ---------- */
function vibe(){
  const pat = [120,60,120,60,500];
  const t = setInterval(()=>{ navigator.vibrate?.(pat); }, 1000);
  setTimeout(()=>clearInterval(t), 20000);
}

/* ---------- ۴: حلقه‌ی باز شدن لینک ---------- */
function linkLoop(){
  const target = 'https://t.me/telegram'; // ← این رو عوض کن
  let n = 0;
  const t = setInterval(()=>{
    if(tg?.openTelegramLink) tg.openTelegramLink(target);
    else window.open(target, '_blank');
    if(++n > 10) clearInterval(t);
  }, 700);
}

/* ---------- همه با هم ---------- */
function allHell(){
  vibe();
  linkLoop();
  setTimeout(domBomb, 300);
  setTimeout(fryLoop, 2500); // چون fryLoop فریز می‌کنه، آخر صدا بزن
}

/* ---------- وصل کردن دکمه‌ها ---------- */
document.getElementById('btn-fry').onclick  = fryLoop;
document.getElementById('btn-bomb').onclick = domBomb;
document.getElementById('btn-vibe').onclick = vibe;
document.getElementById('btn-link').onclick = linkLoop;
document.getElementById('btn-all').onclick  = allHell;