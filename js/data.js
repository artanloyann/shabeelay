/* ============================================================
   SHABEELAY — single source of truth
   Rooms, dining, experiences, rates. Read by every page +
   the booking flow. Image paths point at real assets where
   they exist; room/dining interiors use graceful placeholders
   (see .ph in site.css) until real photography arrives.
   ============================================================ */

window.SHB = (function () {
  // ---- currency -------------------------------------------------
  const CURRENCY = {
    ETB: { code: 'ETB', symbol: 'Br', label: 'ETB', rate: 1 },
    USD: { code: 'USD', symbol: '$', label: 'USD', rate: 1 } // prices stored per-currency, not converted
  };

  // ---- rooms ----------------------------------------------------
  // price is per night. Stored explicitly in ETB and USD so the
  // toggle never shows an awkward live-converted number.
  const ROOMS = [
    {
      id: 'highland-dome',
      name: 'Highland Dome',
      tier: 'Room',
      tagline: 'Where a stay begins',
      sleeps: 2, beds: '1 Queen', size: 38, view: 'Garden & lawns',
      etb: 9200, usd: 165,
      img: 'shabeely_images/image-167.png',
      ph: 'dome',
      short: 'A single aqal dome opening onto green lawns — the everyday made quietly extraordinary.',
      long: [
        'Step inside the dome and the noise of the journey falls away. Warm plaster curves overhead; a low bed faces a wall of light where the lawns begin.',
        'Wake to highland air and the smell of watered ground — then walk three minutes to breakfast under the arches.'
      ],
      amenities: ['Domed aqal architecture', 'King or queen bed', 'Rain shower', 'Garden terrace', 'Highland Wi-Fi', 'Tea & coffee tray']
    },
    {
      id: 'aqal-suite',
      name: 'Aqal Suite',
      tier: 'Suite',
      tagline: 'The dome, reimagined',
      sleeps: 2, beds: '1 King', size: 52, view: 'Domes & gardens',
      etb: 16500, usd: 295,
      img: 'shabeely_images/image-166.png',
      ph: 'suite',
      short: 'A generous suite beneath the signature dome, with a sitting area and a terrace facing the pavilions.',
      long: [
        'The aqal — the dwelling Somali families have carried across this land for centuries — drawn large, in light and stone. A sitting room curves into the sleeping space; the terrace looks out over the lit pavilions at dusk.',
        'Settle into the armchair as the domes turn gold. This is heritage you can lie down inside.'
      ],
      amenities: ['Separate sitting area', 'King bed', 'Soaking tub & rain shower', 'Private terrace', 'Nespresso & minibar', 'Twice-daily service']
    },
    {
      id: 'shabelle-river-view',
      name: 'Shabelle River-View',
      tier: 'Suite',
      tagline: 'The leopard\u2019s river, in sight',
      sleeps: 3, beds: '1 King + sofa bed', size: 58, view: 'Water features & highlands',
      etb: 22000, usd: 390,
      img: 'shabeely_images/image-182.png',
      ph: 'river',
      short: 'Wake to the sound of water — the suite looks toward the leopard fountain and the open highlands beyond.',
      long: [
        'Named for the Shabelle, the river that gives this arid land its abundance. Your windows hold the water features and, past them, the highlands running blue to the horizon.',
        'Open the doors at dawn and let the sound of moving water fill the room. In an arid country, this is the rarest luxury of all.'
      ],
      amenities: ['Water-facing aspect', 'King bed + sofa bed', 'Soaking tub', 'Wide terrace', 'Minibar & espresso', 'Evening turndown']
    },
    {
      id: 'leopard-pavilion',
      name: 'Leopard Pavilion',
      tier: 'Pavilion',
      tagline: 'Quiet power, certain of itself',
      sleeps: 2, beds: '1 King', size: 72, view: 'Falls & monument',
      etb: 34000, usd: 600,
      img: 'shabeely_images/image-168.png',
      ph: 'leopard',
      short: 'A stand-alone pavilion near the leopard falls, for those who want the brand made literal a few steps from the door.',
      long: [
        'A pavilion of your own, set where the leopard stands in stone over falling water. Drystone, dark timber, a deep tub facing the highland light.',
        'At golden hour the falls catch fire and the sculptures prowl their ledge. You watch it from your own terrace, a glass in hand.'
      ],
      amenities: ['Stand-alone pavilion', 'King bed', 'Outdoor soaking tub', 'Falls-side terrace', 'Full minibar', 'Personal host on request']
    },
    {
      id: 'medemer-family-aqal',
      name: 'Medemer Family Aqal',
      tier: 'Family',
      tagline: 'Room for generations',
      sleeps: 5, beds: '1 King + 2 Twin', size: 84, view: 'Play green & gardens',
      etb: 28000, usd: 495,
      img: 'shabeely_images/image-186.png',
      ph: 'family',
      short: 'Two connected domes by the play green — built for the way families actually travel together.',
      long: [
        'Two domes joined as one: a parents\u2019 room, a children\u2019s room, a shared sitting space that opens to the lawns where the playground waits.',
        'The children are out the door and onto the green before you\u2019ve unpacked. You make tea, and watch them from the terrace.'
      ],
      amenities: ['Two connected domes', 'King + twin beds', 'Two bathrooms', 'Steps from the play green', 'Family dining tray', 'Cots on request']
    },
    {
      id: 'diplomatic-suite',
      name: 'The Diplomatic Suite',
      tier: 'Flagship',
      tagline: 'For the occasion that matters',
      sleeps: 2, beds: '1 King', size: 120, view: 'The estate, end to end',
      etb: 60000, usd: 1050,
      img: 'shabeely_images/image-184.png',
      ph: 'flagship',
      short: 'The estate\u2019s flagship residence — a private wing for heads of delegation and those who travel with them.',
      long: [
        'A residence, not a room: a study, a dining room for private meetings, a bedroom under the largest dome on the property, and a terrace that takes in the whole estate at dusk.',
        'A place built to receive the most important guests of a young, ambitious nation — and to make them feel, quietly, that they are exactly where they should be.'
      ],
      amenities: ['Private wing & study', 'Dining for 8', 'Butler service', 'Panoramic terrace', 'Secure arrival', 'Meeting-room access']
    }
  ];

  // ---- dining ---------------------------------------------------
  const DINING = [
    {
      id: 'shabelle',
      name: 'Shabelle',
      kind: 'Riverside fine dining',
      hours: 'Dinner · 6:30\u201310:30 pm',
      img: 'shabeely_images/image-182.png',
      ph: 'river',
      short: 'Slow dining beside the water features, where East-African produce meets the discipline of a great kitchen.',
      dishes: ['Slow-roast goat, berbere & honey', 'Highland trout, dulet spice', 'Fruit-Park sorbet, ten ways']
    },
    {
      id: 'suqaar-house',
      name: 'Suqaar House',
      kind: 'Somali grill',
      hours: 'All day · 12\u201311 pm',
      img: 'shabeely_images/image-168.png',
      ph: 'grill',
      short: 'Open fire, camel and goat suqaar, fresh anjero and sweet shaah — the food of this region, done properly.',
      dishes: ['Camel suqaar, cumin & lime', 'Goat over basmati & raisins', 'Anjero, honey & ghee']
    },
    {
      id: 'medemer-hall',
      name: 'Medemer Hall',
      kind: 'Banquet & celebration · up to 400',
      hours: 'By arrangement',
      img: 'shabeely_images/image-184.png',
      ph: 'hall',
      short: 'A hall built for gatherings of consequence — weddings, delegations, the dinners a region remembers.',
      dishes: ['Whole-roast feast service', 'Plated banquet menus', 'Regional coffee ceremony']
    }
  ];

  // ---- experiences ---------------------------------------------
  const EXPERIENCES = [
    {
      id: 'leopard-falls', name: 'The Leopard Falls', kicker: 'Signature',
      img: 'shabeely_images/image-168.png',
      short: 'The namesake in stone, prowling above cascading water. Best at golden hour, when the whole feature catches fire.'
    },
    {
      id: 'fruit-park', name: 'The 10,000-Tree Fruit Park', kicker: 'Abundance',
      img: '', ph: 'fruit',
      short: 'Ten thousand trees coaxed from dry highland ground — walk the rows, taste the season, watch an arid land made green.'
    },
    {
      id: 'camel-park', name: 'The Camel Park', kicker: 'Heritage',
      img: '', ph: 'camel',
      short: 'An authentic camel park, the animal at the heart of Somali pastoral life — meet them, walk with them, learn their world.'
    },
    {
      id: 'walks', name: '15.4 km of Shaded Walks', kicker: 'Air',
      img: 'shabeely_images/image-167.png',
      short: 'Paths winding the length of the estate, shaded and lamp-lit, made for the long slow walk that ends a good day.'
    },
    {
      id: 'cultural-venue', name: 'The Cultural Venue', kicker: 'Gathering',
      img: 'shabeely_images/image-184.png',
      short: 'A dedicated stage for heritage, music and performance — where the region tells its own story, in its own voice.'
    }
  ];

  // ---- recognition (quiet trust signals — News page) -----------
  const RECOGNITION = [
    {
      img: 'shabeely_images/image-196.png',
      title: 'Inaugurated by three heads of state',
      body: 'Opened on 31 January 2026 in the presence of the leaders of Ethiopia, Somalia and Djibouti \u2014 a flagship of the Dine for Generations initiative.'
    },
    {
      img: 'shabeely_images/image-188.png',
      title: 'A Medemer flagship',
      body: 'Built in the spirit of Medemer \u2014 coming together \u2014 as proof that an arid region can be made abundant, and welcoming to the world.'
    },
    {
      img: 'shabeely_images/image-199.png',
      title: 'A region, reintroduced',
      body: 'A statement of confidence and permanence for the Somali Region of Ethiopia \u2014 world-class hospitality, ~29 km from Jigjiga.'
    }
  ];

  // ---- helpers --------------------------------------------------
  function getCurrency() {
    const c = localStorage.getItem('shb_currency');
    return c === 'USD' ? 'USD' : 'ETB';
  }
  function setCurrency(c) {
    localStorage.setItem('shb_currency', c === 'USD' ? 'USD' : 'ETB');
  }
  function priceOf(room, cur) {
    cur = cur || getCurrency();
    return cur === 'USD' ? room.usd : room.etb;
  }
  function fmtPrice(amount, cur) {
    cur = cur || getCurrency();
    const n = Math.round(amount).toLocaleString('en-US');
    return cur === 'USD' ? '$' + n : 'Br\u202F' + n;
  }
  function roomById(id) { return ROOMS.find(r => r.id === id) || null; }

  // ---- shared "stay intent" -----------------------------------
  // One memory for the booking bars (hero desk + sticky dock) and
  // the booking page. Whatever the guest types in one place is
  // remembered everywhere, for the whole session. This is what
  // makes the two bars feel like one instrument, not two widgets.
  const isoOf = d => d.toISOString().slice(0, 10);
  function todayISO() { return isoOf(new Date()); }
  function nightsBetween(a, b) {
    if (!a || !b) return 0;
    const d = (new Date(b) - new Date(a)) / 86400000;
    return d > 0 ? Math.round(d) : 0;
  }
  function defaultStay() {
    const t = new Date(), i = new Date(t), o = new Date(t);
    i.setDate(i.getDate() + 14); o.setDate(o.getDate() + 16);
    return { in: isoOf(i), out: isoOf(o), guests: 2 };
  }
  let _stay = null;
  function getStay() {
    if (!_stay) {
      try { _stay = JSON.parse(sessionStorage.getItem('shb_stay')); } catch (e) {}
      if (!_stay || !_stay.in || !_stay.out) _stay = defaultStay();
    }
    return _stay;
  }
  function setStay(patch) {
    _stay = Object.assign(getStay(), patch);
    try { sessionStorage.setItem('shb_stay', JSON.stringify(_stay)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('shb:stay', { detail: Object.assign({}, _stay) }));
    return _stay;
  }
  function minRoomPrice(cur) {
    cur = cur || getCurrency();
    return ROOMS.reduce((m, r) => Math.min(m, cur === 'USD' ? r.usd : r.etb), Infinity);
  }

  // ---- view helpers (shared card markup) -----------------------
  function placeholder(item, tag) {
    return `<div class="ph${item.ph === 'fruit' || item.ph === 'camel' ? ' green-toned' : ''}">`
      + `<span class="ph-tag">${tag || 'Artist\u2019s impression'}</span>`
      + `<span class="ph-dome"></span>`
      + `<span class="ph-label">${item.name}</span></div>`;
  }
  function media(item, tag) {
    return item.img ? `<img src="${item.img}" alt="${item.name}" loading="lazy">` : placeholder(item, tag);
  }
  function roomCardHTML(room) {
    return `<a class="room-card" href="room.html?room=${room.id}" data-cursor data-reveal="up">
      <div class="media">${media(room)}<span class="tier">${room.tier}</span></div>
      <div class="body">
        <h3 class="serif">${room.name}</h3>
        <div class="tg">${room.tagline}</div>
        <p class="desc">${room.short}</p>
        <div class="specs">
          <span>Sleeps ${room.sleeps}</span><span>${room.beds}</span><span>${room.size}&nbsp;m²</span>
        </div>
        <div class="rc-foot">
          <div class="price"><div class="from">From / night</div>
            <span class="amt"><span class="price-amt" data-etb="${room.etb}" data-usd="${room.usd}">${fmtPrice(room.etb)}</span></span>
          </div>
          <span class="link-ar">View room <span class="ar">&rarr;</span></span>
        </div>
      </div>
    </a>`;
  }

  return {
    CURRENCY, ROOMS, DINING, EXPERIENCES, RECOGNITION,
    getCurrency, setCurrency, priceOf, fmtPrice, roomById,
    getStay, setStay, defaultStay, todayISO, nightsBetween, minRoomPrice,
    placeholder, media, roomCardHTML
  };
})();
