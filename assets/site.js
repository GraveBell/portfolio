const $ = selector => document.querySelector(selector);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motion = $('.motion');
function setPaused(paused) {
  document.documentElement.classList.toggle('paused', paused);
  motion.setAttribute('aria-pressed', String(paused));
  motion.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations');
  motion.textContent = paused ? '▷' : 'Ⅱ';
}
setPaused(reduceMotion.matches);
motion.onclick = () => setPaused(!document.documentElement.classList.contains('paused'));
reduceMotion.addEventListener('change', e => setPaused(e.matches));
document.querySelectorAll('.track').forEach(track => {
  const copy = track.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  track.append(copy);
});
const scene = $('.scene');
const positions = [[5,66],[17,29],[22,18],[10,72],[84,34],[93,61],[88,57],[79,15],[96,76],[15,54],[4,39],[87,81]];
const pixels = positions.map(([x,y], i) => {
  const pixel = document.createElement('i');
  pixel.style.cssText = 'left:'+x+'%;top:'+y+'%;--s:'+(3+i%5)+'px;--d:-'+i+'s';
  $('.pixels').append(pixel);
  return pixel;
});
function repel(e) {
  if (reduceMotion.matches || document.documentElement.classList.contains('paused')) return;
  const r = scene.getBoundingClientRect();
  positions.forEach(([x,y], i) => {
    const dx = r.left + r.width*x/100 - e.clientX, dy = r.top + r.height*y/100 - e.clientY;
    const dist = Math.max(1, Math.hypot(dx,dy)), amount = Math.max(0, 1-dist/160)*25;
    pixels[i].style.setProperty('--dx',dx/dist*amount+'px');
    pixels[i].style.setProperty('--dy',dy/dist*amount+'px');
  });
}
function settle() {
  pixels.forEach(p => {p.style.removeProperty('--dx'); p.style.removeProperty('--dy');});
}
scene.onpointermove = repel;
scene.onpointerdown = repel;
scene.onpointerleave = settle;
scene.onpointerup = settle;
const projects = {
  skin:{title:'Skincare Routine Analyzer', steps:[
    ['Questionnaire','The Tkinter interface asks four questions, one at a time: skin type, main concern, budget and fragrance preference.'],
    ['Filtering','Python filters the product catalogue against those answers and queues the matches. A binary search tree lets the app look up each product by name.'],
    ['Results','A heap selects up to three products. The result includes a description and any ingredient conflicts flagged by the app. If nothing matches, the user can try different preferences.']
  ]},
  service:{title:'Location-Based Home Service Provider', steps:[
    ['Client view','A client chooses a service, such as plumbing or electrical work. Flask creates a request in MySQL using the latitude and longitude saved in the client’s profile.'],
    ['Provider view','A plumber sees pending plumbing jobs within 10 km of their saved location. They can accept a job, then mark it completed or closed from their dashboard.'],
    ['How matching works','SQL first selects pending requests for the provider’s service. Python then uses geopy to calculate the geodesic distance between the provider and each request. Requests at or within 10 km appear on the dashboard.']
  ]}
};
const dialog = $('#dialog');
dialog.setAttribute('aria-labelledby','dialog-title');
document.querySelectorAll('[data-project]').forEach(trigger => trigger.onclick = () => {
  const project = projects[trigger.dataset.project];
  $('#dialog-title').textContent = project.title;
  const card = trigger.closest('.card');
  $('#project-art').replaceChildren(card.querySelector('.art').cloneNode(true));
  $('#project-summary').textContent = card.querySelector('.body > p:not(.meta)').textContent;
  $('#project-stack').textContent = trigger.dataset.project === 'skin'
    ? 'Python · Tkinter · heapq' : 'Flask · MySQL · geopy';
  $('#project-source').replaceChildren(card.querySelector('.source, .pending').cloneNode(true));
  const choices = $('#choices');
  choices.replaceChildren();
  project.steps.forEach(([label, description],index) => {
    const button = document.createElement('button');
    button.textContent = label;
    choices.append(button);
    button.onclick = () => {
      Array.from(choices.children).forEach(b => b.setAttribute('aria-pressed',String(b === button)));
      $('#description').textContent = description;
    };
    button.setAttribute('aria-pressed','false');
    if (!index) button.click();
  });
  dialog.showModal();
});
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', event => {
    if (!event.target.closest('button, a, .pending') && !window.getSelection()?.toString()) {
      card.querySelector('[data-project]').click();
    }
  });
});
$('.close').onclick = () => dialog.close();
dialog.onclick = e => {if(e.target === dialog) dialog.close();};
const launch = $('#launch');
launch.onclick = () => {
  const active = $('#screen iframe');
  if(active) {
    $('#screen').replaceChildren(preview);
    $('#status').textContent = 'READY';
    launch.textContent = 'Play a round ▸';
    return;
  }
  const frame = document.createElement('iframe');
  frame.title = 'T-Rex Run. Press Space or tap to jump.';
  frame.src = 'assets/trex/index.html';
  frame.onload = () => frame.focus();
  $('#screen').replaceChildren(frame);
  $('#status').textContent = 'GAME OPEN';
  launch.textContent = 'Close game ×';
};
const preview = $('.dino');

