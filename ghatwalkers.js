/* =============== 1. SETTINGS =============== */
const CONFIG = {
  logo: 'logo.png',                  // transparent PNG or SVG
  whatsapp: '919404946734', instagram: 'https://share.google/cNFWsAaoVxsSCQLvM', email: 'ghatwalkersindia95@gmail.com'    // whatsapp as 91XXXXXXXXXX
};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// Currency formatter
const inr = amount => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
}).format(amount);
// WhatsApp link generator
const waLink = message =>
  `https://wa.me/${CONFIG.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
const phone = matchMedia('(max-width:700px), (pointer:coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* =============== 2. SMOOTH SCROLL (one engine only) =============== */
let lenis;
if (!calm && !phone) {                       // phones keep native scrolling
  lenis = new Lenis({ lerp: .1, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* =============== 3. MOUNTAIN DIVIDERS (colour = next section) =============== */
$$('[data-div]').forEach(s => {
  const c = s.dataset.div;
  s.insertAdjacentHTML('beforebegin', `<svg class="div" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}" opacity=".45" d="M0 130L180 60 330 120 520 30 760 125 960 55 1180 120 1440 40V200H0Z"/><path fill="${c}" d="M0 170L240 105 420 160 650 90 880 165 1100 110 1300 150 1440 115V200H0Z"/></svg>`);
});
$$('[data-bg]').forEach(el => el.style.backgroundImage = `url(${el.dataset.bg})`);

