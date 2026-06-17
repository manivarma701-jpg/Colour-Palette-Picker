// ── Utility: hex ↔ HSL ──────────────────────────────────────────────────────
function hexToHSL(hex) {
  let r = parseInt(hex.slice(1,3),16)/255;
  let g = parseInt(hex.slice(3,5),16)/255;
  let b = parseInt(hex.slice(5,7),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  let h, s, l = (max+min)/2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d/(2-max-min) : d/(max+min);
    switch(max){
      case r: h = ((g-b)/d + (g<b?6:0))/6; break;
      case g: h = ((b-r)/d + 2)/6; break;
      case b: h = ((r-g)/d + 4)/6; break;
    }
  }
  return [Math.round(h*360), Math.round(s*100), Math.round(l*100)];
}

function hslToHex(h,s,l){
  h = ((h%360)+360)%360; s/=100; l/=100;
  const a = s*Math.min(l,1-l);
  const f = n=>{ const k=(n+h/30)%12; return l-a*Math.max(Math.min(k-3,9-k,1),-1); };
  const toH = v=>Math.round(v*255).toString(16).padStart(2,'0');
  return '#'+toH(f(0))+toH(f(8))+toH(f(4));
}

function getTextColor(hex){
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  return (0.299*r+0.587*g+0.114*b) > 128 ? '#000' : '#fff';
}

// ── Generate Palette ─────────────────────────────────────────────────────────
function generatePalette(baseHex, scheme, count) {
  const [h, s, l] = hexToHSL(baseHex);
  let colors = [];

  if (scheme === 'analogous') {
    const step = 30;
    const start = h - Math.floor(count/2)*step;
    colors = Array.from({length: count}, (_,i) => hslToHex(start+i*step, s, l));
  } else if (scheme === 'complementary') {
    colors = [baseHex];
    for(let i=1;i<count;i++) colors.push(hslToHex(i%2===1 ? h+180 : h, s, l-(i*8)));
  } else if (scheme === 'triadic') {
    const bases = [h, h+120, h+240];
    colors = Array.from({length: count}, (_,i) => hslToHex(bases[i%3], s, Math.max(20, l-(Math.floor(i/3)*15))));
  } else if (scheme === 'tetradic') {
    const bases = [h, h+90, h+180, h+270];
    colors = Array.from({length: count}, (_,i) => hslToHex(bases[i%4], s, Math.max(20, l-(Math.floor(i/4)*15))));
  } else { // monochromatic
    const step = Math.floor(60/count);
    colors = Array.from({length: count}, (_,i) => hslToHex(h, s, Math.max(15, l-i*step+Math.floor(count/2)*step)));
  }
  return colors;
}

// ── State ─────────────────────────────────────────────────────────────────────
let currentColors = [];
let locked = [];
let saved = JSON.parse(localStorage.getItem('cp_saved')||'[]');

// ── Render Palette ────────────────────────────────────────────────────────────
function renderPalette(colors) {
  currentColors = colors;
  const el = document.getElementById('palette');
  el.innerHTML = '';

  // Save button above
  let sb = document.getElementById('savePaletteBtn');
  if (!sb) {
    sb = document.createElement('button');
    sb.id = 'savePaletteBtn';
    sb.className = 'save-palette-btn';
    sb.textContent = '💾 Save Palette';
    sb.onclick = savePalette;
    el.parentNode.insertBefore(sb, el.nextSibling);
  }

  colors.forEach((hex, i) => {
    const text = getTextColor(hex);
    const div = document.createElement('div');
    div.className = 'swatch';
    div.style.background = hex;
    div.style.color = text;

    div.innerHTML = `
      <div class="swatch-hex">${hex.toUpperCase()}</div>
      <div class="swatch-actions">
        <button class="copy-btn" title="Copy hex">📋 Copy</button>
        <button class="lock-btn ${locked[i]?'locked':''}" title="Lock color">${locked[i]?'🔒':'🔓'}</button>
      </div>`;

    div.querySelector('.copy-btn').onclick = () => {
      navigator.clipboard.writeText(hex.toUpperCase());
      showToast(`Copied ${hex.toUpperCase()}`);
    };
    div.querySelector('.lock-btn').onclick = () => {
      locked[i] = !locked[i];
      renderPalette(currentColors);
    };

    el.appendChild(div);
  });
}

// ── Generate ──────────────────────────────────────────────────────────────────
function generate() {
  const base = document.getElementById('baseColor').value;
  const scheme = document.getElementById('scheme').value;
  const count = +document.getElementById('count').value;
  const colors = generatePalette(base, scheme, count);

  // Merge locked colors
  const merged = colors.map((c, i) => (locked[i] && currentColors[i]) ? currentColors[i] : c);
  renderPalette(merged);
}

function randomGenerate() {
  const randomHex = '#' + Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0');
  document.getElementById('baseColor').value = randomHex;
  locked = [];
  generate();
}

// ── Save / Render Saved ───────────────────────────────────────────────────────
function savePalette() {
  if (!currentColors.length) return;
  saved.unshift([...currentColors]);
  localStorage.setItem('cp_saved', JSON.stringify(saved));
  renderSaved();
  showToast('Palette saved! 🎉');
}

function renderSaved() {
  const list = document.getElementById('savedList');
  list.innerHTML = '';
  if (!saved.length) { list.innerHTML = '<p style="color:#666;font-size:0.85rem">No saved palettes yet.</p>'; return; }

  saved.forEach((colors, idx) => {
    const item = document.createElement('div');
    item.className = 'saved-item';
    const swatches = document.createElement('div');
    swatches.className = 'saved-swatches';
    colors.forEach(hex => {
      const s = document.createElement('div');
      s.className = 'mini-swatch';
      s.style.background = hex;
      s.title = hex;
      s.onclick = () => { navigator.clipboard.writeText(hex); showToast(`Copied ${hex}`); };
      swatches.appendChild(s);
    });
    const loadBtn = document.createElement('button');
    loadBtn.textContent = '↩ Load';
    loadBtn.onclick = () => { locked = []; renderPalette(colors); };
    const delBtn = document.createElement('button');
    delBtn.textContent = '✕';
    delBtn.onclick = () => { saved.splice(idx,1); localStorage.setItem('cp_saved',JSON.stringify(saved)); renderSaved(); };

    item.appendChild(swatches);
    item.appendChild(loadBtn);
    item.appendChild(delBtn);
    list.appendChild(item);
  });
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.getElementById('generateBtn').onclick = generate;
document.getElementById('randomBtn').onclick = randomGenerate;
document.getElementById('clearSaved').onclick = () => { saved=[]; localStorage.removeItem('cp_saved'); renderSaved(); };
document.getElementById('count').oninput = e => { document.getElementById('countVal').textContent = e.target.value; };

renderSaved();
generate();