document.querySelectorAll('.tilt-area').forEach(area => {
  // Measure the stationary wrapper so a tilted edge cannot shift the input coordinates.
  function trackPointer(event) {
    if (event.pointerType === 'touch' || reduceMotion.matches ||
        document.documentElement.classList.contains('paused')) return;
    const bounds = area.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    const y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    area.classList.add('tracking');
    area.style.setProperty('--pitch', -y * 5 + 'deg');
    area.style.setProperty('--yaw', x * 6 + 'deg');
    area.style.setProperty('--pan-x', x * 4 + 'px');
    area.style.setProperty('--pan-y', y * 3 + 'px');
  }
  function resetTilt() {
    area.classList.remove('tracking');
    for (const key of ['--pitch', '--yaw', '--pan-x', '--pan-y']) area.style.removeProperty(key);
  }
  area.addEventListener('pointermove', trackPointer);
  area.addEventListener('pointerleave', resetTilt);
  area.addEventListener('pointercancel', resetTilt);
  window.addEventListener('blur', resetTilt);
});

const portrait=scene.querySelector('img'), layer=document.createElement('canvas');
const brush=layer.getContext('2d');
if(brush){
 scene.append(layer);layer.className='shards';layer.setAttribute('aria-hidden','true');
  const tiles = [];
  const columns = 20, rows = 22;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const noise = Math.sin(col*41.7 + row*13.3)*137.1;
      tiles.push({x:(col+.5)/columns-.5, y:(row+.5)/rows-.5,
        u:col/columns, v:row/rows, depth:.2+.8*(noise-Math.floor(noise))});
    }
  }
  tiles.sort((a,b) => a.depth-b.depth);

 let previous=-1;
 function paintPortrait(){
   const progress=document.documentElement.classList.contains('paused') ? 0 : Math.max(0, Math.min(1, -scene.getBoundingClientRect().top / (scene.offsetHeight * .55)));
   if(!portrait.naturalWidth||!portrait.offsetWidth)return;
   const width=portrait.offsetWidth,height=portrait.offsetHeight;
   if(width!==layer.width||height!==layer.height){layer.width=width;layer.height=height;previous=-1;}
   Object.assign(layer.style,{left:portrait.offsetLeft+'px',top:portrait.offsetTop+'px'});
   if(progress===previous)return;
   previous=progress;layer.hidden=progress===0;portrait.style.opacity=progress?'0':'';
   if(!progress)return;
    const w = layer.width, h = layer.height;
    const ratio = Math.min(w/portrait.naturalWidth,h/portrait.naturalHeight);
    const dw = portrait.naturalWidth*ratio, dh = portrait.naturalHeight*ratio;
    const angle = progress*.65;
    brush.clearRect(0,0,w,h);
    for (const tile of tiles) {
      const turn = angle*(.55+tile.depth);
      const z = -Math.sin(turn)*tile.x + progress*(tile.depth-.42);
      const scale = 1/(1-z*.85);
      const spread = 1+progress*.42;
      const cx = w/2 + Math.cos(turn)*tile.x*dw*spread*scale;
      const cy = h-dh/2 + tile.y*dh*spread*scale - progress*tile.depth*dh*.12;
      const tw = dw/columns*scale*(1-progress*.32), th = dh/rows*scale*(1-progress*.32);
      brush.drawImage(portrait,tile.u*portrait.naturalWidth,tile.v*portrait.naturalHeight,
        portrait.naturalWidth/columns,portrait.naturalHeight/rows,cx-tw/2,cy-th/2,tw+.35,th+.35);
    }
  }

 const paintNext=()=>requestAnimationFrame(paintPortrait);
 addEventListener('scroll',paintNext,{passive:true});addEventListener('resize',paintNext);
 motion.addEventListener('click',paintNext);reduceMotion.addEventListener('change',paintNext);
 portrait.addEventListener('load',paintNext);paintNext();
}
