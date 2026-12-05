import type {BrandPreset, CategoryPreset, RegionItem} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_tashkent_cafe_1796445279495.jpg';
export const BAKERY_IMAGE = '/src/assets/images/brand_bakery_pastry_1796445279211.jpg';
export const COFFEE_IMAGE = '/src/assets/images/brand_coffee_espresso_1796445279661.jpg';
export const BISTRO_IMAGE = '/src/assets/images/brand_modern_bistro_1796445278927.jpg';
export const SAMARKAND_IMAGE = '/src/assets/images/region_samarkand_skyline_1796445278724.jpg';

export const UZBEKISTAN_REGIONS: RegionItem[] = [
  {
    id: 'all',
    name: {
      uz: 'Butun O‘zbekiston',
      ru: 'Весь Узбекистан',
      en: 'All Uzbekistan',
    },
    subtitle: {
      uz: '12 viloyat, Toshkent va Qoraqalpog‘iston',
      ru: '12 областей, Ташкент и Каракалпакстан',
      en: '12 regions, Tashkent & Karakalpakstan',
    },
    center: {lat: 41.2995, lng: 69.2401},
    zoom: 6,
    searchRadiusMeters: 50000,
    featured: true,
    image: HERO_IMAGE,
  },
  {
    id: 'tashkent',
    name: {uz: 'Toshkent', ru: 'Ташкент', en: 'Tashkent'},
    subtitle: {
      uz: 'Poytaxt va Toshkent shahri tumanlari',
      ru: 'Столица и все районы Ташкента',
      en: 'Capital metropolitan area',
    },
    center: {lat: 41.2995, lng: 69.2401},
    zoom: 12,
    searchRadiusMeters: 22000,
    featured: true,
    image: HERO_IMAGE,
  },
  {
    id: 'samarkand',
    name: {uz: 'Samarqand', ru: 'Самарканд', en: 'Samarkand'},
    subtitle: {
      uz: 'Registon va markaziy ko‘chalar',
      ru: 'Регистан и центральные проспекты',
      en: 'Registan & central avenues',
    },
    center: {lat: 39.6542, lng: 66.9597},
    zoom: 12,
    searchRadiusMeters: 18000,
    featured: true,
    image: SAMARKAND_IMAGE,
  },
  {
    id: 'bukhara',
    name: {uz: 'Buxoro', ru: 'Бухара', en: 'Bukhara'},
    subtitle: {
      uz: 'Eski shahar va yangi markaz',
      ru: 'Старый город и новый центр',
      en: 'Old City & modern district',
    },
    center: {lat: 39.7747, lng: 64.4286},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'andijan',
    name: {uz: 'Andijon', ru: 'Андижан', en: 'Andijan'},
    subtitle: {
      uz: 'Farg‘ona vodiysining sharqiy markazi',
      ru: 'Восточный центр Ферганской долины',
      en: 'Eastern Fergana Valley hub',
    },
    center: {lat: 40.7821, lng: 72.3442},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'fergana',
    name: {uz: 'Farg‘ona', ru: 'Фергана', en: 'Fergana'},
    subtitle: {
      uz: 'Farg‘ona shahri va tumanlari',
      ru: 'Город Фергана и пригород',
      en: 'Fergana city & surroundings',
    },
    center: {lat: 40.3864, lng: 71.7864},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'namangan',
    name: {uz: 'Namangan', ru: 'Наманган', en: 'Namangan'},
    subtitle: {
      uz: 'Namangan markazi va Chorsu',
      ru: 'Центр Намангана и Чорсу',
      en: 'Namangan center & Chorsu',
    },
    center: {lat: 40.9983, lng: 71.6726},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'kokand',
    name: {uz: 'Qo‘qon', ru: 'Коканд', en: 'Kokand'},
    subtitle: {
      uz: 'Tarixiy savdo va kafe markazi',
      ru: 'Исторический центр Ферганской долины',
      en: 'Historic valley crossroads',
    },
    center: {lat: 40.5286, lng: 70.9425},
    zoom: 12,
    searchRadiusMeters: 12000,
  },
  {
    id: 'nukus',
    name: {uz: 'Nukus', ru: 'Нукус', en: 'Nukus'},
    subtitle: {
      uz: 'Qoraqalpog‘iston Respublikasi markazi',
      ru: 'Столица Республики Каракалпакстан',
      en: 'Capital of Karakalpakstan',
    },
    center: {lat: 42.4619, lng: 59.6166},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'urgench',
    name: {uz: 'Urganch va Xiva', ru: 'Ургенч и Хива', en: 'Urgench & Khiva'},
    subtitle: {
      uz: 'Xorazm viloyati markazlari',
      ru: 'Центры Хорезмской области',
      en: 'Khorezm oasis cities',
    },
    center: {lat: 41.55, lng: 60.6333},
    zoom: 11,
    searchRadiusMeters: 25000,
  },
  {
    id: 'karshi',
    name: {uz: 'Qarshi', ru: 'Карши', en: 'Karshi'},
    subtitle: {
      uz: 'Qashqadaryo viloyati markazi',
      ru: 'Административный центр Кашкадарьи',
      en: 'Kashkadarya regional hub',
    },
    center: {lat: 38.8606, lng: 65.7891},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'navoi',
    name: {uz: 'Navoiy', ru: 'Навои', en: 'Navoi'},
    subtitle: {
      uz: 'Navoiy viloyati markazi',
      ru: 'Центр Навоийской области',
      en: 'Navoi regional center',
    },
    center: {lat: 40.0844, lng: 65.3792},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'jizzakh',
    name: {uz: 'Jizzax', ru: 'Джизак', en: 'Jizzakh'},
    subtitle: {
      uz: 'Jizzax shahri markazi',
      ru: 'Центр Джизакской области',
      en: 'Jizzakh regional hub',
    },
    center: {lat: 40.1158, lng: 67.8422},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'termez',
    name: {uz: 'Termiz', ru: 'Термез', en: 'Termez'},
    subtitle: {
      uz: 'Surxondaryo viloyati markazi',
      ru: 'Центр Сурхандарьинской области',
      en: 'Surkhandarya southern hub',
    },
    center: {lat: 37.2242, lng: 67.2783},
    zoom: 12,
    searchRadiusMeters: 15000,
  },
  {
    id: 'gulistan',
    name: {uz: 'Guliston', ru: 'Гулистан', en: 'Gulistan'},
    subtitle: {
      uz: 'Sirdaryo viloyati markazi',
      ru: 'Центр Сырдарьинской области',
      en: 'Syrdarya regional center',
    },
    center: {lat: 40.4897, lng: 68.7842},
    zoom: 12,
    searchRadiusMeters: 12000,
  },
];

