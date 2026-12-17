import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// "I love you" in many languages
const LOVE = [
  ['English','I love you'],['Hindi','मैं तुमसे प्यार करता हूँ'],['Marathi','माझं तुझ्यावर प्रेम आहे'],['Urdu','میں تم سے محبت کرتا ہوں'],
  ['Bengali','আমি তোমাকে ভালোবাসি'],['Tamil','நான் உன்னை காதலிக்கிறேன்'],['Telugu','నేను నిన్ను ప్రేమిస్తున్నాను'],['Kannada','ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ'],
  ['Malayalam','ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു'],['Gujarati','હું તને પ્રેમ કરું છું'],['Punjabi','ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ'],['Odia','ମୁଁ ତୁମକୁ ଭଲ ପାଏ'],
  ['Nepali','म तिमीलाई माया गर्छु'],['Sinhala','මම ඔයාට ආදරෙයි'],['French','Je t’aime'],['Spanish','Te quiero'],
  ['Italian','Ti amo'],['Portuguese','Eu te amo'],['German','Ich liebe dich'],['Dutch','Ik hou van jou'],
  ['Swedish','Jag älskar dig'],['Norwegian','Jeg elsker deg'],['Danish','Jeg elsker dig'],['Icelandic','Ég elska þig'],
  ['Finnish','Minä rakastan sinua'],['Estonian','Ma armastan sind'],['Latvian','Es tevi mīlu'],['Lithuanian','Aš tave myliu'],
  ['Polish','Kocham cię'],['Czech','Miluji tě'],['Slovak','Ľúbim ťa'],['Hungarian','Szeretlek'],
  ['Romanian','Te iubesc'],['Bulgarian','Обичам те'],['Russian','Я тебя люблю'],['Ukrainian','Я тебе кохаю'],
  ['Serbian','Волим те'],['Croatian','Volim te'],['Slovenian','Ljubim te'],['Greek','Σ’ αγαπώ'],
  ['Albanian','Të dua'],['Turkish','Seni seviyorum'],['Arabic','أحبك'],['Hebrew','אני אוהב אותך'],
  ['Persian','دوستت دارم'],['Kurdish','Ez te hez dikim'],['Armenian','Ես քեզ սիրում եմ'],['Georgian','მიყვარხარ'],
  ['Azerbaijani','Mən səni sevirəm'],['Kazakh','Мен сені жақсы көремін'],['Uzbek','Men seni sevaman'],['Mongolian','Би чамд хайртай'],
  ['Chinese','我爱你'],['Cantonese','我愛你'],['Japanese','愛してる'],['Korean','사랑해'],
  ['Vietnamese','Anh yêu em'],['Thai','ฉันรักเธอ'],['Lao','ຂ້ອຍຮັກເຈົ້າ'],['Khmer','ខ្ញុំស្រលាញ់អ្នក'],
  ['Burmese','ချစ်တယ်'],['Indonesian','Aku cinta kamu'],['Malay','Saya cintakan awak'],['Filipino','Mahal kita'],
  ['Javanese','Aku tresno marang kowe'],['Hawaiian','Aloha au iā ʻoe'],['Maori','Aroha ahau ki a koe'],['Samoan','Ou te alofa ia te oe'],
  ['Swahili','Nakupenda'],['Amharic','እወድሻለሁ'],['Yoruba','Mo nifẹ rẹ'],['Igbo','A hụrụ m gị n’anya'],
  ['Zulu','Ngiyakuthanda'],['Xhosa','Ndiyakuthanda'],['Afrikaans','Ek is lief vir jou'],['Somali','Waan ku jeclahay'],
  ['Hausa','Ina son ki'],['Shona','Ndinokuda'],['Malagasy','Tiako ianao'],['Irish','Is breá liom tú'],
  ['Welsh','Rwy’n dy garu di'],['Scottish Gaelic','Tha gaol agam ort'],['Basque','Maite zaitut'],['Catalan','T’estimo'],
  ['Galician','Quérote'],['Maltese','Inħobbok'],['Luxembourgish','Ech hunn dech gär'],['Esperanto','Mi amas vin'],
  ['Latin','Te amo'],['Yiddish','איך האָב דיך ליב'],['Haitian Creole','Mwen renmen ou'],['Quechua','Munakuyki'],
  ['Tibetan','ང་ཁྱེད་རང་ལ་དགའ་པོ་ཡོད།'],['Pashto','زه تا سره مینه لرم'],['Tajik','Ман туро дӯст медорам'],['Kyrgyz','Мен сени сүйөм'],
];

