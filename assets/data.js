/* ==========================================================================
   EliteHooper — Data Layer
   --------------------------------------------------------------------------
   A zero-backend content store. Works from file:// or any static host.
   • Default content lives in DEFAULT_STORE below.
   • The admin panel writes changes to localStorage (key: STORAGE_KEY).
   • The storefront reads the merged data (localStorage over defaults).
   • Admin can Export a store.json to commit permanent defaults.
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'elitehooper_store_v1';
  var SCHEMA_VERSION = 1;

  /* ---- Default seed content (Hebrew, RTL, premium basketball brand) ---- */
  var DEFAULT_STORE = {
    schemaVersion: SCHEMA_VERSION,

    settings: {
      brandFirst: 'ELITE',
      brandSecond: 'HOOPER',
      brandTm: '™',
      currency: '₪',
      accent: '#E8332A',
      accentDark: '#c82119',
      ink: '#0A0A0A',
      paper: '#F5F5F0',
      whatsapp: '', // e.g. 972501234567 — enables WhatsApp checkout when set
      freeShipThreshold: 200,
      returnsDays: 30,
      athletesCount: '+30,000',
      metaTitle: 'EliteHooper™ — ציוד כדורסל פרימיום',
      metaDescription: 'ציוד כדורסל פרימיום. קומפרשן, נעליים, תיקים וגרביים.'
    },

    announcements: [
      'משלוח חינם בהזמנה מעל ₪200',
      'קנה 3 פריטים וקבל גרביים אלית מתנה',
      'מבצע קיץ 2026 — מהיר, חכם, אלית'
    ],

    urgency: {
      enabled: true,
      label: 'המבצע מסתיים בעוד:',
      endDate: '' // ISO date; empty => rolling 3-day timer
    },

    trustBar: [
      { icon: 'users', text: '<b>+30,000</b> ספורטאים בוחרים ב-EliteHooper' },
      { icon: 'truck', text: 'משלוח חינם לכל העולם' },
      { icon: 'refresh', text: '30 יום להחזרה ללא שאלות' },
      { icon: 'lock', text: 'תשלום מאובטח ב-SSL' }
    ],

    hero: {
      eyebrow: 'קולקציית קיץ 2026',
      titleLine1: 'השדרוג הבא',
      titleLine2: 'של המשחק <em>שלך</em>',
      subtitle: 'ציוד קומפרשן ונעליים שנבחרו על ידי ספורטאים ברמה עולמית. מהרחוב ועד האולם.',
      image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1800&q=85&auto=format&fit=crop&crop=center',
      ctaPrimaryText: 'לרכישה',
      ctaPrimaryUrl: 'shop.html',
      ctaSecondaryText: 'גלה את הקולקציה',
      ctaSecondaryUrl: 'shop.html',
      stats: [
        { num: '+30K', label: 'ספורטאים' },
        { num: '4.9★', label: 'דירוג ממוצע' },
        { num: '72h', label: 'משלוח מהיר' }
      ]
    },

    categories: [
      { id: 'compression-top', name: 'קומפרשן עליון', handle: 'compression-top',
        image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80&auto=format&fit=crop' },
      { id: 'shoes', name: 'הנעלה מקצועית', handle: 'shoes',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80&auto=format&fit=crop' },
      { id: 'compression-bottom', name: 'קומפרשן תחתון', handle: 'compression-bottom',
        image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80&auto=format&fit=crop' },
      { id: 'accessories', name: 'תיקים ואביזרים', handle: 'accessories',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop' }
    ],

    products: [
      {
        id: 'procompression-x1', name: 'ProCompression X1 — חולצת ביצועים',
        category: 'compression-top', price: 289, compareAt: 349, badge: 'new',
        images: [
          'https://images.unsplash.com/photo-1574623452334-1e0ac2b3ccb4?w=700&q=80&auto=format&fit=crop&crop=top',
          'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
        colors: [ { name: 'שחור', hex: '#0A0A0A' }, { name: 'אדום', hex: '#E8332A' }, { name: 'נייבי', hex: '#1E3A5F' } ],
        rating: 4.9, reviews: 214, stock: 8, featured: true,
        description: 'חולצת קומפרשן מקצועית עם בד נושם שמנקז זיעה ותומך בשריר לאורך כל המשחק. תפרים שטוחים למניעת שפשופים.'
      },
      {
        id: 'eliteshirt-pro', name: 'EliteShirt Pro — חולצת כדורסל מקצועית',
        category: 'compression-top', price: 249, compareAt: null, badge: '',
        images: [
          'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: [ { name: 'אדום', hex: '#E8332A' }, { name: 'שחור', hex: '#0A0A0A' }, { name: 'לבן', hex: '#FFFFFF' } ],
        rating: 4.8, reviews: 156, stock: 23, featured: true,
        description: 'חולצת אימון קלילה עם גזרה אתלטית. מושלמת לאימונים ולמשחקים בכל תנאי מזג אוויר.'
      },
      {
        id: 'armocover-sleeve', name: 'ArmoCover Sleeve — שרוול קומפרשן',
        category: 'compression-top', price: 119, compareAt: 149, badge: 'sale',
        images: [
          'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['S/M', 'L/XL'],
        colors: [ { name: 'נייבי', hex: '#1E3A5F' }, { name: 'שחור', hex: '#0A0A0A' } ],
        rating: 4.7, reviews: 89, stock: 5, featured: true,
        description: 'שרוול קומפרשן לזרוע התומך בשריר ומגן על המרפק. גזרה צמודה שנשארת במקום.'
      },
      {
        id: 'elitehooper-tank', name: 'EliteHooper Tank — גופיית אימון',
        category: 'compression-top', price: 199, compareAt: null, badge: '',
        images: [
          'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [ { name: 'אפור', hex: '#333333' }, { name: 'שמנת', hex: '#F5F5F0' } ],
        rating: 4.6, reviews: 62, stock: 31, featured: false,
        description: 'גופיית אימון בגזרה רחבה לתנועה חופשית. בד קליל שמתייבש מהר.'
      },
      {
        id: 'elitegrip-low', name: 'EliteGrip Low — נעל כדורסל Low Top',
        category: 'shoes', price: 689, compareAt: 799, badge: 'sale',
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['39', '40', '41', '42', '43', '44', '45'],
        colors: [ { name: 'אדום', hex: '#E8332A' }, { name: 'שחור', hex: '#0A0A0A' }, { name: 'לבן', hex: '#F5F5F0' } ],
        rating: 4.9, reviews: 341, stock: 6, featured: true,
        description: 'נעל Low Top עם גריפ מקסימלי ותמיכה בקרסול. בולם זעזועים מתקדם לקפיצות נוחות.'
      },
      {
        id: 'hoopforce-high', name: 'HoopForce High — נעל High Top מקצועית',
        category: 'shoes', price: 799, compareAt: null, badge: 'new',
        images: [
          'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['39', '40', '41', '42', '43', '44', '45', '46'],
        colors: [ { name: 'נייבי', hex: '#1E3A5F' }, { name: 'שחור', hex: '#0A0A0A' }, { name: 'אדום', hex: '#E8332A' } ],
        rating: 5.0, reviews: 128, stock: 14, featured: true,
        description: 'נעל High Top עם תמיכה מלאה בקרסול לשחקנים אגרסיביים. סוליה חדשנית לאחיזה מושלמת על הפרקט.'
      },
      {
        id: 'courtking-mid', name: 'CourtKing Mid — גריפ מקסימלי',
        category: 'shoes', price: 649, compareAt: null, badge: '',
        images: [
          'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['40', '41', '42', '43', '44', '45'],
        colors: [ { name: 'זהב', hex: '#CA8A04' }, { name: 'שחור', hex: '#0A0A0A' } ],
        rating: 4.8, reviews: 97, stock: 19, featured: false,
        description: 'נעל Mid Top המשלבת נוחות וביצועים. מתאימה לכל עמדה במגרש.'
      },
      {
        id: 'streetball-pro', name: 'StreetBall Pro — נעל רחוב אורבנית',
        category: 'shoes', price: 579, compareAt: 649, badge: 'sale',
        images: [
          'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=700&q=80&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1556906781-9a412961d28d?w=700&q=80&auto=format&fit=crop'
        ],
        sizes: ['39', '40', '41', '42', '43', '44'],
        colors: [ { name: 'אפור', hex: '#555555' }, { name: 'אדום', hex: '#E8332A' }, { name: 'נייבי', hex: '#1E3A5F' } ],
        rating: 4.7, reviews: 203, stock: 11, featured: true,
        description: 'נעל רחוב עם עיצוב אורבני נועז. עמידה במיוחד לשימוש יומיומי ולמשחקי רחוב.'
      }
    ],

    testimonials: [
      { name: 'יואב כהן', initial: 'י', color: '#0A0A0A', stars: 5, verified: true,
        quote: 'הקומפרשן הכי טוב שלבשתי. תומך מושלם בזמן משחק ושומר חום בחורף. אני לא חוזר לשום דבר אחר.' },
      { name: 'מאיה לוי', initial: 'מ', color: '#E8332A', stars: 5, verified: true,
        quote: 'קיבלתי את הנעליים תוך 3 ימים. האיכות מדהימה, הגריפ על הפרקט מושלם. מומלץ בחום לכל שחקן רציני.' },
      { name: 'אורי ברק', initial: 'א', color: '#1E3A5F', stars: 5, verified: true,
        quote: 'כבר הזמנה שלישית מ-EliteHooper. השילוב של עיצוב ואיכות לא מצאתי בשום מקום אחר בישראל.' }
    ],

    story: {
      eyebrow: 'הסיפור שלנו',
      titleLine1: 'נבנה לשחקנים,',
      titleLine2: 'לא לצפיינים',
      body: 'EliteHooper נוסדה על ידי שחקני כדורסל שלא מצאו בשוק ציוד שמצדיק את הרמה שלהם. אנחנו מייצרים ובוחרים רק ציוד שעומד בתנאי המשחק הכי קשים — <strong>מהרחוב ועד האולם.</strong>',
      image: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=900&q=85&auto=format&fit=crop&crop=center',
      ctaText: 'קרא את הסיפור שלנו',
      ctaUrl: '#'
    },

    ugc: {
      handle: '@elitehooper',
      title: 'EliteHooper בשטח',
      images: [
        'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&q=75&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=400&q=75&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1574623452334-1e0ac2b3ccb4?w=400&q=75&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=400&q=75&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=400&q=75&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=75&auto=format&fit=crop'
      ]
    },

    newsletter: {
      eyebrow: 'הצטרף לקהילה',
      title: 'קבל 10% הנחה',
      subtitle: 'הירשם לניוזלטר וקבל קוד הנחה מיידי + גישה ראשונה למבצעים בלעדיים.'
    },

    popup: {
      enabled: true,
      badge: 'קבל 10% הנחה',
      titleLine1: 'קבל 10%',
      titleLine2: 'הנחה עכשיו',
      subtitle: 'הירשם לניוזלטר וקבל קוד הנחה מיידי + גישה ראשונה למבצעים בלעדיים.',
      image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=660&q=80&auto=format&fit=crop',
      delaySeconds: 6
    },

    social: { instagram: '#', tiktok: '#', facebook: '#' },

    footer: {
      tagline: 'ציוד כדורסל שנבנה לגדולים. מהרחוב ועד האולם.',
      service: [
        { text: 'צור קשר', url: '#' },
        { text: 'מדיניות משלוחים', url: '#' },
        { text: 'מדיניות החזרות', url: '#' },
        { text: 'שאלות נפוצות', url: '#' },
        { text: 'מעקב הזמנה', url: '#' }
      ],
      copyright: '© 2026 EliteHooper™. כל הזכויות שמורות.'
    },

    // Social-proof toast ("recently purchased") — pure psychology widget
    salesProof: {
      enabled: true,
      names: ['יואב מ׳ מתל אביב', 'מאיה ל׳ מחיפה', 'דניאל כ׳ מירושלים', 'רון ש׳ מבאר שבע',
              'נועה ב׳ מרעננה', 'איתי ג׳ מהרצליה', 'שירה פ׳ מפתח תקווה', 'עומר ד׳ מאשדוד']
    }
  };

  /* ----------------------------- Store API ----------------------------- */
  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

  // Merge saved data over defaults so new default keys always appear.
  function merge(base, over) {
    if (Array.isArray(over)) return deepClone(over);
    if (over && typeof over === 'object' && !Array.isArray(over) &&
        base && typeof base === 'object' && !Array.isArray(base)) {
      var out = {};
      Object.keys(base).forEach(function (k) { out[k] = merge(base[k], over[k]); });
      Object.keys(over).forEach(function (k) { if (!(k in out)) out[k] = deepClone(over[k]); });
      return out;
    }
    return over === undefined ? deepClone(base) : deepClone(over);
  }

  var Store = {
    STORAGE_KEY: STORAGE_KEY,
    defaults: DEFAULT_STORE,

    // Read merged store data (defaults + any saved overrides)
    load: function () {
      var saved = null;
      try {
        var raw = global.localStorage && localStorage.getItem(STORAGE_KEY);
        if (raw) saved = JSON.parse(raw);
      } catch (e) { saved = null; }
      return saved ? merge(DEFAULT_STORE, saved) : deepClone(DEFAULT_STORE);
    },

    // Persist a full store object
    save: function (data) {
      try {
        data.schemaVersion = SCHEMA_VERSION;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch (e) { return false; }
    },

    reset: function () {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      return deepClone(DEFAULT_STORE);
    },

    hasSaved: function () {
      try { return !!localStorage.getItem(STORAGE_KEY); } catch (e) { return false; }
    },

    export: function () { return JSON.stringify(this.load(), null, 2); },

    import: function (json) {
      var data = typeof json === 'string' ? JSON.parse(json) : json;
      this.save(data);
      return this.load();
    },

    // Optionally hydrate defaults from a committed data/store.json (host only)
    hydrateFrom: function (obj) {
      if (obj && typeof obj === 'object') {
        DEFAULT_STORE = merge(DEFAULT_STORE, obj);
        Store.defaults = DEFAULT_STORE;
      }
    }
  };

  global.EliteData = Store;
})(typeof window !== 'undefined' ? window : this);