// Brand presets only store search keywords & visual styling; all live branches, coordinates, addresses, and hours come directly from Google Maps Places API (New).
export const POPULAR_BRANDS: BrandPreset[] = [
  {
    id: 'safia',
    name: 'Safia Cafe & Bakery',
    query: 'Safia',
    category: 'bakery',
    tagline: {
      uz: 'Qandolat uyi va oilaviy qahvaxona tarmog‘i',
      ru: 'Сеть кондитерских домов и семейных кафе',
      en: 'Signature patisserie and family cafe chain',
    },
    accentColor: '#D97706',
    image: BAKERY_IMAGE,
  },
  {
    id: 'bon',
    name: 'Bon!',
    query: 'Bon! Cafe',
    category: 'coffee',
    tagline: {
      uz: 'Fransuzcha nonushta, kruassan va yangi qahva',
      ru: 'Французские завтраки, круассаны и свежий кофе',
      en: 'French-style boulangerie, croissants & espresso',
    },
    accentColor: '#B45309',
    image: COFFEE_IMAGE,
  },
  {
    id: 'evos',
    name: 'EVOS',
    query: 'EVOS',
    category: 'fastfood',
    tagline: {
      uz: 'O‘zbekiston bo‘ylab tezkor lavash va burger tarmog‘i',
      ru: 'Крупнейшая сеть лаваша и бургеров в стране',
      en: 'Nationwide quick-service lavash & grill',
    },
    accentColor: '#16A34A',
    image: BISTRO_IMAGE,
  },
  {
    id: 'oqtepa',
    name: 'Oqtepa Lavash',
    query: 'Oqtepa Lavash',
    category: 'fastfood',
    tagline: {
      uz: 'Toshkent va viloyatlardagi mashhur taomxona',
      ru: 'Популярная сеть быстрого питания по всей стране',
      en: 'Beloved Uzbek fast-casual lavash & meals',
    },
    accentColor: '#DC2626',
    image: BISTRO_IMAGE,
  },
  {
    id: 'bellissimo',
    name: 'Bellissimo Pizza',
    query: 'Bellissimo Pizza',
    category: 'restaurant',
    tagline: {
      uz: 'Yangi pishirilgan pitsa va yetkazib berish tarmog‘i',
      ru: 'Свежая пицца и уютные пиццерии',
      en: 'Freshly baked pizza restaurants across cities',
    },
    accentColor: '#EA580C',
    image: BISTRO_IMAGE,
  },
  {
    id: 'bbcoffee',
    name: 'B&B Coffee House',
    query: 'B&B Coffee',
    category: 'coffee',
    tagline: {
      uz: 'Maxsus qovurilgan qahva va shinam muhit',
      ru: 'Спешелти-кофе и уютная атмосфера для встреч',
      en: 'Specialty coffee roastery and meeting lounge',
    },
    accentColor: '#78350F',
    image: COFFEE_IMAGE,
  },
  {
    id: 'kfc',
    name: 'KFC Uzbekistan',
    query: 'KFC',
    category: 'fastfood',
    tagline: {
      uz: 'Xalqaro qovurilgan tovuq restoranlari',
      ru: 'Международная сеть ресторанов',
      en: 'International crispy chicken restaurants',
    },
    accentColor: '#B91C1C',
    image: BISTRO_IMAGE,
  },
  {
    id: 'korzinka',
    name: 'Korzinka',
    query: 'Korzinka',
    category: 'retail',
    tagline: {
      uz: 'O‘zbekiston bo‘ylab zamonaviy supermarketlar tarmog‘i',
      ru: 'Ведущая сеть супермаркетов по Узбекистану',
      en: 'Modern nationwide supermarket network',
    },
    accentColor: '#E11D48',
    image: HERO_IMAGE,
  },
  {
    id: 'socials',
    name: 'Socials Cafe',
    query: 'Socials Cafe',
    category: 'restaurant',
    tagline: {
      uz: 'Zamonaviy bistro, nonushta va ishchi muhit',
      ru: 'Современное бистро, завтраки и коворкинг-вайб',
      en: 'Contemporary urban bistro and all-day dining',
    },
    accentColor: '#0284C7',
    image: HERO_IMAGE,
  },
  {
    id: 'feedup',
    name: 'Feed Up',
    query: 'Feed Up',
    category: 'fastfood',
    tagline: {
      uz: 'Tungi soatlargacha ochiq burger va sendvichlar',
      ru: 'Бургеры и сэндвичи до поздней ночи',
      en: 'Late-night gourmet burgers and wraps',
    },
    accentColor: '#CA8A04',
    image: BISTRO_IMAGE,
  },
];