/* =============== 4. REALISTIC CLOUDS (WebGL) =============== */
const flight = { z: 0 };                     // how far we have flown
(function () {
  const sky = $('#sky'), gl = sky.getContext('webgl');
  if (!gl) return;                           // no WebGL: green sky stays
  const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fs = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform vec2 r; uniform float t,z;
  float h(vec2 v){vec3 a=fract(vec3(v.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fbm(vec2 v){float s=0.,a=.5;for(int i=0;i<${phone ? 4 : 5};i++){s+=a*n(v);v=v*2.03+17.;a*=.5;}return s;}
  void main(){
    vec2 q=(gl_FragCoord.xy-.5*r)/r.y;
    vec4 o=vec4(0.);
    for(int i=0;i<3;i++){
      float k=float(i), d=fract(k/3.+z+t*.012);      /* depth: far 0, near 1 */
      vec2 v=q*mix(6.,.8,d)*${phone ? '1.5' : '1.0'}+k*11.3;
      float c=fbm(v+fbm(v*1.3+t*.02));
      float a=smoothstep(${phone ? '.42,.72' : '.48,.8'},c)*sin(d*3.14159);
      a*=.35+.65*smoothstep(.1,.55,length(q*vec2(.6,1.4)));  /* clear around name */
      float lit=smoothstep(.5,.85,fbm(v+vec2(.1,.25)));
      vec3 col=mix(vec3(1.,.96,.88),vec3(.56,.72,.64),lit);
      o=vec4(col*a,a)+o*(1.-a);
    }
    gl_FragColor=o;
  }`;
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
  });
  gl.bindAttribLocation(pr, 0, 'a');
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = k => gl.getUniformLocation(pr, k), R = u('r'), T = u('t'), Z = u('z');
  let visible = true, last = 0;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe($('#top'));
  const size = () => {                       // half resolution keeps it fast
    sky.width = sky.clientWidth * .5; sky.height = sky.clientHeight * .5;
    gl.viewport(0, 0, sky.width, sky.height);
  };
  size(); addEventListener('resize', size);
  gsap.ticker.add(time => {
    if (!visible || (phone && time - last < .032)) return;   // 30fps on phones
    last = time;
    gl.uniform2f(R, sky.width, sky.height);
    gl.uniform1f(T, calm ? 0 : time);
    gl.uniform1f(Z, flight.z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
})();

/* =============== 5. HERO: rising into the Sahyadri sky =============== */
/* =============== 5. HERO: CINEMATIC SHUTTER + MOUNTAINS =============== */

const hero = $('#top');
const title = $('.title');

const intro = gsap.timeline({
    defaults: {
        ease: 'none'
    },

    scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: phone ? '+=130%' : '+=220%',
        pin: true,
        scrub: 1
    }
});

/* SHUTTER OPENING */

intro.to('.shutter-top', {
    yPercent: -105,
    duration: .35
}, 0);

intro.to('.shutter-bottom', {
    yPercent: 105,
    duration: .35
}, 0);

/* INTRO TEXT DISAPPEARS */

intro.to('.shutter-content', {
    opacity: 0,
    duration: .12
}, 0);

/* EXISTING HERO ANIMATION */

intro.to(flight, {
    z: 1.6,
    duration: 1
}, 0);

intro.to('.p0', {
    yPercent: 110,
    duration: .6
}, 0);

intro.to('.p1', {
    yPercent: 110,
    duration: .45
}, 0);

intro.to('.glow', {
    y: '-30vh',
    scale: 1.5,
    duration: 1
}, 0);

intro.to(title, {
    scale: 1.12,
    y: '-4vh',
    duration: 1
}, 0);

/* INTRO TITLE APPEARANCE */

if (!calm) {
    gsap.from('.shutter-content > *', {
        opacity: 0,
        y: 20,
        duration: 1,
        stagger: .15,
        ease: 'power2.out'
    });
}

/* =============== 6. CINEMATIC FILM (forts, coast, shrines) =============== */
$$('[data-img]').forEach(el => el.style.backgroundImage = `linear-gradient(transparent 30%,rgba(0,0,0,.65)),url(${el.dataset.img})`);
const film = gsap.timeline({ defaults:{ ease:'none' }, scrollTrigger:{ trigger:'#story', start:'top top', end: phone ? '+=170%' : '+=240%', pin:true, scrub:true } });
film.from('.bar', { height:0, duration:.3 });
$$('.shot').forEach((shot, i, all) => {
  film.to(shot, { opacity:1, duration:.3 })
      .fromTo(shot.firstElementChild, { scale:1.18 }, { scale:1, duration:1 }, '<')
      .from(shot.querySelector('h2'), { y:70, duration:.5 }, '<');
  if (i < all.length - 1) film.to(shot, { opacity:0, duration:.3 });
});

/* =============== 7. TRIP DATA: "name|price|destination" under each journey type =============== */
const DEST = { G:'Goa & Konkan', S:'Sahyadri Treks & Camps', U:'Pune, Mumbai & Hills', H:'Himalaya', K:'South India', P:'Pilgrimage', M:'Marathwada Heritage' };
// Individual spot images — keep these images beside index.html

const SPOT_IMAGES = {
  'Goa': 'goa.jpg',
  'Malvan': 'malvan.jpg',
  'Gokarna': 'gokarna.jpg',
  'Manali': 'manali.jpg',
  'Kalsubai': 'kalsubai.jpg',
  'Vasota': 'vasota.jpg',
  'Harishchandragad': 'harishchandragad.jpg',
  'Ratangad': 'ratangad.jpg',
  'Bhandardhara': 'bhandardhara.jpg',
  'Fireflies Festival': 'Fireflies Festival.jpg',
  'Waterfall Exploration': 'Waterfall Exploration.jpg',
  'Himalayas': 'himalayas.jpg',
  'Ajanta Caves': 'ajanta caves.jpg',
  'Ellora Caves': 'ellora caves.jpg',
  'Daulatabad Fort': 'daulatabad fort.jpg',
  'Lonar Crater': 'lonar crater.jpg',
  'Bibi Ka Maqbara': 'bibi ka maqbara.jpg',
  'Chhatrapati Sambhajinagar': 'chhatrapati sambhajinagar.jpg',
  'Pune': 'pune.jpg',
  'Mumbai': 'mumbai.jpg',
  'Lonavala': 'lonavala.jpg',
  'Imagica Theme Park': 'imagica theme park.jpg',
  'Science Centre': 'science centre.jpg',
  'Nature & Wildlife Exploration': 'nature & wildlife exploration.jpg',
  'Jungle Adventure Camp': 'jungle adventure camp.jpg',
  'Historical Forts': 'historical forts.jpg',
  'Kedarnath': 'kedarnath.jpg',
  'Badrinath': 'badrinath.jpg',
  'Char Dham': 'char dham.jpg',
  'Vaishno Devi': 'vaishno devi.jpg',
  'Shirdi': 'shirdi.jpg',
  'Shani Shingnapur': 'shani shingnapur.jpg',
  'Pandharpur': 'pandharpur.jpg',
  'Tuljapur': 'tuljapur.jpg',
  'Akkalkot': 'akkalkot.jpg',
  'Gangapur': 'gangapur.jpg',
  'Trimbakeshwar': 'trimbakeshwar.jpg',
  'Bhimashankar': 'bhimashankar.jpg',
  'Grishneshwar': 'grishneshwar.jpg',
  'Omkareshwar': 'omkareshwar.jpg',
  'Ujjain': 'ujjain.jpg',
  'Ashtavinayak': 'ashtavinayak.jpg',
  'Nashik Panchavati': 'nashik panchavati.jpg',
  'Hampi': 'hampi.jpg',
  'Kerala': 'kerala.jpg',
  'Kasol': 'kasol.jpg',
  'Rishikesh': 'rishikesh.jpg',
  'Kedarkantha': 'kedarkantha.jpg',
  'Dehradun': 'dehradun.jpg',
  'Delhi': 'delhi.jpg',
  'Vasota Jungle': 'vasota jungle.jpg',
  'Harihar Fort': 'harihar fort.jpg',
  'Raigad Fort': 'raigad fort.jpg',
  'Jivdhan Fort': 'jivdhan fort.jpg',
  'Bhairavgad': 'bhairavgad.jpg',
  'Alang–Madan–Kulang': 'Alang-Madan-Kulang.jpg',
  'Andharban': 'andharban.jpg',
  'Adrai': 'adrai.jpg',
  'Devkund Waterfall': 'devkund waterfall.jpg',
  'Kalu Waterfall': 'kalu waterfall.jpg',
  'Tadiandamol': 'tadiandamol.jpg',
  'Pushpagiri': 'pushpagiri.jpg',
  'Tarkarli': 'tarkarli.jpg',
  'Nenemachi Waterfall': 'nenemachi waterfall.jpg',
  'Lonar Lake': 'lonar lake.jpg',
  'Mahabaleshwar': 'mahabaleshwar.jpg',
  'Panchgani': 'panchgani.jpg',
  'Matheran': 'matheran.jpg'
};

function getTripImage(name) {
  const n = name.toLowerCase();

  const rules = [
    [/goa/, 'Goa'],
    [/malvan|tarkarli/, 'Malvan'],
    [/gokarna/, 'Gokarna'],
    [/manali/, 'Manali'],
    [/kasol/, 'Kasol'],
    [/kedarkantha/, 'Kedarkantha'],
    [/kedarnath/, 'Kedarnath'],
    [/badrinath/, 'Badrinath'],
    [/char dham/, 'Char Dham'],
    [/vaishno devi/, 'Vaishno Devi'],
    [/rishikesh/, 'Rishikesh'],
    [/kalsubai/, 'Kalsubai'],
    [/vasota/, 'Vasota'],
    [/harishchandragad/, 'Harishchandragad'],
    [/ratangad/, 'Ratangad'],
    [/bhandardhara/, 'Bhandardhara'],
    [/fireflies/, 'Fireflies Festival'],
    [/waterfall exploration/, 'Waterfall Exploration'],
    [/himalayan|himalaya/, 'Himalayas'],
    [/ajanta/, 'Ajanta Caves'],
    [/ellora/, 'Ellora Caves'],
    [/daulatabad/, 'Daulatabad Fort'],
    [/lonar crater/, 'Lonar Crater'],
    [/lonar lake/, 'Lonar Lake'],
    [/bibi ka maqbara/, 'Bibi Ka Maqbara'],
    [/sambhajinagar/, 'Chhatrapati Sambhajinagar'],
    [/pune/, 'Pune'],
    [/mumbai/, 'Mumbai'],
    [/lonavala/, 'Lonavala'],
    [/imagica/, 'Imagica Theme Park'],
    [/science centre/, 'Science Centre'],
    [/nature|wildlife/, 'Nature & Wildlife Exploration'],
    [/jungle adventure/, 'Jungle Adventure Camp'],
    [/historical fort/, 'Historical Forts'],
    [/shirdi/, 'Shirdi'],
    [/shani shingnapur/, 'Shani Shingnapur'],
    [/pandharpur/, 'Pandharpur'],
    [/tuljapur/, 'Tuljapur'],
    [/akkalkot/, 'Akkalkot'],
    [/gangapur/, 'Gangapur'],
    [/trimbakeshwar/, 'Trimbakeshwar'],
    [/bhimashankar/, 'Bhimashankar'],
    [/grishneshwar/, 'Grishneshwar'],
    [/omkareshwar/, 'Omkareshwar'],
    [/mahakaleshwar|ujjain/, 'Ujjain'],
    [/ashtavinayak/, 'Ashtavinayak'],
    [/panchavati|nashik/, 'Nashik Panchavati'],
    [/hampi/, 'Hampi'],
    [/kerala/, 'Kerala'],
    [/harihar/, 'Harihar Fort'],
    [/raigad/, 'Raigad Fort'],
    [/jivdhan/, 'Jivdhan Fort'],
    [/bhairavgad/, 'Bhairavgad'],
    [/alang|madan|kulang/, 'Alang–Madan–Kulang'],
    [/andharban/, 'Andharban'],
    [/adrai/, 'Adrai'],
    [/devkund/, 'Devkund Waterfall'],
    [/kalu waterfall/, 'Kalu Waterfall'],
    [/tadiandamol/, 'Tadiandamol'],
    [/pushpagiri/, 'Pushpagiri'],
    [/nenemachi/, 'Nenemachi Waterfall'],
    [/mahabaleshwar/, 'Mahabaleshwar'],
    [/panchgani/, 'Panchgani'],
    [/matheran/, 'Matheran'],
    [/dehradun/, 'Dehradun'],
    [/delhi/, 'Delhi']
  ];

  for (const [pattern, spot] of rules) {
    if (pattern.test(n)) return SPOT_IMAGES[spot];
  }

  return 'sahyadri.jpg';
}
const RAW = {
'Ladies Special': `Ladies Special Goa Tour|7999|G
Ladies Special Malvan Tour|6499|G
Ladies Special Gokarna Tour|5999|G
Ladies Special Manali Tour|9999|H
Ladies Special Kalsubai Night Trek|1799|S
Ladies Special Vasota Camping|3499|S
Ladies Special Harishchandragad Trek|1999|S
Ladies Special Ratangad Trek|1799|S
Ladies Special Bhandardhara Camping|2499|S
Ladies Special Fireflies Festival|2499|S
Ladies Special Waterfall Exploration|1499|S
Ladies Special Himalayan Adventure|9999|H`,
'School Trips': `Ajanta Caves Educational Tour|699|M
Ellora Caves Educational Tour|499|M
Daulatabad Fort Educational Tour|399|M
Lonar Crater Educational Tour|899|M
Bibi Ka Maqbara Heritage Tour|299|M
Chhatrapati Sambhajinagar Heritage Tour|499|M
Pune Educational Tour|1499|U
Mumbai Educational Tour|2499|U
Lonavala School Picnic|1499|U
Imagica Theme Park |2499|U
Science Centre Tour|699|U
Nature & Wildlife Exploration|799|S
Jungle Adventure Camp|1499|S
Historical Fort Exploration|699|S
School Trekking Adventure|999|S
School Annual Picnic|799|U`,
'Devotional Trips': `Kedarnath Dham Yatra|8999|H
Badrinath Dham Yatra|8499|H
Char Dham Yatra|24999|H
Vaishno Devi Yatra|9999|H
Shirdi Sai Baba Darshan|999|P
Shani Shingnapur Darshan|699|P
Pandharpur Vitthal Darshan|1499|P
Tuljapur Tulja Bhavani Darshan|999|P
Akkalkot Swami Samarth Darshan|1499|P
Gangapur Datta Darshan|1499|P
Trimbakeshwar Darshan|1499|P
Bhimashankar Jyotirlinga|1999|P
Grishneshwar Jyotirlinga|499|P
Omkareshwar Yatra|2999|P
Mahakaleshwar Ujjain Darshan|3499|P
Ashtavinayak Yatra|4999|P
Jyotirlinga Darshan Tour|5999|P
Nashik Panchavati Darshan|1499|P`,
'Youngster Trips': `Goa Tour|7999|G
Malvan–Tarkarli Tour|6499|G
Gokarna Tour|5999|G
Hampi Backpacking Tour|5499|K
Kerala Tour|11999|K
Manali Tour|9999|H
Kasol–Manali Tour|11999|H
Rishikesh Adventure Tour|9999|H
Kedarkantha Trek (Sankri)|5999|H
Kedarkantha Trek (Dehradun)|6999|H
Kedarkantha Trek (Delhi)|7999|H
Kalsubai Night Trek|1799|S
Harishchandragad Trek|1999|S
Vasota Jungle Trek|3499|S
Ratangad Flower Trek|1799|S
Harihar Fort Trek|1799|S
Raigad Fort Trek|1499|S
Jivdhan Fort Trek|1999|S
Bhairavgad Trek|1999|S
Alang–Madan–Kulang Trek|3999|S
Andharban Jungle Trek|1799|S
Adrai Jungle Trek|1799|S
Devkund Waterfall Trek|1799|S
Kalu Waterfall Trek|1799|S
Tadiandamol Trek|5999|K
Pushpagiri Trek|5999|K
Vasota Lakeside Camping|3499|S
Bhandardhara Camping|2499|S
Fireflies Festival Camping|2499|S
Lakeside Bonfire Camping|1999|S
Malvan Scuba Diving|1499|G
Tarkarli Water Sports|999|G
Adventure Photography Tour|1499|S
Himalayan Backpacking Expedition|12999|H`,
'Quick Weekends': `Kalsubai Night Trek|1799|S
Harishchandragad Trek|1999|S
Ratangad Trek|1799|S
Harihar Fort Trek|1799|S
Raigad Fort Trek|1499|S
Jivdhan Fort Trek|1999|S
Bhairavgad Trek|1999|S
Devkund Waterfall Trek|1799|S
Kalu Waterfall Trek|1799|S
Nenemachi Waterfall Trek|1499|S
Bhandardhara One-Day Trip|999|S
Ajanta Caves Trip|699|M
Ellora Caves Trip|499|M
Lonar Lake Trip|899|M
Vasota Jungle Trek & Lakeside Camping|3499|S
Ratangad Trek & Camping|2999|S
Harishchandragad Night Trek|2499|S
Adrai Jungle Trek|2499|S
Andharban Jungle Trek|2499|S
Fireflies Festival Camping|2499|S
Bhandardhara Camping|2499|S
Kalsubai Trek & Camping|2499|S
Malvan–Tarkarli Tour|6499|G
Goa Weekend Tour|7999|G
Gokarna Beach Tour|5999|G
Hampi Weekend Tour|5499|K
Lonavala Camping|2999|U
Mahabaleshwar Tour|3999|U
Panchgani Tour|3499|U
Matheran Weekend Tour|3499|U`
};
const seen = new Map();

Object.entries(RAW).forEach(([aud, txt]) => {
  txt.split('\n').forEach(line => {
    if (!line.trim()) return;

    const [name, price, d] = line.split('|');
    const cleanName = name.trim();
    const key = cleanName + '|' + price.trim();

    if (!seen.has(key)) {
      seen.set(key, {
        name: cleanName,
        price: Number(price),
        dest: DEST[d.trim()],
        img: getTripImage(cleanName),
        aud: []
      });
    }

    seen.get(key).aud.push(aud);
  });
});

const TRIPS = [...seen.values()].map((t, id) => ({
  ...t,
  id
}));
const AUDS = ['All', ...Object.keys(RAW)], DESTS = ['All', ...Object.values(DEST)], PAGE = 12;

/* =============== 8. TRIPS: one list, filtered by journey type, destination and search =============== */
const q = $('#q'), grid = $('#all'), audRow = $('#aud'), destRow = $('#dest'), more = $('#more'), count = $('#count'), picked = new Set();
let aud = 'All', dest = 'All', shown = PAGE, timer;
const chips = (list, cur, key) => list.map(c => `<button class="chip${c === cur ? ' on' : ''}" data-${key}="${c}" aria-pressed="${c === cur}">${c}</button>`).join('');
const card = t => `
  <article class="trip">

    <img
      class="img"
      src="${t.img}"
      alt="${t.name}"
      loading="lazy"
      decoding="async"
      onerror="this.remove()"
    >

    <h3>${t.name}</h3>

    <p>${t.dest}<br>${t.aud.join(' · ')}</p>

    <div class="trip-foot">
      <strong>Starting from ${inr(t.price)}</strong>

      <button
        class="ask"
        data-pick="${t.id}"
        aria-pressed="false"
      >Select trip</button>
    </div>

  </article>`;

function syncPicks() {                       // update buttons in place
  $$('[data-pick]').forEach(b => {
    const on = picked.has(+b.dataset.pick);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'In bag ✓' : 'Select trip';
  });
}
function renderTrips(reset = true) {
  if (reset) shown = PAGE;
  const term = q.value.trim().toLowerCase();
  audRow.innerHTML = chips(AUDS, aud, 'a'); destRow.innerHTML = chips(DESTS, dest, 'd');
  const list = TRIPS.filter(t => (aud === 'All' || t.aud.includes(aud)) && (dest === 'All' || t.dest === dest)
    && (t.name + ' ' + t.dest + ' ' + t.aud.join(' ')).toLowerCase().includes(term));
  grid.innerHTML = list.slice(0, shown).map(card).join('') || '<p class="empty">No trips match yet. Try another place, or message us on WhatsApp.</p>';
  count.textContent = `${list.length} trip${list.length === 1 ? '' : 's'}`;
  more.hidden = list.length <= shown;
  more.textContent = `Show more trips (${list.length - shown} left)`;
  syncPicks();
  clearTimeout(timer);                       // re-measure once, not on every key
  timer = setTimeout(() => ScrollTrigger.refresh(), 250);
}
q.oninput = () => renderTrips();

/* =============== 9. TRIP BAG: only holds selected trips =============== */
const bag = $('.bag');
function renderBag() {
  const chosen = TRIPS.filter(t => picked.has(t.id));
  const total = chosen.reduce((s, t) => s + t.price, 0);
  $('.list').innerHTML = chosen.map(t => `<div class="item">
    <span><strong>${t.name}</strong>${t.dest}<br>${inr(t.price)} per person</span>
    <button class="rm" data-rm="${t.id}" aria-label="Remove ${t.name}"><i class="bi bi-trash3"></i></button></div>`).join('')
    || '<p class="empty">Your bag is empty. Choose a journey and tap Select trip.</p>';
  $('.sum').textContent = chosen.length ? `${chosen.length} selected, ${inr(total)} per person` : '';
  $('.bagbtn b').textContent = chosen.length;
  const lines = chosen.map(t => `• ${t.name} (${inr(t.price)} per person)`).join('\n');
  $('.enq').href = waLink(`Hi Ghatwalkers, I would like details about:\n${lines}\nPlease share dates and itinerary.`);
  $('.book').href = waLink(`Hi Ghatwalkers, I want to book:\n${lines}\nPlease confirm seats and payment steps.`);
  $$('.bag .go').forEach(a => a.classList.toggle('off', !chosen.length));
  syncPicks();
}
const openBag = open => { document.body.classList.toggle('bag-open', open); bag.inert = !open; };

/* =============== 10. CLICKS: journey cards filter trips, Select opens the bag =============== */
document.addEventListener('click', e => {
  const hit = s => e.target.closest(s);
  let el;
  if ((el = hit('[data-a]'))) { aud = el.dataset.a; renderTrips(); }
  else if ((el = hit('[data-d]'))) { dest = el.dataset.d; renderTrips(); }
  else if ((el = hit('.aud-card'))) { aud = el.dataset.audience; dest = 'All'; q.value = ''; renderTrips(); }   // its #trips link does the scrolling
  else if (hit('#more')) { shown += PAGE; renderTrips(false); }
  else if ((el = hit('[data-pick]'))) { picked.add(+el.dataset.pick); renderBag(); openBag(true); }
  else if ((el = hit('[data-rm]'))) { picked.delete(+el.dataset.rm); renderBag(); }
  else if (hit('.bagbtn')) openBag(true);
  else if (hit('.shade, .bag .x')) openBag(false);
});
addEventListener('keydown', e => e.key === 'Escape' && openBag(false));
renderTrips(); renderBag();

/* =============== 11. NAVBAR AND FOOTER LINKS =============== */
const nav = $('.gw-nav'), burger = $('.burger');
const toggle = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => toggle(!nav.classList.contains('open'));
$$('.gw-nav a').forEach(a => a.addEventListener('click', () => toggle(false)));
const solid = () => nav.classList.toggle('solid', $('#journeys').getBoundingClientRect().top < 90);
addEventListener('scroll', solid, { passive:true }); solid();

$$('.wa').forEach(a => a.href = waLink('Hi Ghatwalkers, I want to plan a trip.'));
$('#ig').href = CONFIG.instagram || '#';
$('#mail').href = CONFIG.email ? 'mailto:' + CONFIG.email : '#';

/* =============== 12. YOUR LOGO (mountain stays if the file is missing) =============== */
const logo = new Image();
logo.onload = () => $$('.logo svg, .title > svg').forEach(s => { const i = logo.cloneNode(); i.className = 'mark'; i.alt = ''; s.replaceWith(i); });
logo.src = CONFIG.logo;

/* =============== 13. DIVIDER AND SEA REVEALS =============== */
if (!calm) {
  $$('.div').forEach(el => gsap.from(el.firstElementChild, { y:70, ease:'none', scrollTrigger:{ trigger:el, start:'top bottom', end:'bottom 40%', scrub:true } }));
  $$('.wv').forEach((w, i) => gsap.fromTo(w, { x:i % 2 ? -90 : 90 }, { x:0, ease:'none', scrollTrigger:{ trigger:'.beach', start:'top bottom', end:'bottom bottom', scrub:true } }));
}
addEventListener('load', () => ScrollTrigger.refresh());
