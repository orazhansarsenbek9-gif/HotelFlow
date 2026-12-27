// Each row uses the same language order. Keep the stable keys for all future features.
export const languages = [
  { code: 'kk', label: 'Қазақша', short: 'ҚАЗ' },
  { code: 'ru', label: 'Русский', short: 'РУС' },
  { code: 'en', label: 'English', short: 'ENG' },
]

const rows = {
  'app.title': ['HotelFlow — Қазақстан бойынша демалыс', 'HotelFlow — отдых в Казахстане', 'HotelFlow — stays in Kazakhstan'],
  'app.description': ['Қазақстандағы демалыс орындарын іздеуге арналған оқу жобасы.', 'Учебный проект для поиска жилья в Казахстане.', 'An educational project for finding stays in Kazakhstan.'],
  'app.language': ['Сайт тілі', 'Язык сайта', 'Website language'],
  'app.skip': ['Негізгі мазмұнға өту', 'Перейти к основному содержимому', 'Skip to main content'],
  'nav.label': ['Негізгі мәзір', 'Главное меню', 'Main navigation'],
  'nav.home': ['Басты бет', 'Главная', 'Home'],
  'nav.stays': ['Тұратын орындар', 'Жильё', 'Stays'],
  'nav.map': ['Карта', 'Карта', 'Map'],
  'nav.favorites': ['Таңдаулылар', 'Избранное', 'Favorites'],
  'footer.text': ['Қазақстан · Оқу жобасы', 'Казахстан · Учебный проект', 'Kazakhstan · Educational project'],
  'home.eyebrow': ['Қазақстан бойынша саяхат', 'Путешествия по Казахстану', 'Travel across Kazakhstan'],
  'home.title1': ['Жолға шық.', 'В путь.', 'Explore.'],
  'home.title2': ['Өз орныңды', 'Найди своё', 'Find your'],
  'home.titleAccent': ['тап.', 'место.', 'place.'],
  'home.description': ['Қонақүй, коттедж немесе қаладағы жайлы пәтер. Қазақстанның бес қаласынан өзіңізге лайық демалыс орнын таңдаңыз.', 'Отель, коттедж или уютная городская квартира. Найдите подходящее место для отдыха в пяти городах Казахстана.', 'A hotel, a cottage or a cozy city apartment. Find your ideal stay in five cities across Kazakhstan.'],
  'home.cityLabel': ['Қай қалаға барасыз?', 'Куда вы едете?', 'Where are you going?'],
  'home.allCities': ['Барлық қалалар', 'Все города', 'All cities'],
  'home.browse': ['Орындарды көру', 'Посмотреть жильё', 'Browse stays'],
  'home.catalog': ['Каталогқа өту', 'Перейти в каталог', 'Explore catalog'],
  'home.imageAlt': ['Алатау таулары аясындағы заманауи ағаш демалыс үйінің иллюстрациясы', 'Иллюстрация современного деревянного дома отдыха на фоне гор Алатау', 'Illustration of a modern wooden lodge against the Alatau mountains'],
  'home.imageCaption': ['Алматы өңірі · Иллюстрация', 'Алматинский регион · Иллюстрация', 'Almaty region · Illustration'],
  'cities.title': ['Қай қалаға барамыз?', 'Куда поедем?', 'Where to next?'],
  'cities.subtitle': ['Қазақстанның бес бағытын зерттеңіз.', 'Откройте для себя пять направлений Казахстана.', 'Explore five destinations in Kazakhstan.'],
  'city.almaty.name': ['Алматы', 'Алматы', 'Almaty'],
  'city.almaty.description': ['Таулар мен қала өмірі', 'Горы и городская жизнь', 'Mountains and city life'],
  'city.almaty.region': ['Оңтүстік-шығыс', 'Юго-восток', 'Southeast'],
  'city.astana.name': ['Астана', 'Астана', 'Astana'],
  'city.astana.description': ['Елорданың сәулеті', 'Архитектура столицы', 'Capital architecture'],
  'city.astana.region': ['Солтүстік', 'Север', 'North'],
  'city.shymkent.name': ['Шымкент', 'Шымкент', 'Shymkent'],
  'city.shymkent.description': ['Жылы қала, жайлы демалыс', 'Тёплый город, уютный отдых', 'Warm city, relaxed stays'],
  'city.shymkent.region': ['Оңтүстік', 'Юг', 'South'],
  'city.aktau.name': ['Ақтау', 'Актау', 'Aktau'],
  'city.aktau.description': ['Каспий жағалауы', 'Каспийское побережье', 'Caspian coast'],
  'city.aktau.region': ['Батыс', 'Запад', 'West'],
  'city.turkistan.name': ['Түркістан', 'Туркестан', 'Turkistan'],
  'city.turkistan.description': ['Тарих пен мәдениет', 'История и культура', 'History and culture'],
  'city.turkistan.region': ['Оңтүстік', 'Юг', 'South'],
  'types.title': ['Өзіңізге ыңғайлы орын', 'Жильё на ваш вкус', 'A stay that suits you'],
  'types.subtitle': ['Демалыс жоспарыңызға сай тұратын орын түрін таңдаңыз.', 'Выберите жильё, подходящее вашим планам отдыха.', 'Choose a type of stay that fits your plans.'],
  'type.hotel.title': ['Қонақүйлер', 'Отели', 'Hotels'],
  'type.hotel.description': ['Қала ортасында жайлы бөлме мен қызмет.', 'Уютный номер и обслуживание в центре города.', 'A comfortable room and service in the city center.'],
  'type.cottage.title': ['Коттедждер', 'Коттеджи', 'Cottages'],
  'type.cottage.description': ['Отбасымен немесе достармен жеке үйде демалыс.', 'Отдых в отдельном доме с семьёй или друзьями.', 'A private house for a getaway with family or friends.'],
  'type.apartment.title': ['Пәтерлер', 'Квартиры', 'Apartments'],
  'type.apartment.description': ['Қалада өз кеңістігіңіз бен еркіндігіңіз.', 'Своё пространство и свобода в городе.', 'Your own space and freedom in the city.'],
  'types.view': ['Көру', 'Смотреть', 'View'],
  'types.open': ['{name} бөлімін ашу', 'Открыть раздел: {name}', 'Browse {name}'],
  'map.invitationTitle': ['Орналасқан жері маңызды ма?', 'Важно расположение?', 'Location matters?'],
  'map.invitationDescription': ['Қалалар мен тұратын орындардың бағаларын карта арқылы салыстыру бөлімі алдағы кезеңде іске қосылады.', 'Сравнение городов и цен на жильё на карте появится на следующих этапах.', 'A map for comparing cities and accommodation prices will be added in a later stage.'],
  'map.open': ['Карта бөлімі', 'Раздел карты', 'Explore map'],
  'map.preview': ['Бағасы көрсетілген интерактивті карта келесі кезеңдерде жасалады.', 'Интерактивная карта с ценами появится на следующих этапах.', 'An interactive map with price markers will be added in a later stage.'],
  'favorites.preview': ['Ұнаған орындарды сақтау функциясы кейін қосылады.', 'Сохранение понравившихся вариантов жилья будет добавлено позже.', 'Saving your favorite places will be available later.'],
  'catalog.selectedCity': ['Таңдалған қала:', 'Выбранный город:', 'Selected city:'],
  'catalog.selectedType': ['Таңдалған түрі:', 'Выбранный тип:', 'Selected type:'],
  'catalog.preview': ['Каталог пен нақты сүзгілеу келесі кезеңдерде қосылады.', 'Каталог и фильтры будут добавлены на следующих этапах.', 'The catalog and filters will be added in upcoming stages.'],
  'common.backHome': ['Басты бетке қайту', 'На главную', 'Back to home'],
  'notFound.title': ['Бет табылмады', 'Страница не найдена', 'Page not found'],
  'notFound.description': ['Бұл мекенжай бойынша бет жоқ.', 'По этому адресу нет страницы.', 'There is no page at this address.'],
  'home.demo': ['HotelFlow — оқу жобасы. Нақты брондау мен төлем қарастырылмаған.', 'HotelFlow — учебный проект. Реальное бронирование и оплата не предусмотрены.', 'HotelFlow is an educational project. Real bookings and payments are not available.'],
}

export const translations = Object.fromEntries(
  languages.map(({ code }, index) => [code, Object.fromEntries(Object.entries(rows).map(([key, variants]) => [key, variants[index]]))])
)

export function translate(language, key, values = {}) {
  const template = translations[language]?.[key] ?? translations.kk[key] ?? key
  return template.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(values, name) ? String(values[name]) : match)
}