export const CATEGORY_PRESETS: CategoryPreset[] = [
  {
    id: 'cafe',
    includedType: 'cafe',
    query: {uz: 'Kafe va qahvaxona', ru: 'Кафе и кофейни', en: 'Cafe & Coffee'},
    label: {uz: 'Kafe', ru: 'Кафе', en: 'Cafes'},
  },
  {
    id: 'restaurant',
    includedType: 'restaurant',
    query: {uz: 'Restoran', ru: 'Ресторан', en: 'Restaurant'},
    label: {uz: 'Restoran', ru: 'Рестораны', en: 'Restaurants'},
  },
  {
    id: 'bakery',
    includedType: 'bakery',
    query: {uz: 'Qandolat va nonvoyxona', ru: 'Кондитерская', en: 'Bakery'},
    label: {uz: 'Qandolat', ru: 'Выпечка', en: 'Bakeries'},
  },
  {
    id: 'supermarket',
    includedType: 'supermarket',
    query: {uz: 'Supermarket', ru: 'Супермаркет', en: 'Supermarket'},
    label: {uz: 'Market', ru: 'Маркеты', en: 'Markets'},
  },
  {
    id: 'pharmacy',
    includedType: 'pharmacy',
    query: {uz: 'Dorixona', ru: 'Аптека', en: 'Pharmacy'},
    label: {uz: 'Dorixona', ru: 'Аптеки', en: 'Pharmacy'},
  },
];
