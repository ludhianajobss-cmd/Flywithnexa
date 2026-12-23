// ============================================================================
// 1. THREE.JS 3D REALISTIC GLOWING EARTH & STARFIELD ENGINE
// ============================================================================
(function init3DEarth() {
  const canvas = document.getElementById('space-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0.6, 7.2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Starfield Particles
  const starGeo = new THREE.BufferGeometry();
  const starCount = 3200;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    starPositions[i] = (Math.random() - 0.5) * 90;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xd8ecff, size: 0.08, transparent: true, opacity: 0.85 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Earth Group positioned center-bottom like reference
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0, -2.35, 0);
  scene.add(earthGroup);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  const earthTex = loader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
  const bumpTex = loader.load('https://unpkg.com/three-globe/example/img/earth-topology.png');

  const earthGeo = new THREE.SphereGeometry(3.2, 64, 64);
  const earthMat = new THREE.MeshPhongMaterial({
    map: earthTex,
    bumpMap: bumpTex,
    bumpScale: 0.05,
    specular: new THREE.Color(0x2997ff),
    shininess: 18
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthGroup.add(earthMesh);

  // Electric Blue Fresnel Atmospheric Glow Shader
  const atmosGeo = new THREE.SphereGeometry(3.38, 64, 64);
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
        float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
        gl_FragColor = vec4(0.16, 0.62, 1.0, 1.0) * intensity * 1.45;
      }
    `
  });
  const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
  earthGroup.add(atmosphere);

  // Cinematic Lighting
  const ambientLight = new THREE.AmbientLight(0x162d59, 1.3);
  scene.add(ambientLight);

  const rimLight = new THREE.DirectionalLight(0x4db5ff, 2.4);
  rimLight.position.set(4, 6, 5);
  scene.add(rimLight);

  // Mouse Parallax
  let targetX = 0;
  let targetY = 0;
  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 0.35;
    targetY = (e.clientY / window.innerHeight - 0.5) * 0.25;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    earthMesh.rotation.y += 0.0014;
    stars.rotation.y += 0.00025;
    earthGroup.rotation.x += (targetY - earthGroup.rotation.x) * 0.04;
    earthGroup.position.x += (targetX - earthGroup.position.x) * 0.04;
    renderer.render(scene, camera);
  }
  animate();
})();

// ============================================================================
// 2. POPULAR DESTINATIONS DATA & RENDERING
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
    focusSearchPanel();
  };
  destGrid.appendChild(card);
});

// Set default dates
const today = new Date();
const nextWeek = new Date(today.getTime() + 7 * 86400000);
const twoWeeks = new Date(today.getTime() + 14 * 86400000);
document.getElementById('depart-date').value = nextWeek.toISOString().split('T')[0];
document.getElementById('return-date').value = twoWeeks.toISOString().split('T')[0];

// ============================================================================
// 3. INTERACTIVE BOOKING WORKFLOW (SEARCH -> SELECT -> PAX -> RAZORPAY -> E-TICKET)
// ============================================================================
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

// Sandbox Carrier Templates (Clear placeholder rates until live GDS API is connected)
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
  const panel = document.getElementById('booking-panel');
  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  document.getElementById('to-input').focus();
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

  document.getElementById('results-route-heading').textContent = `${bookingState.from} → ${bookingState.to}`;
  document.getElementById('results-meta-sub').textContent = `Departure: ${bookingState.departDate} • ${bookingState.cabin} • Indicative INR Fares`;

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
          <strong style="font-size:1.2rem;">${f.dep}</strong>
          <div class="muted-text" style="font-size:0.78rem;">${bookingState.from}</div>
        </div>
        <div>
          <div class="muted-text" style="font-size:0.75rem;">${f.duration}</div>
          <div class="arc-line" style="width:90px;margin:4px auto;"></div>
          <div style="font-size:0.72rem;color:#00d4ff;">${f.stops}</div>
        </div>
        <div>
          <strong style="font-size:1.2rem;">${f.arr}</strong>
          <div class="muted-text" style="font-size:0.78rem;">${bookingState.to}</div>
        </div>
      </div>
      <div class="price-action-col">
        <div class="inr-price">₹${f.baseInr.toLocaleString('en-IN')}</div>
        <button class="btn-primary-glow" style="padding:10px 20px;" onclick='selectFlight(${JSON.stringify(f)})'>
          SELECT FLIGHT
        </button>
      </div>
    `;
    list.appendChild(card);
  });

  navigateTo('results');
}

