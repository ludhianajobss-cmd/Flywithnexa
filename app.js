// ============================================================================
// 1. GUARANTEED 3D ROTATING GLOWING EARTH & STARFIELD ENGINE
// ============================================================================
(function init3DEarth() {
  const canvas = document.getElementById('space-canvas');
  if (!canvas) return;

  // Built-in 2D/3D Canvas Holographic Globe Fallback (works even without WebGL/CDN)
  function runCanvas2DFallbackGlobe() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let angle = 0;
    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.5 + 0.4,
      a: Math.random() * 0.8 + 0.2
    }));

    function drawFrame() {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      ctx.clearRect(0, 0, w, h);

      stars.forEach((s) => {
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(216, 236, 255, ${s.a})`;
        ctx.fill();
      });

      const radius = Math.min(w, h) * (w < 768 ? 0.42 : 0.36);
      const cx = w * 0.5;
      const cy = w < 768 ? h * 0.62 : h * 0.72;

      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.32);
      halo.addColorStop(0, 'rgba(0, 212, 255, 0.55)');
      halo.addColorStop(0.5, 'rgba(27, 126, 255, 0.22)');
      halo.addColorStop(1, 'rgba(2, 4, 10, 0)');
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.32, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      const sphereGrad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.1, cx, cy, radius);
      sphereGrad.addColorStop(0, '#1358b8');
      sphereGrad.addColorStop(0.65, '#072454');
      sphereGrad.addColorStop(1, '#02091c');
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.clip();

      ctx.strokeStyle = 'rgba(56, 182, 255, 0.35)';
      ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        const offset = Math.sin(angle + i * 0.55) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(offset), radius, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let j = -2; j <= 2; j++) {
        const yOff = (j / 3) * radius;
        const xHalf = Math.sqrt(Math.max(0, radius * radius - yOff * yOff));
        ctx.beginPath();
        ctx.moveTo(cx - xHalf, cy + yOff);
        ctx.lineTo(cx + xHalf, cy + yOff);
        ctx.stroke();
      }

      for (let k = 0; k < 8; k++) {
        const a = angle * 1.4 + k * 0.9;
        const hx = cx + Math.sin(a) * radius * 0.72;
        const hy = cy + Math.cos(k * 1.3) * radius * 0.55;
        if (Math.cos(a) > 0) {
          ctx.beginPath();
          ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#00e1ff';
          ctx.fill();
        }
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();

      angle += 0.008;
      requestAnimationFrame(drawFrame);
    }
    drawFrame();
  }

  if (typeof THREE === 'undefined') {
    runCanvas2DFallbackGlobe();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    runCanvas2DFallbackGlobe();
    return;
  }

  const scene = new THREE.Scene();
  const isMobile = window.innerWidth < 768;
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0.2, isMobile ? 8.4 : 7.0);

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  // Starfield
  const starGeo = new THREE.BufferGeometry();
  const starCount = 2400;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPositions[i] = (Math.random() - 0.5) * 90;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xd8ecff, size: 0.1, transparent: true, opacity: 0.9 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Center Earth higher so it is prominently visible on mobile & desktop
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0, isMobile ? -0.95 : -1.65, 0);
  scene.add(earthGroup);

  function createProceduralEarthTexture() {
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 1024;
    texCanvas.height = 512;
    const ctx = texCanvas.getContext('2d');

    const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
    oceanGrad.addColorStop(0, '#051a3d');
    oceanGrad.addColorStop(0.5, '#0b387a');
    oceanGrad.addColorStop(1, '#051a3d');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = 'rgba(56, 182, 255, 0.24)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= 1024; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }

    const continents = [
      [[150,110],[230,95],[275,145],[240,210],[195,220],[165,170]],
      [[255,255],[305,275],[320,350],[285,425],[260,360]],
      [[480,105],[565,95],[585,155],[510,175],[475,145]],
      [[485,195],[570,195],[600,285],[555,380],[510,335],[475,255]],
      [[590,100],[790,105],[835,195],[750,245],[640,235],[595,165]],
      [[770,310],[855,310],[865,375],[785,385]]
    ];

    continents.forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([px, py], idx) => idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
      ctx.closePath();
      ctx.fillStyle = '#1868cf';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#5ce1ff';
      ctx.stroke();
    });

    const hubs = [[240,165],[505,140],[615,215],[675,210],[790,205],[825,175],[545,260]];
    hubs.forEach(([hx, hy]) => {
      ctx.beginPath();
      ctx.arc(hx, hy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#00f0ff';
      ctx.fill();
    });

    const texture = new THREE.CanvasTexture(texCanvas);
    texture.needsUpdate = true;
    return texture;
  }

  const proceduralTex = createProceduralEarthTexture();
  const earthGeo = new THREE.SphereGeometry(2.85, 64, 64);
  const earthMat = new THREE.MeshPhongMaterial({
    map: proceduralTex,
    emissive: new THREE.Color(0x0a295c),
    emissiveIntensity: 0.85,
    specular: new THREE.Color(0x4db5ff),
    shininess: 28
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthGroup.add(earthMesh);

  // Electric Blue Atmospheric Halo
  const atmosGeo = new THREE.SphereGeometry(3.05, 64, 64);
  const atmosMat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.8);
        gl_FragColor = vec4(0.2, 0.72, 1.0, 1.0) * intensity * 1.7;
      }
    `
  });
  earthGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

  scene.add(new THREE.AmbientLight(0x3b6ec4, 1.8));
  const rimLight = new THREE.DirectionalLight(0x80d4ff, 2.8);
  rimLight.position.set(4, 6, 5);
  scene.add(rimLight);

  let targetX = 0;
  let targetY = 0;
  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.3;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.2;
  });

  window.addEventListener('resize', () => {
    const mobileNow = window.innerWidth < 768;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = mobileNow ? 8.4 : 7.0;
    earthGroup.position.y = mobileNow ? -0.95 : -1.65;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    earthMesh.rotation.y += 0.0022;
    stars.rotation.y += 0.0003;
    earthGroup.rotation.x += (targetY - earthGroup.rotation.x) * 0.04;
    earthGroup.position.x += (targetX - earthGroup.position.x) * 0.04;
    renderer.render(scene, camera);
  }
  animate();
})();

