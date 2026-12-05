import type {Language} from '../types';

export interface TranslationSchema {
  nav: {
    explore: string;
    brands: string;
    regions: string;
    saved: string;
    locateMe: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    dropPinButton: string;
    dropPinActive: string;
    dropPinHint: string;
    shareLocation: string;
    locationCopied: string;
    locating: string;
    locationDetected: string;
    locationDenied: string;
    myLocationLabel: string;
    myLocationPlaceholder: string;
    destinationLabel: string;
    destinationPlaceholder: string;
    pickDestinationButton: string;
    pickDestinationActive: string;
    pickDestinationHint: string;
    customPointName: string;
    routeToAnyPlace: string;
  };
  controls: {
    allUzbekistan: string;
    regionLabel: string;
    openNowOnly: string;
    nationwideMode: string;
    nearbyMode: string;
    radiusLabel: string;
    darkMode: string;
    lightMode: string;
    filtersButton: string;
    viewAll: string;
    viewMap: string;
    viewList: string;
    cancel: string;
  };
  results: {
    branchesFound: string;
    nearestToYou: string;
    searching: string;
    emptyTitle: string;
    emptyBody: string;
    resetSearch: string;
    errorTitle: string;
    retry: string;
    openNow: string;
    closed: string;
    hoursUnknown: string;
    away: string;
    meters: string;
    kilometers: string;
    minutes: string;
    routeDrive: string;
    routeWalk: string;
    showRoute: string;
    clearRoute: string;
    computingRoute: string;
    routeUnavailable: string;
    openInMaps: string;
    saveBranch: string;
    savedBranch: string;
    coordinates: string;
    reviewsCount: string;
    selectBranchPrompt: string;
  };
  brandsPage: {
    title: string;
    subtitle: string;
    findNearest: string;
    categories: {
      all: string;
      bakery: string;
      coffee: string;
      fastfood: string;
      restaurant: string;
      retail: string;
    };
  };
  regionsPage: {
    title: string;
    subtitle: string;
    exploreRegion: string;
    centerCoords: string;
  };
  savedPage: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    goExplore: string;
    viewOnMap: string;
    remove: string;
  };
  footer: {
    tagline: string;
    coverage: string;
    privacyNote: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  uz: {
    nav: {
      explore: 'Xarita',
      brands: 'Brendlar',
      regions: 'Hududlar',
      saved: 'Saqlangan',
      locateMe: 'Mening joylashuvim',
    },
    hero: {
      kicker: 'Butun O‘zbekiston bo‘ylab jonli filial va kafe xaritasi',
      title: 'Eng yaqin kafe yoki sevimli brendingizni soniyalarda toping',
      subtitle:
        'Joylashuvingizni aniqlang yoki xaritaga nuqta tashlang — Safia, Bon!, Evos va boshqa barcha filiallar aniq koordinatalar hamda masofa bilan darhol chiqadi.',
      searchPlaceholder: 'Brend yoki kafe yozing (masalan: Safia, Evos, kofe...)',
      searchButton: 'Qidirish',
      dropPinButton: 'Xaritaga nuqta tashlash',
      dropPinActive: 'Xaritadan joyni bosing...',
      dropPinHint: 'Istalgan nuqtani bosing — joylashuv o‘sha joyga ko‘chadi',
      shareLocation: 'Lokatsiyani ulashish',
      locationCopied: 'Havola nusxalandi',
      locating: 'Aniqlanmoqda...',
      locationDetected: 'Joylashuvingiz aniqlandi',
      locationDenied: 'Joylashuvga ruxsat berilmadi — xaritadan belgilang',
      myLocationLabel: 'A · Mening lokatsiyam',
      myLocationPlaceholder: 'Manzil, tuman yoki koordinata (41.31, 69.28)...',
      destinationLabel: 'B · Qayerga / Brend yoki manzil',
      destinationPlaceholder: 'Safia, kafe yoki istalgan manzilni yozing...',
      pickDestinationButton: 'Xaritadan manzilga marshrut',
      pickDestinationActive: 'Boradigan joyni bosing...',
      pickDestinationHint: 'Xaritadan boradigan manzilni bosing — marshrut chiziladi',
      customPointName: 'Tanlangan manzil',
      routeToAnyPlace: 'Marshrut chizish',
    },
    controls: {
      allUzbekistan: 'Butun O‘zbekiston',
      regionLabel: 'Hudud',
      openNowOnly: 'Hozir ochiq',
      nationwideMode: 'Butun UZB',
      nearbyMode: 'Yaqin atrof',
      radiusLabel: 'Radius',
      darkMode: 'Tungi rejim',
      lightMode: 'Kunduzgi rejim',
      filtersButton: 'Filtrlar',
      viewAll: 'Hammasi',
      viewMap: 'Xarita',
      viewList: 'Ro‘yxat',
      cancel: 'Bekor qilish',
    },
    results: {
      branchesFound: 'ta filial topildi',
      nearestToYou: 'Sizga eng yaqinlar tartibida',
      searching: 'Filiallar qidirilmoqda...',
      emptyTitle: 'Mos filial topilmadi',
      emptyBody:
        'Boshqa brend nomini yozib ko‘ring yoki qidiruv hududini Butun O‘zbekiston rejimiga o‘tkazing.',
      resetSearch: 'Qidiruvni tozalash',
      errorTitle: 'Ma’lumotlarni yuklashda xatolik',
      retry: 'Qayta urinish',
      openNow: 'Ochiq',
      closed: 'Yopiq',
      hoursUnknown: 'Ish vaqti ko‘rsatilmagan',
      away: 'masofada',
      meters: 'm',
      kilometers: 'km',
      minutes: 'daq',
      routeDrive: 'Mashinada',
      routeWalk: 'Piyoda',
      showRoute: 'Yo‘nalishni chizish',
      clearRoute: 'Yo‘lni yopish',
      computingRoute: 'Yo‘nalish hisoblanmoqda...',
      routeUnavailable: 'Yo‘nalishni hisoblab bo‘lmadi',
      openInMaps: 'OpenStreetMapda ochish',
      saveBranch: 'Saqlash',
      savedBranch: 'Saqlangan',
      coordinates: 'Koordinata',
      reviewsCount: 'ta baho',
      selectBranchPrompt: 'Yo‘nalish va koordinatani ko‘rish uchun filialni tanlang',
    },
    brandsPage: {
      title: 'O‘zbekistondagi mashhur brendlar',
      subtitle:
        'Istalgan brendni tanlang — joylashuvingiz atrofidagi yoki butun O‘zbekiston bo‘ylab barcha rasmiy filiallar xaritada ochiladi.',
      findNearest: 'Yaqin filiallarni ko‘rish',
      categories: {
        all: 'Barchasi',
        bakery: 'Qandolat va novvoyxona',
        coffee: 'Qahvaxonalar',
        fastfood: 'Fast-fud',
        restaurant: 'Restoran va bistro',
        retail: 'Supermarketlar',
      },
    },
    regionsPage: {
      title: 'O‘zbekiston hududlari xaritasi',
      subtitle:
        'Toshkentdan Nukusgacha — istalgan viloyat yoki shaharni tanlab, o‘sha hududdagi kafe va brend filiallarini darhol kashf eting.',
      exploreRegion: 'Hududni xaritada ochish',
      centerCoords: 'Markaz koordinatasi',
    },
    savedPage: {
      title: 'Saqlangan filiallar',
      subtitle: 'Siz tez-tez boradigan yoki saqlab qo‘ygan manzillar ro‘yxati.',
      emptyTitle: 'Hozircha saqlangan joylar yo‘q',
      emptyBody:
        'Xaritadan istalgan kafe yoki filialni tanlab «Saqlash» tugmasini bosing — bu yerda saqlanib qoladi.',
      goExplore: 'Xaritaga o‘tish',
      viewOnMap: 'Xaritada ko‘rish',
      remove: 'O‘chirish',
    },
    footer: {
      tagline: 'O‘zbekiston bo‘ylab aqlli joylashuv va filial qidiruv tizimi.',
      coverage: '14 ta hudud · Real vaqt koordinatalari · Marshrut hisoblash',
      privacyNote:
        'Joylashuv ma’lumotlari faqat qurilmangizda yaqin filiallarni hisoblash uchun ishlatiladi.',
    },
  },
  ru: {
    nav: {
      explore: 'Карта',
      brands: 'Бренды',
      regions: 'Регионы',
      saved: 'Сохранённые',
      locateMe: 'Моё местоположение',
    },
    hero: {
      kicker: 'Живая карта кафе и филиалов по всему Узбекистану',
      title: 'Найдите ближайшее кафе или любимый бренд за секунды',
      subtitle:
        'Определите свою геолокацию или поставьте точку на карте — Safia, Bon!, Evos и другие сети сразу покажутся с точными координатами и расстоянием.',
      searchPlaceholder: 'Введите бренд или кафе (напр.: Safia, Evos, кофе...)',
      searchButton: 'Найти',
      dropPinButton: 'Указать точку на карте',
      dropPinActive: 'Нажмите на карту...',
      dropPinHint: 'Коснитесь любой точки карты — поиск обновится вокруг неё',
      shareLocation: 'Поделиться точкой',
      locationCopied: 'Ссылка скопирована',
      locating: 'Определяем...',
      locationDetected: 'Местоположение определено',
      locationDenied: 'Доступ к геолокации закрыт — выберите точку на карте',
      myLocationLabel: 'A · Моя локация',
      myLocationPlaceholder: 'Адрес, район или координаты (41.31, 69.28)...',
      destinationLabel: 'B · Куда / Бренд или адрес',
      destinationPlaceholder: 'Введите Safia, кафе или любой адрес...',
      pickDestinationButton: 'Маршрут на карте',
      pickDestinationActive: 'Нажмите точку назначения...',
      pickDestinationHint: 'Коснитесь точки назначения на карте — маршрут построится сразу',
      customPointName: 'Выбранная точка',
      routeToAnyPlace: 'Построить маршрут',
    },
    controls: {
      allUzbekistan: 'Весь Узбекистан',
      regionLabel: 'Регион',
      openNowOnly: 'Открыто сейчас',
      nationwideMode: 'Весь УЗБ',
      nearbyMode: 'Рядом',
      radiusLabel: 'Радиус',
      darkMode: 'Тёмная тема',
      lightMode: 'Светлая тема',
      filtersButton: 'Фильтры',
      viewAll: 'Всё',
      viewMap: 'Карта',
      viewList: 'Список',
      cancel: 'Отмена',
    },
    results: {
      branchesFound: 'филиалов найдено',
      nearestToYou: 'Отсортировано по близости к вам',
      searching: 'Ищем ближайшие филиалы...',
      emptyTitle: 'Филиалы не найдены',
      emptyBody:
        'Попробуйте другое название бренда или переключите область поиска на Весь Узбекистан.',
      resetSearch: 'Сбросить поиск',
      errorTitle: 'Ошибка загрузки данных',
      retry: 'Повторить',
      openNow: 'Открыто',
      closed: 'Закрыто',
      hoursUnknown: 'График не указан',
      away: 'от вас',
      meters: 'м',
      kilometers: 'км',
      minutes: 'мин',
      routeDrive: 'На авто',
      routeWalk: 'Пешком',
      showRoute: 'Построить маршрут',
      clearRoute: 'Скрыть маршрут',
      computingRoute: 'Строим маршрут...',
      routeUnavailable: 'Не удалось построить маршрут',
      openInMaps: 'Открыть в OpenStreetMap',
      saveBranch: 'Сохранить',
      savedBranch: 'Сохранено',
      coordinates: 'Координаты',
      reviewsCount: 'отзывов',
      selectBranchPrompt: 'Выберите филиал, чтобы увидеть координаты и маршрут',
    },
    brandsPage: {
      title: 'Популярные бренды Узбекистана',
      subtitle:
        'Выберите любой бренд — на карте откроются все ближайшие филиалы рядом с вами или по всей стране.',
      findNearest: 'Найти ближайшие',
      categories: {
        all: 'Все',
        bakery: 'Кондитерские и выпечка',
        coffee: 'Кофейни',
        fastfood: 'Фаст-фуд',
        restaurant: 'Рестораны и бистро',
        retail: 'Супермаркеты',
      },
    },
    regionsPage: {
      title: 'Регионы Узбекистана',
      subtitle:
        'От Ташкента до Нукуса — выберите любой город или область для мгновенного поиска кафе и филиалов.',
      exploreRegion: 'Открыть на карте',
      centerCoords: 'Координаты центра',
    },
    savedPage: {
      title: 'Сохранённые филиалы',
      subtitle: 'Места и филиалы, которые вы добавили в избранное.',
      emptyTitle: 'Пока нет сохранённых мест',
      emptyBody:
        'Нажмите «Сохранить» на карточке любого филиала на карте, и он появится здесь.',
      goExplore: 'Перейти к карте',
      viewOnMap: 'На карте',
      remove: 'Удалить',
    },
    footer: {
      tagline: 'Умный поиск кафе, брендов и филиалов по всему Узбекистану.',
      coverage: '14 регионов · Точные координаты · Построение маршрутов',
      privacyNote:
        'Данные о местоположении используются только на вашем устройстве для расчёта ближайших точек.',
    },
  },
  en: {
    nav: {
      explore: 'Map',
      brands: 'Brands',
      regions: 'Regions',
      saved: 'Saved',
      locateMe: 'Locate Me',
    },
    hero: {
      kicker: 'Live cafe and brand branch finder across Uzbekistan',
      title: 'Find the nearest cafe or favorite brand in seconds',
      subtitle:
        'Detect your GPS location or drop a pin anywhere on the map — Safia, Bon!, Evos, and local chains appear instantly with exact coordinates and distance.',
      searchPlaceholder: 'Search a brand or cafe (e.g., Safia, Evos, coffee...)',
      searchButton: 'Search',
      dropPinButton: 'Drop Pin on Map',
      dropPinActive: 'Tap anywhere on map...',
      dropPinHint: 'Click any point on the map to search around that location',
      shareLocation: 'Share Location',
      locationCopied: 'Link copied',
      locating: 'Locating...',
      locationDetected: 'Location detected',
      locationDenied: 'Location permission denied — tap the map to set a pin',
      myLocationLabel: 'A · My Location',
      myLocationPlaceholder: 'Enter address, district, or coordinates...',
      destinationLabel: 'B · Destination / Brand or Place',
      destinationPlaceholder: 'Type Safia, cafe, or any destination...',
      pickDestinationButton: 'Route to Map Pin',
      pickDestinationActive: 'Tap destination on map...',
      pickDestinationHint: 'Click any destination on the map to draw a route',
      customPointName: 'Selected Destination',
      routeToAnyPlace: 'Route Here',
    },
    controls: {
      allUzbekistan: 'All Uzbekistan',
      regionLabel: 'Region',
      openNowOnly: 'Open now',
      nationwideMode: 'All UZB',
      nearbyMode: 'Nearby',
      radiusLabel: 'Radius',
      darkMode: 'Dark mode',
      lightMode: 'Light mode',
      filtersButton: 'Filters',
      viewAll: 'Split',
      viewMap: 'Map',
      viewList: 'List',
      cancel: 'Cancel',
    },
    results: {
      branchesFound: 'branches found',
      nearestToYou: 'Sorted by distance from your location',
      searching: 'Searching branches...',
      emptyTitle: 'No matching branches found',
      emptyBody:
        'Try another brand name or switch the search scope to All Uzbekistan.',
      resetSearch: 'Reset search',
      errorTitle: 'Unable to load place data',
      retry: 'Retry',
      openNow: 'Open',
      closed: 'Closed',
      hoursUnknown: 'Hours unavailable',
      away: 'away',
      meters: 'm',
      kilometers: 'km',
      minutes: 'min',
      routeDrive: 'Drive',
      routeWalk: 'Walk',
      showRoute: 'Show Route',
      clearRoute: 'Clear Route',
      computingRoute: 'Calculating route...',
      routeUnavailable: 'Route could not be computed',
      openInMaps: 'Open in OpenStreetMap',
      saveBranch: 'Save',
      savedBranch: 'Saved',
      coordinates: 'Coordinates',
      reviewsCount: 'reviews',
      selectBranchPrompt: 'Select a branch to inspect exact coordinates and route',
    },
    brandsPage: {
      title: 'Popular Brands Across Uzbekistan',
      subtitle:
        'Pick any brand to view its nearest branches around your location or nationwide on the interactive map.',
      findNearest: 'Find Nearest Branches',
      categories: {
        all: 'All',
        bakery: 'Bakery & Patisserie',
        coffee: 'Coffee Houses',
        fastfood: 'Fast Casual',
        restaurant: 'Restaurants',
        retail: 'Supermarkets',
      },
    },
    regionsPage: {
      title: 'Explore Uzbekistan Regions',
      subtitle:
        'From Tashkent to Nukus — jump to any region or city to discover nearby cafes and brand branches.',
      exploreRegion: 'Open on Map',
      centerCoords: 'Center coordinates',
    },
    savedPage: {
      title: 'Saved Branches',
      subtitle: 'Your bookmarked cafes and brand locations across Uzbekistan.',
      emptyTitle: 'No saved locations yet',
      emptyBody:
        'Click Save on any branch card in the map explorer to keep quick access to it here.',
      goExplore: 'Open Map',
      viewOnMap: 'View on Map',
      remove: 'Remove',
    },
    footer: {
      tagline: 'Fast, location-aware cafe and brand branch discovery across Uzbekistan.',
      coverage: '14 Regions · Exact Coordinates · Live Route Preview',
      privacyNote:
        'Your location stays in your browser and is used solely to calculate nearby branches.',
    },
  },
};