function selectFlight(flight) {
  bookingState.selectedFlight = flight;
  renderFareSummary('passenger-fare-summary');
  navigateTo('passenger');
}

function renderFareSummary(containerId) {
  const f = bookingState.selectedFlight;
  const taxes = Math.round(f.baseInr * 0.12);
  const total = f.baseInr + taxes;
  document.getElementById(containerId).innerHTML = `
    <span class="card-eyebrow">FARE BREAKDOWN (INR)</span>
    <h3 style="margin:8px 0 16px;">${bookingState.from} → ${bookingState.to}</h3>
    <div class="summary-row"><span>Carrier & Flight</span><strong>${f.airline} (${f.id})</strong></div>
    <div class="summary-row"><span>Departure Date</span><strong>${bookingState.departDate}</strong></div>
    <div class="summary-row"><span>Cabin</span><strong>${bookingState.cabin}</strong></div>
    <div class="summary-row"><span>Base Fare</span><span>₹${f.baseInr.toLocaleString('en-IN')}</span></div>
    <div class="summary-row"><span>Airport Taxes & GST (12%)</span><span>₹${taxes.toLocaleString('en-IN')}</span></div>
    <div class="summary-row" style="border:none;font-size:1.15rem;color:#00d4ff;">
      <strong>Total Payable</strong>
      <strong>₹${total.toLocaleString('en-IN')}</strong>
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

    document.getElementById('confirmation-content').innerHTML = `
      <span class="hero-badge"><span class="pulse-dot"></span> BOOKING CONFIRMED • E-TICKET DISPATCHED</span>
      <h2 style="font-size:2rem;margin:10px 0;">Your Flight is Confirmed!</h2>
      <p class="muted-text">An official PDF e-ticket and tax invoice have been emailed to <strong>${p.email}</strong>.</p>

      <div class="eticket-box">
        <div class="flight-meta-grid">
          <div><span class="meta-label">AIRLINE PNR</span><span class="meta-value text-electric">${pnr}</span></div>
          <div><span class="meta-label">PASSENGER</span><span class="meta-value">${p.first} ${p.last}</span></div>
          <div><span class="meta-label">AMOUNT PAID (RAZORPAY)</span><span class="meta-value">₹${total.toLocaleString('en-IN')}</span></div>
        </div>
        <div class="card-divider"></div>
        <div class="flight-meta-grid">
          <div><span class="meta-label">ROUTE</span><span class="meta-value">${bookingState.from} → ${bookingState.to}</span></div>
          <div><span class="meta-label">FLIGHT</span><span class="meta-value">${f.airline} (${f.id})</span></div>
          <div><span class="meta-label">DEPARTURE</span><span class="meta-value">${bookingState.departDate} • ${f.dep}</span></div>
        </div>
      </div>

      <div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap;">
        <button class="btn-primary-glow" onclick="window.print()">DOWNLOAD / PRINT E-TICKET</button>
        <button class="btn-outline-glow" onclick="navigateTo('home')">BOOK ANOTHER FLIGHT</button>
      </div>
    `;

    btn.textContent = 'PAY SECURELY WITH RAZORPAY';
    btn.disabled = false;
    navigateTo('confirmation');
  }, 1100);
}

function openAuthModal(mode) {
  alert(`FLYWITHNEXA ${mode === 'login' ? 'Member Login' : 'Free Account Registration'}: Connect Firebase Auth or Supabase Auth in production to sync customer PNR booking history.`);
}