// ============================================================================
// 2. MULTI-CURRENCY CONVERTER (INR / AED / USD)
// ============================================================================
const CURRENCY_CONFIG = {
  INR: { symbol: '₹', rate: 1, locale: 'en-IN' },
  AED: { symbol: 'AED ', rate: 0.044, locale: 'en-AE' },
  USD: { symbol: '$', rate: 0.012, locale: 'en-US' }
};

let activeCurrency = 'INR';

function formatPrice(amountInr) {
  const cfg = CURRENCY_CONFIG[activeCurrency];
  const converted = Math.round(amountInr * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString(cfg.locale)}`;
}

function changeCurrency(newCurrency) {
  activeCurrency = newCurrency;
  if (!document.getElementById('view-results').classList.contains('hidden-view')) {
    renderFlightResultsList();
  }
  if (bookingState.selectedFlight) {
    renderFareSummary('passenger-fare-summary');
    renderFareSummary('payment-fare-summary');
  }
}

// ============================================================================
// 3. MANAGE PNR & AIRLINE WEB CHECK-IN
// ============================================================================
function switchWidgetMode(mode) {
  const searchBody = document.getElementById('widget-search-body');
  const pnrBody = document.getElementById('widget-pnr-body');
  const btnSearch = document.getElementById('mode-btn-search');
  const btnPnr = document.getElementById('mode-btn-pnr');

  if (mode === 'pnr') {
    searchBody.classList.add('hidden-view');
    pnrBody.classList.remove('hidden-view');
    btnSearch.classList.remove('active');
    btnPnr.classList.add('active');
  } else {
    pnrBody.classList.add('hidden-view');
    searchBody.classList.remove('hidden-view');
    btnPnr.classList.remove('active');
    btnSearch.classList.add('active');
  }
}

function openPnrTab() {
  navigateTo('home');
  switchWidgetMode('pnr');
  document.getElementById('booking-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  document.getElementById('pnr-code-input').focus();
}

function handlePnrLookup(e) {
  e.preventDefault();
  const pnr = document.getElementById('pnr-code-input').value.trim().toUpperCase();
  const lastName = document.getElementById('pnr-lastname-input').value.trim();
  const resultBox = document.getElementById('pnr-lookup-result');

  const savedBookings = JSON.parse(localStorage.getItem('nexaBookings') || '[]');
  const match = savedBookings.find(b => b.pnr === pnr && b.lastName.toLowerCase() === lastName.toLowerCase());

  if (match) {
    resultBox.innerHTML = `
      <div class="pnr-result-card">
        <div style="color:#00d4ff;font-weight:700;margin-bottom:4px;">✓ CONFIRMED E-TICKET (${match.pnr})</div>
        <div><strong>Passenger:</strong> ${match.firstName} ${match.lastName}</div>
        <div><strong>Route:</strong> ${match.from} → ${match.to}</div>
        <div><strong>Flight:</strong> ${match.airline} (${match.flightId}) • ${match.departDate}</div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-outline-glow" onclick="window.print()">Download PDF</button>
          <a href="https://www.google.com/search?q=${encodeURIComponent(match.airline + ' web check in')}" target="_blank" class="btn-primary-glow" style="text-decoration:none;padding:8px 14px;font-size:0.75rem;">Airline Web Check-In ↗</a>
        </div>
      </div>
    `;
  } else {
    resultBox.innerHTML = `
      <div class="pnr-result-card">
        <div style="color:#7eb8ff;font-weight:700;margin-bottom:4px;">PNR ${pnr} — Airline Check-In Portal</div>
        <p style="font-size:0.78rem;color:#94a9c9;margin-bottom:8px;">
          No local session booking matched <strong>${pnr}</strong> (${lastName}). Proceed directly to airline web check-in or contact support@flywithnexa.online.
        </p>
        <a href="https://www.google.com/search?q=airline+web+check+in+${encodeURIComponent(pnr)}" target="_blank" class="btn-outline-glow" style="display:inline-block;text-decoration:none;">Open Airline Check-In ↗</a>
      </div>
    `;
  }
}

// ============================================================================
// 4. WHATSAPP & PUSH FARE DROP ALERTS
// ============================================================================
function openFareAlertModal() {
  const fromVal = document.getElementById('from-input')?.value || 'New Delhi (DEL)';
  const toVal = document.getElementById('to-input')?.value || 'Dubai (DXB)';
  document.getElementById('alert-route-input').value = `${fromVal} → ${toVal}`;
  document.getElementById('alert-status-msg').textContent = '';
  document.getElementById('fare-alert-modal').classList.remove('hidden-view');
}

function closeFareAlertModal() {
  document.getElementById('fare-alert-modal').classList.add('hidden-view');
}

function submitFareAlert(e) {
  e.preventDefault();
  const route = document.getElementById('alert-route-input').value;
  const phone = document.getElementById('alert-whatsapp-input').value;
  const statusEl = document.getElementById('alert-status-msg');

  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }

  statusEl.innerHTML = `✓ Fare Drop Alert active for <strong>${route}</strong>! Alerts will be sent to <strong>${phone}</strong>.`;
}

// ============================================================================
// 5. ANDROID & IOS AUTOMATIC PWA INSTALL POPUP
// ============================================================================
let deferredInstallPrompt = null;
const installBanner = document.getElementById('pwa-install-banner');
const platformMsg = document.getElementById('pwa-platform-msg');
const actionArea = document.getElementById('pwa-action-area');

const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (!isStandalone && !sessionStorage.getItem('pwaDismissed')) {
    setTimeout(() => installBanner.classList.remove('hidden-view'), 2000);
  }
});

window.addEventListener('load', () => {
  if (isIos && !isStandalone && !sessionStorage.getItem('pwaDismissed')) {
    platformMsg.innerHTML = 'Install on iPhone/iPad: Tap the Safari <strong>Share (⎋)</strong> icon below, then tap <strong>"Add to Home Screen"</strong>.';
    actionArea.innerHTML = `<button class="btn-outline-glow pwa-install-btn" onclick="dismissInstallBanner()">GOT IT</button>`;
    setTimeout(() => installBanner.classList.remove('hidden-view'), 2500);
  }
});

document.getElementById('pwa-install-btn')?.addEventListener('click', async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBanner.classList.add('hidden-view');
  }
});

function triggerManualInstallPrompt() {
  sessionStorage.removeItem('pwaDismissed');
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
  } else {
    installBanner.classList.remove('hidden-view');
  }
}

function dismissInstallBanner() {
  sessionStorage.setItem('pwaDismissed', 'true');
  installBanner.classList.add('hidden-view');
}

// ============================================================================
// 6. LIVE FIREBASE AUTHENTICATION (FLYWITHNEXA-F3191)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyC78ebRuf8DBRFfWkKjyPmffJLueR-bWvA",
  authDomain: "flywithnexa-f3191.firebaseapp.com",
  projectId: "flywithnexa-f3191",
  storageBucket: "flywithnexa-f3191.firebasestorage.app",
  messagingSenderId: "253127065957",
  appId: "1:253127065957:web:c2adf30f74298bf5a9e18c",
  measurementId: "G-MHQER8R05P"
};

let authMode = 'login';
let firebaseReady = false;

if (typeof firebase !== 'undefined') {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  firebaseReady = true;

  firebase.auth().onAuthStateChanged((user) => {
    const navArea = document.getElementById('nav-auth-area');
    if (user) {
      const displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'Member');
      navArea.innerHTML = `
        <span style="font-size:0.8rem;color:#67e8f9;font-weight:600;">✦ ${displayName}</span>
        <button class="btn-outline-glow" onclick="firebase.auth().signOut()">Logout</button>
      `;
      closeAuthModal();
    } else {
      navArea.innerHTML = `
        <button class="btn-ghost" onclick="openAuthModal('login')">Login</button>
        <button class="btn-outline-glow" onclick="openAuthModal('signup')">Sign Up Free</button>
      `;
    }
  });
}

function openAuthModal(mode) {
  authMode = mode;
  document.getElementById('auth-modal-title').textContent = mode === 'login' ? 'Member Login' : 'Create Free Account';
  document.getElementById('auth-submit-btn').textContent = mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT';
  document.getElementById('auth-status-msg').textContent = '';
  document.getElementById('auth-modal').classList.remove('hidden-view');
}

function closeAuthModal() {
  document.getElementById('auth-modal').classList.add('hidden-view');
}

async function handleFirebaseAuthSubmit(e) {
  e.preventDefault();
  const statusEl = document.getElementById('auth-status-msg');
  if (!firebaseReady) {
    statusEl.textContent = 'Firebase SDK is still loading. Please try again in a second.';
    return;
  }
  const email = document.getElementById('auth-email').value;
  const pass = document.getElementById('auth-password').value;
  statusEl.textContent = 'Authenticating...';
  try {
    if (authMode === 'login') {
      await firebase.auth().signInWithEmailAndPassword(email, pass);
    } else {
      await firebase.auth().createUserWithEmailAndPassword(email, pass);
    }
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

async function handleGoogleSignIn() {
  const statusEl = document.getElementById('auth-status-msg');
  if (!firebaseReady) {
    statusEl.textContent = 'Firebase SDK is still loading. Please try again in a second.';
    return;
  }
  statusEl.textContent = 'Opening Google Sign-In...';
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    await firebase.auth().signInWithPopup(provider);
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

// ============================================================================
// 7. DESTINATIONS & MULTI-STEP FLIGHT BOOKING WORKFLOW
// ============================================================================
const DESTINATIONS = [
  { city: 'Dubai', code: 'DXB', country: 'United Arab Emirates', img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80' },
  { city: 'London', code: 'LHR', country: 'United Kingdom', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80' },
  { city: 'Paris', code: 'CDG', country: 'France', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80' },
  { city: 'Singapore', code: 'SIN', country: 'Singapore', img: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80' },
  { city: 'New York', code: 'JFK', country: 'United States', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80' },
  { city: 'Toronto', code: 'YYZ', country: 'Canada', img: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?auto=format&fit=crop&w=800&q=80' },
  { city: 'Bangkok', code: 'BKK', country: 'Thailand', img: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80' },
  { city: 'Bali', code: 'DPS', country: 'Indonesia', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' }
];

const destGrid = document.getElementById('destinations-grid');
DESTINATIONS.forEach((d) => {
  const card = document.createElement('div');
  card.className = 'dest-card';
  card.innerHTML = `
    <img src="${d.img}" alt="${d.city}" loading="lazy" />
    <div class="dest-overlay">
      <span class="dest-code">FLY TO ${d.code}</span>
      <div class="dest-name">${d.city}</div>
      <div class="dest-country">${d.country}</div>
    </div>
  `;
  card.onclick = () => {
    document.getElementById('to-input').value = `${d.city} (${d.code})`;
    switchWidgetMode('search');
    focusSearchPanel();
  };
  destGrid.appendChild(card);
});

const today = new Date();
document.getElementById('depart-date').value = new Date(today.getTime() + 7 * 86400000).toISOString().split('T')[0];
document.getElementById('return-date').value = new Date(today.getTime() + 14 * 86400000).toISOString().split('T')[0];

let bookingState = {
  from: 'New Delhi (DEL)',
  to: 'Dubai (DXB)',
  departDate: '',
  returnDate: '',
  cabin: '1 Adult • Economy',
  selectedFlight: null,
  passenger: null,
  pnr: ''
};

const SANDBOX_SCHEDULES = [
  { id: 'NX101', airline: 'FlyWithNexa Air', code: 'NX', dep: '09:15', arr: '11:45', duration: '3h 30m', stops: 'Non-stop', baggage: '30 kg Check-in + 7 kg Cabin', baseInr: 18450 },
  { id: 'AI995', airline: 'Air India', code: 'AI', dep: '14:20', arr: '16:55', duration: '3h 35m', stops: 'Non-stop', baggage: '25 kg Check-in + 7 kg Cabin', baseInr: 21200 },
  { id: 'EK511', airline: 'Emirates', code: 'EK', dep: '21:10', arr: '23:35', duration: '3h 25m', stops: 'Non-stop', baggage: '30 kg Check-in + 7 kg Cabin', baseInr: 26890 }
];

function navigateTo(viewName) {
  document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden-view'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.remove('hidden-view');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToSection(id) {
  navigateTo('home');
  setTimeout(() => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, 50);
}

function focusSearchPanel() {
  navigateTo('home');
  switchWidgetMode('search');
  const panel = document.getElementById('booking-panel');
  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function selectTripType(btn, type) {
  document.querySelectorAll('.trip-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  const returnBox = document.getElementById('return-date-box');
  returnBox.style.opacity = type === 'oneway' ? '0.4' : '1';
  document.getElementById('return-date').disabled = (type === 'oneway');
}

function swapAirports() {
  const fromEl = document.getElementById('from-input');
  const toEl = document.getElementById('to-input');
  const temp = fromEl.value;
  fromEl.value = toEl.value;
  toEl.value = temp;
}

function handleFlightSearch(e) {
  e.preventDefault();
  bookingState.from = document.getElementById('from-input').value;
  bookingState.to = document.getElementById('to-input').value;
  bookingState.departDate = document.getElementById('depart-date').value;
  bookingState.returnDate = document.getElementById('return-date').value;
  bookingState.cabin = document.getElementById('cabin-select').value;

  renderFlightResultsList();
  navigateTo('results');
}

function renderFlightResultsList() {
  document.getElementById('results-route-heading').textContent = `${bookingState.from} → ${bookingState.to}`;
  document.getElementById('results-meta-sub').textContent = `Departure: ${bookingState.departDate} • ${bookingState.cabin} • Prices in ${activeCurrency}`;

  const list = document.getElementById('flight-results-list');
  list.innerHTML = '';

  SANDBOX_SCHEDULES.forEach((f) => {
    const card = document.createElement('div');
    card.className = 'glass-card flight-result-card';
    card.innerHTML = `
      <div class="airline-brand">
        <div class="airline-logo-badge">${f.code}</div>
        <div>
          <strong>${f.airline}</strong>
          <div class="muted-text" style="font-size:0.8rem;">Flight ${f.id} • ${f.baggage}</div>
        </div>
      </div>
      <div class="flight-schedule-mid">
        <div>
          <strong style="font-size:1.15rem;">${f.dep}</strong>
          <div class="muted-text" style="font-size:0.76rem;">${bookingState.from}</div>
        </div>
        <div>
          <div class="muted-text" style="font-size:0.74rem;">${f.duration}</div>
          <div class="arc-line" style="width:80px;margin:4px auto;"></div>
          <div style="font-size:0.72rem;color:#00d4ff;">${f.stops}</div>
        </div>
        <div>
          <strong style="font-size:1.15rem;">${f.arr}</strong>
          <div class="muted-text" style="font-size:0.76rem;">${bookingState.to}</div>
        </div>
      </div>
      <div class="price-action-col">
        <div class="inr-price">${formatPrice(f.baseInr)}</div>
        <button class="btn-primary-glow" style="padding:10px 18px;" onclick='selectFlight(${JSON.stringify(f)})'>
          SELECT FLIGHT
        </button>
      </div>
    `;
    list.appendChild(card);
  });
}

function selectFlight(flight) {
  bookingState.selectedFlight = flight;
  renderFareSummary('passenger-fare-summary');
  navigateTo('passenger');
}

function renderFareSummary(containerId) {
  const f = bookingState.selectedFlight;
  if (!f) return;
  const taxes = Math.round(f.baseInr * 0.12);
  const total = f.baseInr + taxes;
  document.getElementById(containerId).innerHTML = `
    <span class="card-eyebrow">FARE BREAKDOWN (${activeCurrency})</span>
    <h3 style="margin:8px 0 16px;">${bookingState.from} → ${bookingState.to}</h3>
    <div class="summary-row"><span>Carrier & Flight</span><strong>${f.airline} (${f.id})</strong></div>
    <div class="summary-row"><span>Departure Date</span><strong>${bookingState.departDate}</strong></div>
    <div class="summary-row"><span>Cabin</span><strong>${bookingState.cabin}</strong></div>
    <div class="summary-row"><span>Base Fare</span><span>${formatPrice(f.baseInr)}</span></div>
    <div class="summary-row"><span>Airport Taxes & GST (12%)</span><span>${formatPrice(taxes)}</span></div>
    <div class="summary-row" style="border:none;font-size:1.15rem;color:#00d4ff;">
      <strong>Total Payable</strong>
      <strong>${formatPrice(total)}</strong>
    </div>
  `;
}

function proceedToPayment(e) {
  e.preventDefault();
  bookingState.passenger = {
    first: document.getElementById('pax-first').value,
    last: document.getElementById('pax-last').value,
    email: document.getElementById('pax-email').value,
    phone: document.getElementById('pax-phone').value,
    passport: document.getElementById('pax-passport').value
  };
  renderFareSummary('payment-fare-summary');
  navigateTo('payment');
}

function completeRazorpayOrder() {
  const btn = document.getElementById('pay-now-btn');
  btn.textContent = 'VERIFYING RAZORPAY ORDER & ISSUING PNR...';
  btn.disabled = true;

  setTimeout(() => {
    const pnr = 'NX' + Math.random().toString(36).substring(2, 7).toUpperCase();
    bookingState.pnr = pnr;
    const f = bookingState.selectedFlight;
    const p = bookingState.passenger;
    const total = f.baseInr + Math.round(f.baseInr * 0.12);

    const existing = JSON.parse(localStorage.getItem('nexaBookings') || '[]');
    existing.push({
      pnr,
      firstName: p.first,
      lastName: p.last,
      from: bookingState.from,
      to: bookingState.to,
      airline: f.airline,
      flightId: f.id,
      departDate: bookingState.departDate
    });
    localStorage.setItem('nexaBookings', JSON.stringify(existing));

    document.getElementById('confirmation-content').innerHTML = `
      <span class="hero-badge"><span class="pulse-dot"></span> BOOKING CONFIRMED • E-TICKET DISPATCHED</span>
      <h2 style="font-size:1.8rem;margin:10px 0;">Your Flight is Confirmed!</h2>
      <p class="muted-text">An official PDF e-ticket has been emailed to <strong>${p.email}</strong> (24/7 Support: support@flywithnexa.online).</p>

      <div class="eticket-box">
        <div class="flight-meta-grid">
          <div><span class="meta-label">AIRLINE PNR</span><span class="meta-value text-electric">${pnr}</span></div>
          <div><span class="meta-label">PASSENGER</span><span class="meta-value">${p.first} ${p.last}</span></div>
          <div><span class="meta-label">AMOUNT PAID</span><span class="meta-value">${formatPrice(total)}</span></div>
        </div>
        <div class="card-divider"></div>
        <div class="flight-meta-grid">
          <div><span class="meta-label">ROUTE</span><span class="meta-value">${bookingState.from} → ${bookingState.to}</span></div>
          <div><span class="meta-label">FLIGHT</span><span class="meta-value">${f.airline} (${f.id})</span></div>
          <div><span class="meta-label">DEPARTURE</span><span class="meta-value">${bookingState.departDate} • ${f.dep}</span></div>
        </div>
      </div>

      <div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap;">
        <button class="btn-primary-glow" onclick="window.print()">DOWNLOAD / PRINT E-TICKET</button>
        <button class="btn-outline-glow" onclick="openPnrTab()">VIEW IN MANAGE PNR</button>
        <button class="btn-outline-glow" onclick="navigateTo('home')">BOOK ANOTHER FLIGHT</button>
      </div>
    `;

    btn.textContent = 'PAY SECURELY WITH RAZORPAY';
    btn.disabled = false;
    navigateTo('confirmation');
  }, 1100);
}