const isMobile = Math.min(innerWidth, innerHeight) < 700 || /Android|iPhone|iPad/i.test(navigator.userAgent);
const TEX = isMobile ? 768 : 1024;
let phraseTotal = 0;

// --- petal texture: petal outline filled with rays of tiny text ---
function petalHalfWidth(v) { // v: 0 base .. 1 tip, returns 0..0.5
  if (v <= 0) return 0.06;
  const body = Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.82 + 0.05)), 0.75);
  const tipRound = v > 0.8 ? Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.8) / 0.2, 2))) : 1;
  return 0.06 + 0.44 * body * tipRound;
}
function petalPath(ctx, S) {
  ctx.beginPath();
  const N = 80;
  for (let i = 0; i <= N; i++) { const v = i / N; ctx.lineTo(S * (0.5 - petalHalfWidth(v)), S * (1 - v * 0.985)); }
  for (let i = N; i >= 0; i--) { const v = i / N; ctx.lineTo(S * (0.5 + petalHalfWidth(v)), S * (1 - v * 0.985)); }
  ctx.closePath();
}

function makePetalTexture(seed, hue) {
  const S = TEX, c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d');
  ctx.save(); petalPath(ctx, S); ctx.clip();
  const g = ctx.createLinearGradient(0, S, 0, 0);
  g.addColorStop(0, `hsl(${hue},70%,12%)`); g.addColorStop(0.5, `hsl(${hue},62%,24%)`); g.addColorStop(1, `hsl(${hue},58%,32%)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  const fs = Math.round(S / 70);
  ctx.font = `500 ${fs}px Inter, "Noto Sans", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  let k = seed * 7, count = 0;
  for (let a = -62; a <= 62; a += 1.35) {
    ctx.save(); ctx.translate(S / 2, S * 1.02); ctx.rotate((a - 90) * Math.PI / 180);
    let x = S * 0.06 + ((k * 37) % 40);
    while (x < S * 1.05) {
      const p = LOVE[k++ % LOVE.length][1];
      const l = 68 + ((k * 13) % 24);
      ctx.fillStyle = `hsla(${hue + ((k * 7) % 16) - 8},100%,${l}%,${0.7 + ((k * 11) % 30) / 100})`;
      ctx.fillText(p, x, 0);
      x += ctx.measureText(p).width + fs * 0.9; count++;
    }
    ctx.restore();
  }
  ctx.restore();
  petalPath(ctx, S); ctx.lineWidth = S / 160; ctx.strokeStyle = `hsla(${hue},100%,82%,0.9)`; ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData.count = count;
  return t;
}

// --- petal geometry: cupped plane that curls back at the tip ---
function petalGeometry(w, h, cup, curl) {
  const geo = new THREE.PlaneGeometry(w, h, 14, 22);
  geo.translate(0, h / 2, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), v = Math.max(0, Math.min(1, y / h)), xn = x / (w / 2);
    let z = cup * xn * xn * (0.35 + v) * w;           // cup sideways
    z -= curl * Math.pow(v, 2.6) * h;                    // curl outward near tip
    z += 0.05 * Math.sin(v * Math.PI) * h;               // belly
    p.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 2 : 2));
  renderer.setClearColor(0x07030a);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07030a, 0.045);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.06;
  controls.enablePan = false; controls.minDistance = 1.4; controls.maxDistance = 9;
  controls.autoRotate = true; controls.autoRotateSpeed = 0.6;
  controls.target.set(0, 0.35, 0);
  controls.enabled = false;

  const textures = [0, 1, 2, 3].map(i => makePetalTexture(i + 1, 335 + i * 4));

  const flower = new THREE.Group(); scene.add(flower);
  const petals = [];
  const layers = isMobile ? 7 : 8;
  for (let L = 0; L < layers; L++) {
    const t = L / (layers - 1);
    const n = 5 + Math.round(t * 7);
    const w = 0.35 + t * 0.75, h = 0.45 + t * 0.75;
    const geo = petalGeometry(w, h, 0.32 - t * 0.12, 0.05 + t * 0.35);
    for (let i = 0; i < n; i++) {
      const tex = textures[(L + i) % textures.length];
      phraseTotal += tex.userData.count;
      const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: 0.5, transparent: false, fog: true });
      const mesh = new THREE.Mesh(geo, mat);
      const pivot = new THREE.Group();
      const yaw = (i / n) * Math.PI * 2 + L * 0.7;
      pivot.rotation.order = 'YXZ';
      pivot.rotation.y = yaw;
      pivot.position.y = 0.3 + 0.02 * L - t * 0.08;
      mesh.position.z = 0.015 + t * 0.12;
      pivot.add(mesh); flower.add(pivot);
      petals.push({ pivot, closed: 0.02 + t * 0.1, open: 0.12 + Math.pow(t, 1.3) * 1.25, delay: (layers - 1 - L) * 0.12 + Math.random() * 0.15 });
    }
  }

  // stem
  const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.32, 0), new THREE.Vector3(0.03, -0.6, 0.02), new THREE.Vector3(-0.04, -1.6, 0), new THREE.Vector3(0.02, -2.8, 0)]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 40, 0.035, 8), new THREE.MeshBasicMaterial({ color: 0x2f7a5a, fog: true }));
  flower.add(stem);
  // sepals / leaves
  const leafTex = makePetalTexture(9, 150);
  const leafGeo = petalGeometry(0.5, 0.9, 0.25, 0.25);
  [[0.9, -1.0], [-2.3, -1.6]].forEach(([yaw, y]) => {
    const p = new THREE.Group(); p.position.y = y; p.rotation.order = 'YXZ'; p.rotation.y = yaw; p.rotation.x = 1.0;
    p.add(new THREE.Mesh(leafGeo, new THREE.MeshBasicMaterial({ map: leafTex, side: THREE.DoubleSide, alphaTest: 0.5, fog: true })));
    flower.add(p);
  });

  // floating dust
  const N = isMobile ? 500 : 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i*3] = (Math.random()-.5)*10; pos[i*3+1] = (Math.random()-.5)*8; pos[i*3+2] = (Math.random()-.5)*10; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xff8fb8, size: 0.02, transparent: true, opacity: 0.5, depthWrite: false }));
  scene.add(dust);

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < h ? 55 : 42; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  // HUD
  const num = document.getElementById('num');
  document.getElementById('langs').textContent = LOVE.length + ' languages';
  const total = phraseTotal;
  const langEl = document.getElementById('lang');
  let li = 0;
  setInterval(() => {
    langEl.style.opacity = 0;
    setTimeout(() => { const [n, p] = LOVE[li++ % LOVE.length]; langEl.textContent = p + ' · ' + n; langEl.style.opacity = 0.85; }, 500);
  }, 2600);
  canvas.classList.add('on');
  document.querySelectorAll('.hud').forEach(e => e.classList.add('on'));

  // camera intro: far → slow push in, then hand over to touch controls
  const camFrom = new THREE.Vector3(0, 1.2, 8.5), camTo = innerWidth < innerHeight ? new THREE.Vector3(0.5, 3.7, 3.9) : new THREE.Vector3(0.5, 2.6, 3.0);
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const clock = new THREE.Clock();
  let introDone = false;

  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    const bloomT = t / 5.5;
    for (const p of petals) {
      const k = ease((bloomT - p.delay) / 0.8);
      p.pivot.rotation.x = p.closed + (p.open - p.closed) * k + 0.02 * Math.sin(t * 0.8 + p.delay * 9) * k;
    }
    flower.rotation.z = Math.sin(t * 0.5) * 0.025;
    dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.2) * 0.1;
    num.textContent = Math.round(total * ease(t / 6)).toLocaleString('en-US');

    if (!introDone) {
      const k = ease(t / 6.5);
      camera.position.lerpVectors(camFrom, camTo, k);
      camera.lookAt(controls.target);
      if (t > 6.5) { introDone = true; controls.enabled = true; }
    } else controls.update();
    renderer.render(scene, camera);
  });
}
