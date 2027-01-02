/* ==========================================================================
   Hôtel Vélora — Interactive JavaScript (English · Ubud, Bali)
   Features: USD/IDR Currency Toggle, Room Filter & Detail Modal,
   Quick Booking Bar & Live Price Calculator, Balanced 4×3 Gallery Lightbox,
   Testimonial Slider, Journal Reader, Scroll Reveal & Subtle Parallax
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */
  let currentCurrency = 'usd';
  let currentFilter = 'all';
  let currentTestimonial = 0;
  let currentLightboxIndex = 0;
  let currentPromo = null; // { code, rate, label }
  let currentLocFilter = 'all';
  let currentMenuTab = 'breakfast';

  const loadJson = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  };
  let savedSuites = loadJson('velora_wishlist', []);
  let savedStays = loadJson('velora_stays', []);
  let compareSuites = [];
  let currentGalFilter = 'all';
  let audioCtx = null;
  let audioGain = null;
  let isSoundPlaying = false;

  const spaData = [
    { name: 'Balinese Boreh & Warm Stone Massage', desc: '90 mins · Highland clove, ginger wrap & deep restorative pressure', usd: 65, idr: 950000 },
    { name: 'Soraia Floral Bathhouse Ritual', desc: '75 mins · Volcanic stone soaking tub, frangipani petals & herbal steam', usd: 55, idr: 825000 },
    { name: 'Sound Healing & Breathwork', desc: '60 mins · Private Tibetan singing bowls in our open-air jungle pavilion', usd: 48, idr: 720000 },
    { name: 'Botanical Luminance Facial', desc: '60 mins · Organic rice ferment, sandalwood & cooling jade therapy', usd: 58, idr: 870000 }
  ];

  const promoCodes = {
    VELORA10: { rate: 0.10, label: 'Direct Privilege (10%)' },
    SANCTUARY15: { rate: 0.15, label: 'Extended Stay (15%)' }
  };

  /* ------------------------------------------------------------------------
     Data: Locations, Seasonal Offers, Menu, FAQs
     ------------------------------------------------------------------------ */
  const locationData = [
    { cat: 'nature', name: 'Campuhan Ridge Walk', dist: '6 min drive', note: 'Sunrise hillside trail' },
    { cat: 'nature', name: 'Tegallalang Rice Terrace', dist: '22 min drive', note: 'UNESCO heritage subak' },
    { cat: 'nature', name: 'Tegenungan Waterfall', dist: '28 min drive', note: 'Lush jungle cascade' },
    { cat: 'culture', name: 'Blanco Renaissance Museum', dist: '4 min drive', note: 'Historic artist villa' },
    { cat: 'culture', name: 'Ubud Art Market & Palace', dist: '12 min drive', note: 'Handcrafts & royal court' },
    { cat: 'culture', name: 'Penestanan Ceramic Studios', dist: '7 min drive', note: 'Artisan pottery village' },
    { cat: 'arrival', name: 'Sayan Private Helipad', dist: '15 min drive', note: 'Private charter landing' },
    { cat: 'arrival', name: 'Ngurah Rai Intl. Airport', dist: '75 min drive', note: 'Private chauffeur transfer' }
  ];

  const offersData = [
    {
      tag: 'Couples Retreat',
      title: 'Honeymoon Escape',
      desc: 'Three unhurried nights in a Private Plunge Pool Villa crafted for intimacy and quiet celebration.',
      perks: ['Private valley-edge dinner for two', 'Floral bath & couples massage', 'Daily floating or terrace breakfast'],
      code: 'VELORA10',
      roomId: 'pool-villa',
      addon: 'dining'
    },
    {
      tag: 'Restoration',
      title: '3-Night Wellness Reset',
      desc: 'Slow down with restorative Balinese healing rituals, morning sound baths, and nourishing seasonal cuisine.',
      perks: ['Soraia Spa ritual & herbal steam', 'Daily guided sunrise yoga session', '15% extended stay privilege'],
      code: 'SANCTUARY15',
      roomId: 'valley-suite',
      addon: 'spa'
    },
    {
      tag: 'Extended Stay',
      title: 'Work from the Valley',
      desc: 'Inspiring serenity with fiber Wi-Fi, calm stone interiors, and complimentary airport transfers for longer stays.',
      perks: ['Dedicated ergonomic writing table', 'Round-trip private airport transfer', 'Flexible late check-out until 15:00'],
      code: 'SANCTUARY15',
      roomId: 'garden-suite',
      addon: 'transfer'
    }
  ];

  const menuData = {
    breakfast: [
      { name: 'Warm Sourdough & Smoked Trout', desc: 'Avocado crema, pickled shallots, garden dill, soft poached farm egg', usd: 14, idr: 210000 },
      { name: 'Balinese Black Rice Porridge', desc: 'Young coconut milk, caramelized palm sugar, roasted pandan & mango', usd: 10, idr: 150000 },
      { name: 'Kala Harvest Granola Bowl', desc: 'Toasted cashew, Kintamani honey, house-cultured yogurt, passion fruit', usd: 11, idr: 165000 },
      { name: 'Highland Matcha & Ginger Tonic', desc: 'Cold-pressed turmeric, young ginger, lime leaf, raw Ubud honey', usd: 7, idr: 105000 }
    ],
    allday: [
      { name: 'Wood-Fired Heirloom Pumpkin', desc: 'Whipped macadamia ricotta, crispy sage, browned garlic oil', usd: 16, idr: 240000 },
      { name: 'Line-Caught Jimbaran Snapper', desc: 'Roasted over coffee-wood embers, torch ginger sambal, charred lime', usd: 24, idr: 360000 },
      { name: 'Hand-Cut Mushroom Tagliatelle', desc: 'Bedugul forest mushrooms, aged parmesan emulsion, thyme', usd: 19, idr: 285000 },
      { name: 'Artisanal Coconut Sorbet', desc: 'Sea salt crumble, toasted kaffir lime zest, passion fruit coulis', usd: 9, idr: 135000 }
    ],
    tasting: [
      { name: 'I. Amuse-Bouche — Garden Leaf', desc: 'Crispy betel leaf, spiced pomelo, smoked chili oil', usd: 68, idr: 1020000 },
      { name: 'II. First Course — Reef & Root', desc: 'Cured mahi-mahi, pickled jicama, calamansi vinaigrette', usd: 68, idr: 1020000 },
      { name: 'III. Main — Slow-Braised Duck', desc: 'Balinese base genep glaze, heritage red rice, charred bok choy', usd: 68, idr: 1020000 },
      { name: 'IV. Finale — Single-Origin Cacao', desc: 'Tabanan 72% dark chocolate ganache, salted palm caramel, espresso ice', usd: 68, idr: 1020000 }
    ]
  };

  const faqData = [
    { q: 'What are check-in and check-out times?', a: 'Check-in begins at 14:00 WITA and check-out is at 12:00 WITA. Guests who reserve directly enjoy complimentary early check-in or late check-out subject to availability.' },
    { q: 'Can you arrange private airport transfers from Ngurah Rai (DPS)?', a: 'Yes. Our private chauffeur service collects you directly from arrivals in a quiet air-conditioned SUV. Simply add the transfer option during reservation.' },
    { q: 'What is your cancellation and modification policy?', a: 'Reservations may be modified or cancelled free of charge up to 7 days prior to arrival. Within 7 days, one night’s stay applies as a gentle retention fee.' },
    { q: 'Do you accommodate plant-based or dietary requests at Kala Restaurant?', a: 'Absolutely. Our kitchen prepares thoughtful vegan, vegetarian, gluten-free, and allergy-sensitive menus using daily organic harvests from Payangan and Tegallalang.' },
    { q: 'Are private wellness retreats or intimate celebrations available?', a: 'Hôtel Vélora welcomes intimate buyouts, anniversaries, and private wellness retreats for up to 48 guests. Contact our reservations team for a bespoke itinerary.' }
  ];

  /* ------------------------------------------------------------------------
     Data: Rooms & Suites
     ------------------------------------------------------------------------ */
  const roomsData = [
    {
      id: 'garden-suite',
      category: 'suite',
      image: 'assets/images/room-suite.jpg',
      gallery: ['assets/images/room-suite.jpg', 'assets/images/story.jpg', 'assets/images/spa.jpg'],
      size: '58 m²',
      capacity: 2,
      priceUsd: 260,
      priceIdr: 3850000,
      badge: 'Most Popular',
      name: 'Garden Courtyard Suite',
      bed: '1 Linen King Bed',
      view: 'Tropical Garden',
      desc: 'A serene ground-floor suite with a private garden terrace, warm limewash plaster walls, and soft morning light through sheer curtains.',
      amenities: ['Breakfast for 2', 'Private Garden Terrace', 'Stone Soaking Tub', 'High-Speed Wi-Fi', 'Espresso Machine', 'Bose Sound System']
    },
    {
      id: 'valley-suite',
      category: 'suite',
      image: 'assets/images/story.jpg',
      gallery: ['assets/images/story.jpg', 'assets/images/room-suite.jpg', 'assets/images/experience-ubud.jpg'],
      size: '72 m²',
      capacity: 2,
      priceUsd: 310,
      priceIdr: 4650000,
      badge: 'Valley View',
      name: 'Valley Canopy Suite',
      bed: '1 Linen King Bed',
      view: 'Misty Valley',
      desc: 'Elevated on the upper level with travertine stone arches and a quiet balcony opening directly onto Ubud’s emerald forest canopy.',
      amenities: ['Breakfast for 2', 'Panoramic Balcony', 'Outdoor Rain Shower', 'Curated Mini Bar', 'Organic Cotton Robes', 'Flexible Check-out']
    },
    {
      id: 'pool-villa',
      category: 'villa',
      image: 'assets/images/room-villa.jpg',
      gallery: ['assets/images/room-villa.jpg', 'assets/images/spa.jpg', 'assets/images/hero.jpg'],
      size: '118 m²',
      capacity: 2,
      priceUsd: 480,
      priceIdr: 7200000,
      badge: 'Private Pool',
      name: 'Private Plunge Pool Villa',
      bed: '1 Emperor King Bed',
      view: 'Courtyard & Pool',
      desc: 'A glass-walled sanctuary seamlessly opening onto a private limestone plunge pool, spacious lounge, and uninterrupted tropical privacy.',
      amenities: ['Private Plunge Pool', 'In-Villa Breakfast', 'Dedicated Butler', 'Open-Air Soaking Tub', 'Yoga Mats', 'Daily Afternoon Tea']
    },
    {
      id: 'sanctuary-villa',
      category: 'villa',
      image: 'assets/images/spa.jpg',
      gallery: ['assets/images/spa.jpg', 'assets/images/room-villa.jpg', 'assets/images/dining.jpg'],
      size: '145 m²',
      capacity: 4,
      priceUsd: 625,
      priceIdr: 9400000,
      badge: 'Sanctuary',
      name: 'Ubud Sanctuary Villa',
      bed: '2 King Bedrooms',
      view: 'Forest & Pool',
      desc: 'Crafted for families or couples seeking generous space with a carved volcanic soaking tub and private in-villa spa suite.',
      amenities: ['2 Bedrooms', 'Private Infinity Pool', 'In-Villa Spa Room', 'Kitchenette', 'Airport Transfer', 'Breakfast for 4']
    },
    {
      id: 'penthouse',
      category: 'penthouse',
      image: 'assets/images/room-penthouse.jpg',
      gallery: ['assets/images/room-penthouse.jpg', 'assets/images/hero.jpg', 'assets/images/dining.jpg'],
      size: '210 m²',
      capacity: 4,
      priceUsd: 960,
      priceIdr: 14500000,
      badge: 'Signature',
      name: 'The Vélora Penthouse',
      bed: '2 King Bedrooms',
      view: 'Rice Terraces',
      desc: 'The pinnacle of quiet luxury at Hôtel Vélora, featuring double-height timber ceilings, a private dining room, and a sweeping sunset terrace.',
      amenities: ['360° Panoramic Terrace', 'Private Dining Room', '24-Hour Butler', 'Private Yoga Session', 'Private Transfer', 'Spa Ritual Included']
    },
    {
      id: 'atelier-suite',
      category: 'suite',
      image: 'assets/images/hero.jpg',
      gallery: ['assets/images/hero.jpg', 'assets/images/room-suite.jpg', 'assets/images/experience-ubud.jpg'],
      size: '68 m²',
      capacity: 2,
      priceUsd: 340,
      priceIdr: 5100000,
      badge: 'Pool Access',
      name: 'Horizon Pool Suite',
      bed: '1 Linen King Bed',
      view: 'Infinity Pool',
      desc: 'An intimate suite with direct steps to the main infinity pool deck overlooking the misty Ubud valley at sunrise.',
      amenities: ['Infinity Pool Access', 'Breakfast for 2', 'Private Sun Lounger', 'Mini Library', 'High-Speed Wi-Fi', 'Evening Herbal Tea']
    }
  ];

  /* ------------------------------------------------------------------------
     Data: Curated Experiences
     ------------------------------------------------------------------------ */
  const experiencesData = [
    {
      num: '01',
      title: 'Dawn Rice Terrace Walk',
      desc: 'A quiet guided walk through misty terraced rice fields around Sanggingan as morning sunlight spills across the valley.',
      duration: '06:00 AM · 2 Hours',
      addon: null
    },
    {
      num: '02',
      title: 'Architecture & Gallery Tour',
      desc: 'Private visits to artist studios, contemporary ceramic ateliers, and heritage Balinese compounds tucked away in Penestanan.',
      duration: '10:00 AM · 3 Hours',
      addon: null
    },
    {
      num: '03',
      title: 'Private Valley Dining',
      desc: 'A lantern-lit five-course tasting menu crafted from our organic garden harvest overlooking the quiet river ridge.',
      duration: '06:30 PM · Private',
      addon: 'dining'
    },
    {
      num: '04',
      title: 'Sound Healing & Yoga',
      desc: 'Restorative breathwork and Tibetan singing bowl meditation in our open-air pavilion accompanied by the jungle breeze.',
      duration: '04:30 PM · 90 Mins',
      addon: 'spa'
    }
  ];

  /* ------------------------------------------------------------------------
     Data: Gallery — Perfectly Packed 4×3 Bento Grid
     ------------------------------------------------------------------------ */
  const galleryData = [
    { src: 'assets/images/hero.jpg', areaClass: 'area-hero', cat: 'valley', caption: 'Infinity pool overlooking the Ubud valley' },
    { src: 'assets/images/story.jpg', areaClass: 'area-story', cat: 'architecture', caption: 'Travertine colonnade at golden hour' },
    { src: 'assets/images/room-suite.jpg', areaClass: 'area-suite', cat: 'suites', caption: 'Garden Courtyard Suite' },
    { src: 'assets/images/dining.jpg', areaClass: 'area-dining', cat: 'sanctuary', caption: 'Kala Restaurant at dusk' },
    { src: 'assets/images/spa.jpg', areaClass: 'area-spa', cat: 'sanctuary', caption: 'Soraia Spa & Bathhouse' },
    { src: 'assets/images/experience-ubud.jpg', areaClass: 'area-ubud', cat: 'valley', caption: 'Sunrise walk along Ubud rice terraces' },
    { src: 'assets/images/room-villa.jpg', areaClass: 'area-villa', cat: 'suites', caption: 'Private Plunge Pool Villa' },
    { src: 'assets/images/room-penthouse.jpg', areaClass: 'area-penthouse', cat: 'architecture', caption: 'The Vélora Penthouse terrace at sunset' }
  ];

  /* ------------------------------------------------------------------------
     Data: Testimonials
     ------------------------------------------------------------------------ */
  const customReviews = loadJson('velora_reviews', []);
  const testimonialsData = [
    ...customReviews,
    {
      quote: '“Hôtel Vélora is not just a place to stay—it is the quiet pause we didn’t realize we needed. The architecture is deeply calming and every detail feels sincere.”',
      author: 'Claire Laurent',
      origin: 'Paris · Private Plunge Pool Villa'
    },
    {
      quote: '“Breakfast at Kala Restaurant while mist rose gently from the valley was the highlight of our entire year. We are already planning our return to Ubud.”',
      author: 'Nadia & Dimas Pratama',
      origin: 'Jakarta · Valley Canopy Suite'
    },
    {
      quote: '“A rare harmony of minimalist craft and genuine Balinese warmth. It is exceptionally hard to find a boutique sanctuary this serene.”',
      author: 'Kenji Takahashi',
      origin: 'Tokyo · The Vélora Penthouse'
    }
  ];

  /* ------------------------------------------------------------------------
     Data: Journal Articles
     ------------------------------------------------------------------------ */
  const journalData = [
    {
      image: 'assets/images/story.jpg',
      meta: 'Architecture · 5 Min Read',
      title: 'Designing Stillness with Local Balinese Stone',
      excerpt: 'How our architects combined hand-cut travertine, reclaimed teak, and natural daylight.',
      content: [
        'From the very beginning of designing Hôtel Vélora, our guiding question was never how grand the structure could be, but how gracefully it could dissolve into the surrounding Ubud canopy.',
        'Every primary wall was crafted with natural limestone and limewash plaster that breathes with the tropical humidity while keeping interiors naturally cool throughout the afternoon.',
        'Shadows drifting across the colonnade shift subtly every hour—a gentle timepiece for guests ready to set aside their screens and simply inhabit the day.'
      ]
    },
    {
      image: 'assets/images/dining.jpg',
      meta: 'Gastronomy · 4 Min Read',
      title: 'From Morning Harvest to the Table at Kala',
      excerpt: 'Exploring seasonal menus inspired by Balinese highland botanicals and coffee-wood embers.',
      content: [
        'Every morning at five, our kitchen welcomes fresh harvests from partner farms across Payangan and Tegallalang—from young moringa leaves to heirloom squash and torch ginger blossoms.',
        'At Kala Restaurant, we restrain seasoning so the honest character of every ingredient shines through. Aged coffee-wood embers lend a delicate smokiness to local line-caught fish and roasted roots.',
        'Our menus evolve alongside the local harvest every few weeks, ensuring each stay brings a fresh culinary chapter.'
      ]
    },
    {
      image: 'assets/images/experience-ubud.jpg',
      meta: 'Travel · 6 Min Read',
      title: 'A 48-Hour Guide to the Quiet Side of Ubud',
      excerpt: 'Our concierge team’s favorite sunrise walks, hidden tea houses, and ceramic studios.',
      content: [
        'Beyond the lively main avenues, Ubud holds quiet stone pathways lovingly tended by local villages. Begin at 6 AM with a gentle stroll across the rice ridges north of Sanggingan.',
        'By midday, visit a small ceramics studio in Penestanan to witness traditional wheel-throwing alongside a cup of warm herbal infusion.',
        'Return to the infinity pool deck at Hôtel Vélora as late afternoon mist settles quietly across the valley.'
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const formatMoney = (usd, idr) => {
    if (currentCurrency === 'usd') {
      return '$' + Math.round(usd).toLocaleString('en-US');
    }
    return 'Rp ' + Math.round(idr).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const toISODate = (date) => date.toISOString().split('T')[0];

  const setDefaultDates = () => {
    const today = new Date();
    const checkin = new Date(today);
    checkin.setDate(today.getDate() + 3);
    const checkout = new Date(checkin);
    checkout.setDate(checkin.getDate() + 2);

    ['qbCheckin', 'bkCheckin'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.min = toISODate(today);
        el.value = toISODate(checkin);
      }
    });
    ['qbCheckout', 'bkCheckout'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.min = toISODate(checkin);
        el.value = toISODate(checkout);
      }
    });
  };

  /* ------------------------------------------------------------------------
     Render Functions
     ------------------------------------------------------------------------ */
  const showToast = (msg) => {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  const renderRooms = () => {
    const grid = document.getElementById('roomsGrid');
    if (!grid) return;

    const filtered = currentFilter === 'all'
      ? roomsData
      : roomsData.filter(r => r.category === currentFilter);

    grid.innerHTML = filtered.map(room => {
      const isSaved = savedSuites.includes(room.id);
      const isCompared = compareSuites.includes(room.id);
      return `
      <article class="room-card reveal visible">
        <div class="room-card-media" data-room-detail="${room.id}">
          <img src="${room.image}" alt="${room.name}" loading="lazy" />
          <span class="room-badge">${room.badge}</span>
          <div class="room-card-tools">
            <button type="button" class="card-tool-btn ${isSaved ? 'active' : ''}" data-save-room="${room.id}" title="${isSaved ? 'Remove from saved' : 'Save suite'}" aria-label="Save suite">${isSaved ? '♥' : '♡'}</button>
            <button type="button" class="card-tool-btn ${isCompared ? 'active' : ''}" data-compare-room="${room.id}" title="${isCompared ? 'Remove from compare' : 'Compare suite'}" aria-label="Compare suite">⇄</button>
          </div>
        </div>
        <div class="room-card-body">
          <div class="room-meta-row">
            <span>${room.size}</span>
            <span>·</span>
            <span>${room.capacity} Guests</span>
            <span>·</span>
            <span>${room.view}</span>
          </div>
          <h3 class="room-name" data-room-detail="${room.id}">${room.name}</h3>
          <p class="room-desc">${room.desc}</p>
          <div class="room-card-footer">
            <div class="room-price">
              ${formatMoney(room.priceUsd, room.priceIdr)}
              <span>/ night</span>
            </div>
            <div class="room-actions">
              <button class="btn-card-sm btn-card-detail" data-room-detail="${room.id}">Details</button>
              <button class="btn-card-sm btn-card-book" data-book-room="${room.id}">Reserve</button>
            </div>
          </div>
        </div>
      </article>
    `;
    }).join('');

    grid.querySelectorAll('[data-room-detail]').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.room-card-tools')) return;
        openRoomModal(el.dataset.roomDetail);
      });
    });
    grid.querySelectorAll('[data-book-room]').forEach(el => {
      el.addEventListener('click', () => openBookingModal(el.dataset.bookRoom));
    });
    grid.querySelectorAll('[data-save-room]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWishlist(btn.dataset.saveRoom);
      });
    });
    grid.querySelectorAll('[data-compare-room]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCompare(btn.dataset.compareRoom);
      });
    });
  };

  const toggleWishlist = (roomId) => {
    const idx = savedSuites.indexOf(roomId);
    const room = roomsData.find(r => r.id === roomId);
    if (idx > -1) {
      savedSuites.splice(idx, 1);
      showToast(`Removed ${room.name} from saved suites`);
    } else {
      savedSuites.push(roomId);
      showToast(`Saved ${room.name} to your shortlist`);
    }
    try { localStorage.setItem('velora_wishlist', JSON.stringify(savedSuites)); } catch (_) {}
    updateWishlistBadge();
    renderRooms();
    renderWishlistModal();
  };

  const updateWishlistBadge = () => {
    const badge = document.getElementById('wishlistCount');
    if (!badge) return;
    badge.textContent = savedSuites.length;
    badge.style.display = savedSuites.length > 0 ? 'inline-flex' : 'none';
  };

  const renderWishlistModal = () => {
    const wrap = document.getElementById('wishlistItems');
    if (!wrap) return;
    if (savedSuites.length === 0) {
      wrap.innerHTML = `<p class="body-text" style="text-align:center; padding-block:1.5rem;">No suites saved yet. Tap the heart icon on any suite to build your shortlist.</p>`;
      return;
    }
    wrap.innerHTML = savedSuites.map(id => {
      const r = roomsData.find(x => x.id === id);
      if (!r) return '';
      return `
        <div class="wishlist-row">
          <img src="${r.image}" alt="${r.name}" />
          <div>
            <h4>${r.name}</h4>
            <p>${r.size} · ${r.view} · ${formatMoney(r.priceUsd, r.priceIdr)}/night</p>
          </div>
          <div class="room-actions">
            <button class="btn-card-sm btn-card-detail" data-wl-remove="${r.id}">Remove</button>
            <button class="btn-card-sm btn-card-book" data-wl-book="${r.id}">Reserve</button>
          </div>
        </div>
      `;
    }).join('');
    wrap.querySelectorAll('[data-wl-remove]').forEach(btn => {
      btn.addEventListener('click', () => toggleWishlist(btn.dataset.wlRemove));
    });
    wrap.querySelectorAll('[data-wl-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal('wishlistModal');
        openBookingModal(btn.dataset.wlBook);
      });
    });
  };

  const toggleCompare = (roomId) => {
    const idx = compareSuites.indexOf(roomId);
    if (idx > -1) {
      compareSuites.splice(idx, 1);
    } else {
      if (compareSuites.length >= 3) {
        showToast('You can compare up to 3 suites at once');
        return;
      }
      compareSuites.push(roomId);
    }
    renderRooms();
    updateCompareBar();
  };

  const updateCompareBar = () => {
    const bar = document.getElementById('compareBar');
    const txt = document.getElementById('compareBarText');
    if (!bar || !txt) return;
    txt.textContent = `${compareSuites.length} suite${compareSuites.length === 1 ? '' : 's'} selected to compare`;
    bar.classList.toggle('open', compareSuites.length > 0);
    bar.setAttribute('aria-hidden', compareSuites.length > 0 ? 'false' : 'true');
  };

  const renderCompareModal = () => {
    const wrap = document.getElementById('compareTableWrap');
    if (!wrap) return;
    const list = compareSuites.map(id => roomsData.find(r => r.id === id)).filter(Boolean);
    if (!list.length) return;
    wrap.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th></th>
            ${list.map(r => `<th>${r.name}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr><td>Rate</td>${list.map(r => `<td><strong>${formatMoney(r.priceUsd, r.priceIdr)}</strong> / night</td>`).join('')}</tr>
          <tr><td>Size</td>${list.map(r => `<td>${r.size}</td>`).join('')}</tr>
          <tr><td>Capacity</td>${list.map(r => `<td>${r.capacity} Guests</td>`).join('')}</tr>
          <tr><td>Bedding</td>${list.map(r => `<td>${r.bed}</td>`).join('')}</tr>
          <tr><td>View</td>${list.map(r => `<td>${r.view}</td>`).join('')}</tr>
          <tr><td>Highlights</td>${list.map(r => `<td>${r.amenities.slice(0, 4).join(' · ')}</td>`).join('')}</tr>
          <tr><td></td>${list.map(r => `<td><button class="btn-card-sm btn-card-book" data-cmp-book="${r.id}">Reserve</button></td>`).join('')}</tr>
        </tbody>
      </table>
    `;
    wrap.querySelectorAll('[data-cmp-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal('compareModal');
        openBookingModal(btn.dataset.cmpBook);
      });
    });
  };

  const renderLocations = () => {
    const grid = document.getElementById('locationGrid');
    if (!grid) return;
    const list = currentLocFilter === 'all'
      ? locationData
      : locationData.filter(l => l.cat === currentLocFilter);
    grid.innerHTML = list.map(l => `
      <div class="loc-item">
        <span>${l.cat}</span>
        <strong>${l.name}</strong>
        <em>${l.dist} · ${l.note}</em>
      </div>
    `).join('');
  };

  const renderOffers = () => {
    const grid = document.getElementById('offersGrid');
    if (!grid) return;
    grid.innerHTML = offersData.map(o => `
      <article class="offer-card reveal visible">
        <div>
          <span class="offer-tag">${o.tag}</span>
          <h3 class="offer-title">${o.title}</h3>
          <p class="offer-desc">${o.desc}</p>
          <ul class="offer-perks">
            ${o.perks.map(p => `<li>· ${p}</li>`).join('')}
          </ul>
        </div>
        <div class="offer-footer">
          <span class="offer-code">${o.code}</span>
          <button class="btn-card-sm btn-card-book" data-offer-room="${o.roomId}" data-offer-addon="${o.addon}" data-offer-code="${o.code}">Claim Offer</button>
        </div>
      </article>
    `).join('');
    grid.querySelectorAll('[data-offer-room]').forEach(btn => {
      btn.addEventListener('click', () => {
        applyPromoCode(btn.dataset.offerCode, true);
        openBookingModal(btn.dataset.offerRoom, btn.dataset.offerAddon);
      });
    });
  };

  const renderMenuModal = () => {
    const wrap = document.getElementById('menuItemsList');
    if (!wrap) return;
    const dishes = menuData[currentMenuTab] || [];
    wrap.innerHTML = dishes.map(d => `
      <div class="menu-dish">
        <div>
          <strong>${d.name}</strong>
          <p>${d.desc}</p>
        </div>
        <span>${currentMenuTab === 'tasting' ? formatMoney(d.usd, d.idr) + ' / set' : formatMoney(d.usd, d.idr)}</span>
      </div>
    `).join('');
  };

  const renderFaqs = () => {
    const wrap = document.getElementById('faqList');
    if (!wrap) return;
    wrap.innerHTML = faqData.map((f, idx) => `
      <div class="faq-item" data-faq="${idx}">
        <button type="button" class="faq-q">${f.q}<span>+</span></button>
        <div class="faq-a"><p>${f.a}</p></div>
      </div>
    `).join('');
    wrap.querySelectorAll('.faq-item').forEach(item => {
      const btn = item.querySelector('.faq-q');
      const ans = item.querySelector('.faq-a');
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        wrap.querySelectorAll('.faq-item').forEach(i => {
          i.classList.remove('open');
          i.querySelector('.faq-a').style.maxHeight = null;
        });
        if (!isOpen) {
          item.classList.add('open');
          ans.style.maxHeight = ans.scrollHeight + 'px';
        }
      });
    });
  };

  const applyPromoCode = (rawCode, silent = false) => {
    const code = (rawCode || '').trim().toUpperCase();
    const feedback = document.getElementById('promoFeedback');
    const input = document.getElementById('bkPromo');
    if (input) input.value = code;
    if (!code) {
      currentPromo = null;
      if (feedback) feedback.textContent = '';
      updateBookingSummary();
      return;
    }
    if (promoCodes[code]) {
      currentPromo = { code, ...promoCodes[code] };
      if (feedback) {
        feedback.classList.remove('error');
        feedback.textContent = `Applied: ${currentPromo.label}`;
      }
      if (!silent) showToast(`Promo code ${code} applied!`);
    } else {
      currentPromo = null;
      if (feedback) {
        feedback.classList.add('error');
        feedback.textContent = 'Invalid code. Try VELORA10 or SANCTUARY15.';
      }
    }
    updateBookingSummary();
  };

  const renderExperiences = () => {
    const grid = document.getElementById('experiencesGrid');
    if (!grid) return;

    grid.innerHTML = experiencesData.map(exp => `
      <article class="exp-card reveal visible">
        <div>
          <div class="exp-num">${exp.num}</div>
          <h3 class="exp-title">${exp.title}</h3>
          <p class="exp-desc">${exp.desc}</p>
        </div>
        <div class="exp-footer">
          <span class="exp-duration">${exp.duration}</span>
          <button class="exp-link" data-open-exp="${exp.addon || ''}">Inquire →</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-open-exp]').forEach(btn => {
      btn.addEventListener('click', () => openBookingModal(null, btn.dataset.openExp || null));
    });
  };

  const renderGallery = () => {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    const list = currentGalFilter === 'all'
      ? galleryData.map((item, idx) => ({ item, idx }))
      : galleryData.map((item, idx) => ({ item, idx })).filter(({ item }) => item.cat === currentGalFilter);

    grid.classList.toggle('filtered', currentGalFilter !== 'all');
    grid.innerHTML = list.map(({ item, idx }) => `
      <div class="gallery-item ${currentGalFilter === 'all' ? item.areaClass : ''}" data-gallery-idx="${idx}">
        <img src="${item.src}" alt="${item.caption}" loading="lazy" />
        <div class="gallery-caption-hover">${item.caption}</div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-gallery-idx]').forEach(el => {
      el.addEventListener('click', () => openLightbox(Number(el.dataset.galleryIdx)));
    });
  };

  const renderSpaModal = () => {
    const wrap = document.getElementById('spaItemsList');
    if (!wrap) return;
    wrap.innerHTML = spaData.map(s => `
      <div class="menu-dish">
        <div>
          <strong>${s.name}</strong>
          <p>${s.desc}</p>
        </div>
        <span>${formatMoney(s.usd, s.idr)}</span>
      </div>
    `).join('');
  };

  const renderAvailCalendar = () => {
    const wrap = document.getElementById('availCalendar');
    if (!wrap) return;
    const base = new Date();
    const cells = [];
    for (let i = 1; i <= 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dayNum = d.getDate();
      const cls = (dayNum % 6 === 0) ? 'peak' : (dayNum % 4 === 0) ? 'limited' : '';
      cells.push(`<button type="button" class="avail-day ${cls}" data-pick-date="${toISODate(d)}" title="Select ${toISODate(d)}">${dayNum}</button>`);
    }
    wrap.innerHTML = cells.join('');
    wrap.querySelectorAll('[data-pick-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        const start = new Date(btn.dataset.pickDate);
        const end = new Date(start);
        end.setDate(start.getDate() + 2);
        document.getElementById('bkCheckin').value = toISODate(start);
        document.getElementById('bkCheckout').value = toISODate(end);
        updateBookingSummary();
        showToast(`Check-in set to ${btn.dataset.pickDate}`);
      });
    });
  };

  const updateStaysBadge = () => {
    const badge = document.getElementById('staysCount');
    if (!badge) return;
    badge.textContent = savedStays.length;
    badge.style.display = savedStays.length > 0 ? 'inline-flex' : 'none';
  };

  const renderStaysModal = () => {
    const wrap = document.getElementById('staysItems');
    if (!wrap) return;
    if (!savedStays.length) {
      wrap.innerHTML = `<p class="body-text" style="text-align:center; padding-block:1.5rem;">No reservations saved yet. Complete a stay request to keep your itinerary here.</p>`;
      return;
    }
    wrap.innerHTML = savedStays.map(s => `
      <div class="stay-card">
        <div>
          <strong>${s.room}</strong>
          <p>${s.dates} · ${s.guests} guests · ${s.total}</p>
        </div>
        <span class="stay-ref">${s.ref}</span>
      </div>
    `).join('');
  };

  const renderSearchResults = (query = '') => {
    const wrap = document.getElementById('searchResults');
    if (!wrap) return;
    const q = query.trim().toLowerCase();
    const index = [
      ...roomsData.map(r => ({ type: 'Suite', title: r.name, target: () => openRoomModal(r.id) })),
      ...experiencesData.map(e => ({ type: 'Experience', title: e.title, target: () => { document.getElementById('experiences').scrollIntoView({ behavior: 'smooth' }); } })),
      ...spaData.map(s => ({ type: 'Spa', title: s.name, target: () => { renderSpaModal(); openModal('spaModal'); } })),
      ...Object.values(menuData).flat().map(m => ({ type: 'Dining', title: m.name, target: () => { renderMenuModal(); openModal('menuModal'); } })),
      ...faqData.map(f => ({ type: 'FAQ', title: f.q, target: () => { document.getElementById('faq').scrollIntoView({ behavior: 'smooth' }); } }))
    ];
    const matches = q ? index.filter(i => i.title.toLowerCase().includes(q) || i.type.toLowerCase().includes(q)) : index.slice(0, 6);
    if (!matches.length) {
      wrap.innerHTML = `<p class="body-text" style="text-align:center; padding-block:1rem;">No matches for “${query}”.</p>`;
      return;
    }
    wrap.innerHTML = matches.slice(0, 8).map((m, idx) => `
      <button type="button" class="search-result-item" data-sr-idx="${idx}">
        <strong>${m.title}</strong>
        <span>${m.type}</span>
      </button>
    `).join('');
    wrap.querySelectorAll('[data-sr-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal('searchModal');
        matches[Number(btn.dataset.srIdx)].target();
      });
    });
  };

  const toggleAmbientSound = () => {
    const btn = document.getElementById('soundToggle');
    if (!btn) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        const bufferSize = 2 * audioCtx.sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          output[i] = (b0 + b1 + b2 + white * 0.008) * 0.35;
        }
        const source = audioCtx.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 650;
        audioGain = audioCtx.createGain();
        audioGain.gain.value = 0.0;
        source.connect(filter);
        filter.connect(audioGain);
        audioGain.connect(audioCtx.destination);
        source.start();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      isSoundPlaying = !isSoundPlaying;
      audioGain.gain.setTargetAtTime(isSoundPlaying ? 0.14 : 0.0, audioCtx.currentTime, 0.35);
      btn.classList.toggle('playing', isSoundPlaying);
      btn.querySelector('.sound-label').textContent = isSoundPlaying ? 'Playing' : 'Ambience';
      showToast(isSoundPlaying ? 'Valley breeze ambience on' : 'Ambience paused');
    } catch (_) {
      showToast('Ambient audio unavailable in this browser');
    }
  };

  const renderJournal = () => {
    const grid = document.getElementById('journalGrid');
    if (!grid) return;

    grid.innerHTML = journalData.map((post, idx) => `
      <article class="journal-card reveal visible" data-journal-idx="${idx}">
        <div class="journal-media">
          <img src="${post.image}" alt="${post.title}" loading="lazy" />
        </div>
        <p class="journal-meta">${post.meta}</p>
        <h3 class="journal-title">${post.title}</h3>
        <p class="journal-excerpt">${post.excerpt}</p>
        <span class="journal-read-more">Read Story →</span>
      </article>
    `).join('');

    grid.querySelectorAll('[data-journal-idx]').forEach(el => {
      el.addEventListener('click', () => openJournalModal(Number(el.dataset.journalIdx)));
    });
  };

  const renderTestimonials = () => {
    const quoteEl = document.getElementById('testimonialQuote');
    const authorEl = document.getElementById('testimonialAuthor');
    const originEl = document.getElementById('testimonialOrigin');
    const dotsEl = document.getElementById('testimonialDots');
    if (!quoteEl) return;

    const item = testimonialsData[currentTestimonial];
    quoteEl.style.opacity = '0';
    setTimeout(() => {
      quoteEl.textContent = item.quote;
      authorEl.textContent = item.author;
      originEl.textContent = item.origin;
      quoteEl.style.opacity = '1';
    }, 180);

    dotsEl.innerHTML = testimonialsData.map((_, idx) => `
      <button class="testimonial-dot ${idx === currentTestimonial ? 'active' : ''}" aria-label="Testimonial ${idx + 1}" data-dot="${idx}"></button>
    `).join('');

    dotsEl.querySelectorAll('[data-dot]').forEach(dot => {
      dot.addEventListener('click', () => {
        currentTestimonial = Number(dot.dataset.dot);
        renderTestimonials();
      });
    });
  };

  const populateBookingSelect = () => {
    const bkRoom = document.getElementById('bkRoom');
    if (!bkRoom) return;
    const prev = bkRoom.value;
    bkRoom.innerHTML = roomsData.map(r => `
      <option value="${r.id}">${r.name} — ${formatMoney(r.priceUsd, r.priceIdr)}/night</option>
    `).join('');
    if (prev) bkRoom.value = prev;
  };

  const updateAddonLabels = () => {
    document.querySelectorAll('#bookingForm .addons-list input').forEach(cb => {
      const label = cb.closest('.addon-item').querySelector('.addon-price-label');
      if (label) {
        label.textContent = '+ ' + formatMoney(Number(cb.dataset.usd), Number(cb.dataset.idr));
      }
    });
  };

  /* ------------------------------------------------------------------------
     Currency Toggle
     ------------------------------------------------------------------------ */
  const toggleCurrency = () => {
    currentCurrency = currentCurrency === 'usd' ? 'idr' : 'usd';
    document.getElementById('currPrimary').textContent = currentCurrency === 'usd' ? 'USD' : 'IDR';
    document.getElementById('currSecondary').textContent = currentCurrency === 'usd' ? 'IDR' : 'USD';
    renderRooms();
    populateBookingSelect();
    updateAddonLabels();
    updateBookingSummary();
    renderMenuModal();
    renderSpaModal();
    renderWishlistModal();
    renderCompareModal();
  };

  /* ------------------------------------------------------------------------
     Modals Logic
     ------------------------------------------------------------------------ */
  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };

  const openRoomModal = (roomId) => {
    const room = roomsData.find(r => r.id === roomId);
    if (!room) return;

    const mainImg = document.getElementById('roomModalImg');
    mainImg.src = room.image;
    mainImg.alt = room.name;

    const thumbsWrap = document.getElementById('roomModalThumbs');
    const galleryImgs = room.gallery && room.gallery.length ? room.gallery : [room.image];
    thumbsWrap.innerHTML = galleryImgs.map((src, idx) => `
      <button type="button" class="room-modal-thumb ${idx === 0 ? 'active' : ''}" data-thumb-src="${src}" aria-label="View room photo ${idx + 1}">
        <img src="${src}" alt="${room.name} view ${idx + 1}" />
      </button>
    `).join('');

    thumbsWrap.querySelectorAll('.room-modal-thumb').forEach(btn => {
      btn.addEventListener('click', () => {
        mainImg.src = btn.dataset.thumbSrc;
        thumbsWrap.querySelectorAll('.room-modal-thumb').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.getElementById('roomModalCategory').textContent = room.badge;
    document.getElementById('roomModalTitle').textContent = room.name;
    document.getElementById('roomModalPrice').innerHTML = `${formatMoney(room.priceUsd, room.priceIdr)} <span>/ night</span>`;
    document.getElementById('roomModalDesc').textContent = room.desc;

    document.getElementById('roomModalSpecs').innerHTML = `
      <div class="spec-box"><span>Room Size</span>${room.size}</div>
      <div class="spec-box"><span>Capacity</span>${room.capacity} Guests</div>
      <div class="spec-box"><span>Bedding</span>${room.bed}</div>
      <div class="spec-box"><span>View</span>${room.view}</div>
    `;

    document.getElementById('roomModalAmenities').innerHTML = room.amenities
      .map(a => `<li>${a}</li>`).join('');

    document.getElementById('roomModalBookBtn').onclick = () => {
      closeModal('roomModal');
      openBookingModal(room.id);
    };

    const shareBtn = document.getElementById('roomShareBtn');
    if (shareBtn) {
      shareBtn.onclick = () => {
        const url = `${window.location.origin}${window.location.pathname}#rooms?suite=${room.id}`;
        if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
        showToast(`Link for ${room.name} copied`);
      };
    }

    openModal('roomModal');
  };

  const openBookingModal = (roomId = null, precheckAddon = null) => {
    document.getElementById('bookingFormContainer').style.display = 'block';
    document.getElementById('bookingSuccess').style.display = 'none';

    const bkRoom = document.getElementById('bkRoom');
    if (roomId && roomId !== 'all') {
      bkRoom.value = roomId;
    }

    document.querySelectorAll('#bookingForm .addons-list input[type="checkbox"]').forEach(cb => {
      cb.checked = precheckAddon ? cb.value === precheckAddon : false;
    });

    updateAddonLabels();
    updateBookingSummary();
    openModal('bookingModal');
  };

  const updateBookingSummary = () => {
    const bkRoom = document.getElementById('bkRoom');
    const bkIn = document.getElementById('bkCheckin');
    const bkOut = document.getElementById('bkCheckout');
    if (!bkRoom || !bkIn || !bkOut) return;

    const room = roomsData.find(r => r.id === bkRoom.value) || roomsData[0];
    const start = new Date(bkIn.value);
    const end = new Date(bkOut.value);
    let nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
    if (!Number.isFinite(nights) || nights < 1) nights = 1;

    const roomSubUsd = room.priceUsd * nights;
    const roomSubIdr = room.priceIdr * nights;

    let addUsd = 0;
    let addIdr = 0;
    document.querySelectorAll('#bookingForm .addons-list input:checked').forEach(cb => {
      addUsd += Number(cb.dataset.usd || 0);
      addIdr += Number(cb.dataset.idr || 0);
    });

    const taxUsd = (roomSubUsd + addUsd) * 0.1;
    const taxIdr = (roomSubIdr + addIdr) * 0.1;

    const subUsd = roomSubUsd + addUsd;
    const subIdr = roomSubIdr + addIdr;
    const discUsd = currentPromo ? subUsd * currentPromo.rate : 0;
    const discIdr = currentPromo ? subIdr * currentPromo.rate : 0;

    const totalUsd = subUsd - discUsd + (subUsd - discUsd) * 0.1;
    const totalIdr = subIdr - discIdr + (subIdr - discIdr) * 0.1;

    document.getElementById('sumRoomLabel').textContent = `${room.name} × ${nights} ${nights === 1 ? 'night' : 'nights'}`;
    document.getElementById('sumRoomPrice').textContent = formatMoney(roomSubUsd, roomSubIdr);

    const addonsRow = document.getElementById('sumAddonsRow');
    if (addUsd > 0) {
      addonsRow.style.display = 'flex';
      document.getElementById('sumAddonsPrice').textContent = formatMoney(addUsd, addIdr);
    } else {
      addonsRow.style.display = 'none';
    }

    const discRow = document.getElementById('sumDiscountRow');
    if (discRow) {
      if (currentPromo) {
        discRow.style.display = 'flex';
        document.getElementById('sumDiscountLabel').textContent = currentPromo.label;
        document.getElementById('sumDiscountPrice').textContent = '-' + formatMoney(discUsd, discIdr);
      } else {
        discRow.style.display = 'none';
      }
    }

    document.getElementById('sumTaxPrice').textContent = formatMoney((subUsd - discUsd) * 0.1, (subIdr - discIdr) * 0.1);
    document.getElementById('sumTotalPrice').textContent = formatMoney(totalUsd, totalIdr);
  };

  const openJournalModal = (idx) => {
    const post = journalData[idx];
    if (!post) return;
    document.getElementById('journalModalImg').src = post.image;
    document.getElementById('journalModalImg').alt = post.title;
    document.getElementById('journalModalMeta').textContent = post.meta;
    document.getElementById('journalModalTitle').textContent = post.title;
    document.getElementById('journalModalContent').innerHTML = post.content.map(p => `<p>${p}</p>`).join('');
    openModal('journalModal');
  };

  /* ------------------------------------------------------------------------
     Lightbox Logic
     ------------------------------------------------------------------------ */
  const openLightbox = (idx) => {
    currentLightboxIndex = idx;
    updateLightbox();
    document.getElementById('lightbox').classList.add('open');
    document.getElementById('lightbox').setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeLightbox = () => {
    document.getElementById('lightbox').classList.remove('open');
    document.getElementById('lightbox').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  };

  const updateLightbox = () => {
    const item = galleryData[currentLightboxIndex];
    document.getElementById('lightboxImg').src = item.src;
    document.getElementById('lightboxCaption').textContent = item.caption;
  };

  const stepLightbox = (dir) => {
    currentLightboxIndex = (currentLightboxIndex + dir + galleryData.length) % galleryData.length;
    updateLightbox();
  };

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    setDefaultDates();
    populateBookingSelect();
    updateAddonLabels();
    renderRooms();
    renderExperiences();
    renderLocations();
    renderOffers();
    renderGallery();
    renderJournal();
    renderFaqs();
    renderTestimonials();
    renderMenuModal();
    renderSpaModal();
    renderAvailCalendar();
    updateWishlistBadge();
    updateStaysBadge();
    updateBookingSummary();

    // Live Ubud, Bali Time (WITA / UTC+8)
    const updateBaliTime = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Makassar',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date()) + ' WITA';
        const heroClock = document.getElementById('heroBaliTime');
        const footerClock = document.getElementById('footerBaliTime');
        if (heroClock) heroClock.textContent = formatted;
        if (footerClock) footerClock.textContent = formatted;
      } catch (_) {}
    };
    updateBaliTime();
    setInterval(updateBaliTime, 30000);

    // Unified rAF-throttled scroll handler (header, progress, parallax, back-to-top, scrollspy)
    const header = document.getElementById('siteHeader');
    const heroImg = document.getElementById('heroImg');
    const progressEl = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
    const spyItems = Array.from(navAnchors)
      .map(a => ({ a, el: document.querySelector(a.getAttribute('href')), top: 0 }))
      .filter(i => i.el);

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let docScrollable = 1;
    let isDesktop = window.innerWidth > 900;

    const recalcScrollMetrics = () => {
      isDesktop = window.innerWidth > 900;
      docScrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      spyItems.forEach(item => { item.top = item.el.offsetTop; });
    };
    recalcScrollMetrics();
    window.addEventListener('resize', recalcScrollMetrics, { passive: true });
    window.addEventListener('load', recalcScrollMetrics, { passive: true });

    let ticking = false;
    const onScrollFrame = () => {
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 60);

      if (heroImg && isDesktop && !prefersReducedMotion && y < window.innerHeight * 1.1) {
        heroImg.style.transform = `translate3d(0, ${y * 0.12}px, 0) scale(1.03)`;
      }

      if (progressEl) {
        const ratio = Math.min(1, Math.max(0, y / docScrollable));
        progressEl.style.transform = `scaleX(${ratio})`;
      }

      if (backToTop) {
        backToTop.classList.toggle('visible', y > 500);
      }

      const pos = y + 180;
      let activeHref = '';
      for (let i = 0; i < spyItems.length; i++) {
        if (pos >= spyItems[i].top) activeHref = `#${spyItems[i].el.id}`;
      }
      spyItems.forEach(item => {
        item.a.classList.toggle('active', item.a.getAttribute('href') === activeHref);
      });

      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(onScrollFrame);
        ticking = true;
      }
    }, { passive: true });
    onScrollFrame();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Animated counter stats on reveal
    const statsWrap = document.getElementById('storyStats');
    if (statsWrap) {
      const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          statsWrap.querySelectorAll('[data-count]').forEach(el => {
            const target = parseFloat(el.dataset.count);
            const decimals = Number(el.dataset.decimals || 0);
            const suffix = el.dataset.suffix || '';
            const duration = 1100;
            const startTime = performance.now();
            const tick = (now) => {
              const p = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - p, 3);
              const val = (target * eased).toFixed(decimals);
              el.textContent = `${val}${suffix}`;
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
          statsObserver.unobserve(statsWrap);
        });
      }, { threshold: 0.4 });
      statsObserver.observe(statsWrap);
    }

    // Gentle auto-play for testimonials (pauses on hover)
    const testSlider = document.getElementById('testimonialSlider');
    let testTimer = setInterval(() => {
      currentTestimonial = (currentTestimonial + 1) % testimonialsData.length;
      renderTestimonials();
    }, 6500);
    if (testSlider) {
      testSlider.addEventListener('mouseenter', () => clearInterval(testTimer));
      testSlider.addEventListener('mouseleave', () => {
        testTimer = setInterval(() => {
          currentTestimonial = (currentTestimonial + 1) % testimonialsData.length;
          renderTestimonials();
        }, 6500);
      });
    }

    // Scroll reveal observer
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // Mobile drawer
    const mobileNav = document.getElementById('mobileNav');
    document.getElementById('menuToggle').addEventListener('click', () => {
      mobileNav.classList.add('open');
      mobileNav.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
    });
    const closeMobile = () => {
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    };
    document.getElementById('mobileClose').addEventListener('click', closeMobile);
    mobileNav.addEventListener('click', (e) => {
      if (e.target === mobileNav) closeMobile();
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobile));

    // Mobile drawer quick tools
    const bindMobileTool = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => { closeMobile(); fn(); });
    };
    bindMobileTool('mobileWishlistBtn', () => { renderWishlistModal(); openModal('wishlistModal'); });
    bindMobileTool('mobileStaysBtn', () => { renderStaysModal(); openModal('staysModal'); });
    bindMobileTool('mobileThemeBtn', () => {
      const isDusk = document.body.classList.toggle('theme-dusk');
      showToast(isDusk ? 'Switched to Dusk Sanctuary ambience' : 'Switched to Daylight ambience');
    });
    bindMobileTool('mobileCurrencyBtn', () => {
      toggleCurrency();
      showToast(`Prices updated to ${currentCurrency.toUpperCase()}`);
    });

    // Quick Search modal & Ctrl+K shortcut
    document.getElementById('searchOpenBtn').addEventListener('click', () => {
      renderSearchResults('');
      openModal('searchModal');
      setTimeout(() => document.getElementById('searchInput').focus(), 100);
    });
    document.getElementById('searchInput').addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    // Spa Rituals modal
    document.getElementById('openSpaModalBtn').addEventListener('click', () => {
      renderSpaModal();
      openModal('spaModal');
    });
    document.getElementById('spaBookNowBtn').addEventListener('click', () => {
      closeModal('spaModal');
      openBookingModal(null, 'spa');
    });

    // My Stays history modal
    document.getElementById('staysOpenBtn').addEventListener('click', () => {
      renderStaysModal();
      openModal('staysModal');
    });

    // Gallery category filters
    document.querySelectorAll('#galleryFilters .filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#galleryFilters .filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentGalFilter = tab.dataset.galCat;
        renderGallery();
      });
    });

    // Ambient soundscape toggle
    document.getElementById('soundToggle').addEventListener('click', toggleAmbientSound);

    // Show/hide Flight Info when Airport Transfer is checked
    const toggleFlightField = () => {
      const transferCb = document.querySelector('#bookingForm .addons-list input[value="transfer"]');
      const flightGrp = document.getElementById('flightInfoGroup');
      if (transferCb && flightGrp) flightGrp.style.display = transferCb.checked ? 'flex' : 'none';
    };
    document.querySelectorAll('#bookingForm .addons-list input').forEach(cb => {
      cb.addEventListener('change', toggleFlightField);
    });

    // Scrollspy handled by unified rAF scroll loop above

    // Currency toggle
    document.getElementById('currencyToggle').addEventListener('click', toggleCurrency);

    // Dusk / Day Theme toggle
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isDusk = document.body.classList.toggle('theme-dusk');
        showToast(isDusk ? 'Switched to Dusk Sanctuary ambience' : 'Switched to Daylight ambience');
      });
    }

    // Wishlist modal
    document.getElementById('wishlistOpenBtn').addEventListener('click', () => {
      renderWishlistModal();
      openModal('wishlistModal');
    });

    // Compare bar & modal
    document.getElementById('clearCompareBtn').addEventListener('click', () => {
      compareSuites = [];
      renderRooms();
      updateCompareBar();
    });
    document.getElementById('openCompareBtn').addEventListener('click', () => {
      renderCompareModal();
      openModal('compareModal');
    });

    // Location filters
    document.querySelectorAll('#locFilters .loc-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#locFilters .loc-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentLocFilter = chip.dataset.loc;
        renderLocations();
      });
    });

    // Seasonal Dining Menu modal
    document.getElementById('openMenuModalBtn').addEventListener('click', () => {
      renderMenuModal();
      openModal('menuModal');
    });
    document.querySelectorAll('#menuTabs .menu-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#menuTabs .menu-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentMenuTab = tab.dataset.menu;
        renderMenuModal();
      });
    });

    // Leave a Review modal
    document.getElementById('openReviewModalBtn').addEventListener('click', () => openModal('reviewModal'));
    document.getElementById('reviewForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('revName').value.trim();
      const origin = document.getElementById('revOrigin').value.trim();
      const quoteText = document.getElementById('revQuote').value.trim();
      const entry = { quote: `“${quoteText}”`, author: name, origin };
      testimonialsData.unshift(entry);
      customReviews.unshift(entry);
      try { localStorage.setItem('velora_reviews', JSON.stringify(customReviews)); } catch (_) {}
      currentTestimonial = 0;
      renderTestimonials();
      e.target.reset();
      closeModal('reviewModal');
      showToast('Thank you for sharing your reflection!');
    });

    // Promo code button
    document.getElementById('applyPromoBtn').addEventListener('click', () => {
      applyPromoCode(document.getElementById('bkPromo').value);
    });

    // Copy ref code & Print summary
    document.getElementById('copyRefBtn').addEventListener('click', () => {
      const code = document.getElementById('confRefCode').textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
      showToast(`Reference ${code} copied to clipboard`);
    });
    document.getElementById('printConfBtn').addEventListener('click', () => window.print());

    // Room filter tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.filter-tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        currentFilter = tab.dataset.filter;
        renderRooms();
      });
    });

    // Global booking modal triggers
    document.querySelectorAll('[data-open-booking]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        closeMobile();
        openBookingModal(null, btn.dataset.addon || null);
      });
    });

    // Quick booking bar submit
    document.getElementById('quickBookForm').addEventListener('submit', (e) => {
      e.preventDefault();
      document.getElementById('bkCheckin').value = document.getElementById('qbCheckin').value;
      document.getElementById('bkCheckout').value = document.getElementById('qbCheckout').value;
      document.getElementById('bkGuests').value = document.getElementById('qbGuests').value;
      openBookingModal(document.getElementById('qbRoom').value);
    });

    // Live booking summary updates
    ['bkRoom', 'bkCheckin', 'bkCheckout'].forEach(id => {
      document.getElementById(id).addEventListener('change', updateBookingSummary);
    });
    document.querySelectorAll('#bookingForm .addons-list input').forEach(cb => {
      cb.addEventListener('change', updateBookingSummary);
    });

    // Booking form submission
    document.getElementById('bookingForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('bkName').value.trim();
      const email = document.getElementById('bkEmail').value.trim();
      const room = roomsData.find(r => r.id === document.getElementById('bkRoom').value);
      const checkin = document.getElementById('bkCheckin').value;
      const checkout = document.getElementById('bkCheckout').value;
      const guests = document.getElementById('bkGuests').value;
      const total = document.getElementById('sumTotalPrice').textContent;
      const refCode = `VLR-2027-${Math.floor(1000 + Math.random() * 9000)}`;

      document.getElementById('confGuestName').textContent = name;
      document.getElementById('confRefCode').textContent = refCode;
      const flightNote = document.getElementById('bkFlight').value.trim();
      document.getElementById('confDetails').innerHTML = `
        <div><strong>Suite:</strong> ${room.name}</div>
        <div><strong>Dates:</strong> ${checkin} → ${checkout}</div>
        <div><strong>Guests:</strong> ${guests}</div>
        <div><strong>Email:</strong> ${email}</div>
        ${flightNote ? `<div><strong>Flight:</strong> ${flightNote}</div>` : ''}
        <div><strong>Estimated Total:</strong> ${total}</div>
      `;

      savedStays.unshift({ ref: refCode, room: room.name, dates: `${checkin} → ${checkout}`, guests, total });
      try { localStorage.setItem('velora_stays', JSON.stringify(savedStays)); } catch (_) {}
      updateStaysBadge();

      document.getElementById('bookingFormContainer').style.display = 'none';
      document.getElementById('bookingSuccess').style.display = 'block';
    });

    document.getElementById('bookingDoneBtn').addEventListener('click', () => {
      closeModal('bookingModal');
    });

    // Close modals
    [
      ['roomModal', 'roomModalClose'],
      ['bookingModal', 'bookingModalClose'],
      ['journalModal', 'journalModalClose'],
      ['compareModal', 'compareModalClose'],
      ['wishlistModal', 'wishlistModalClose'],
      ['menuModal', 'menuModalClose'],
      ['reviewModal', 'reviewModalClose'],
      ['searchModal', 'searchModalClose'],
      ['spaModal', 'spaModalClose'],
      ['staysModal', 'staysModalClose']
    ].forEach(([modalId, closeId]) => {
      const closeBtn = document.getElementById(closeId);
      const modalEl = document.getElementById(modalId);
      if (closeBtn) closeBtn.addEventListener('click', () => closeModal(modalId));
      if (modalEl) {
        modalEl.addEventListener('click', (e) => {
          if (e.target.id === modalId) closeModal(modalId);
        });
      }
    });

    // Testimonial controls
    document.getElementById('prevTestimonial').addEventListener('click', () => {
      currentTestimonial = (currentTestimonial - 1 + testimonialsData.length) % testimonialsData.length;
      renderTestimonials();
    });
    document.getElementById('nextTestimonial').addEventListener('click', () => {
      currentTestimonial = (currentTestimonial + 1) % testimonialsData.length;
      renderTestimonials();
    });

    // Lightbox controls
    document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
    document.getElementById('lightboxPrev').addEventListener('click', () => stepLightbox(-1));
    document.getElementById('lightboxNext').addEventListener('click', () => stepLightbox(1));
    document.getElementById('lightbox').addEventListener('click', (e) => {
      if (e.target.id === 'lightbox') closeLightbox();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        renderSearchResults('');
        openModal('searchModal');
        setTimeout(() => document.getElementById('searchInput').focus(), 100);
      }
      if (e.key === 'Escape') {
        ['roomModal', 'bookingModal', 'journalModal', 'compareModal', 'wishlistModal', 'menuModal', 'reviewModal', 'searchModal', 'spaModal', 'staysModal'].forEach(closeModal);
        closeLightbox();
      }
      if (document.getElementById('lightbox').classList.contains('open')) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
      }
    });

    // Newsletter form
    document.getElementById('newsletterForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletterEmail');
      document.getElementById('newsletterMsg').textContent =
        `Thank you — seasonal notes from Ubud will be sent to ${input.value}.`;
      input.value = '';
    });
  });
})();
