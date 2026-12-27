# HotelFlow — Қазақстан бойынша тұратын орындар

React + Vite + JavaScript (JSX) + кәдімгі CSS негізіндегі екі студенттің оқу жобасы.
Жоспар: Алматы, Астана, Шымкент, Ақтау, Түркістан қалалары бойынша қонақүйлер, коттедждер, пәтерлер каталогы және баға белгілері бар карта.
Деректер оқу мақсатындағы ойдан құрастырылған мысалдар болады; нақты брондау немесе төлем жасалмайды.

## 01 — Бастапқы құрылым

- React, Vite, Router, Lucide React.
- Басты бет, Header, Footer, ортақ Layout, 404.
- Каталог, карта және таңдаулыларға арналған уақытша маршруттар.
- Бейімделетін CSS және пернетақта фокусы.
- Үш бастапқы автоматтандырылған тест.

## Іске қосу (PowerShell)

ZIP-ті ашып, сыртқы папкадан:

```powershell
cd HotelFlow
npm install
npm run dev
```

Браузерде терминалдағы жергілікті URL-ді ашыңыз (әдетте http://localhost:5173/).
Серверді тоқтату: Ctrl+C.

```powershell
npm run check
```

## Бірінші Git commit

GitHub-та бос HotelFlow репозиторийін жасаңыз (README, лицензия және .gitignore қоспай).
Төмендегі USERNAME-ді өз логиніңізге ауыстырыңыз.

```powershell
git init
git add .
git status
git commit -m "Initialize HotelFlow React project"
git branch -M main
git remote add origin https://github.com/USERNAME/HotelFlow.git
git push -u origin main
```

Git авторы орнатылмаған болса, өз атыңыз бен GitHub-қа байланысты электрондық поштаңызды git config user.name және git config user.email арқылы енгізіңіз.

Келесі кезеңдерде бір жергілікті репозиторийде жұмыс жасаңыз, .git папкасын сақтаңыз. Әр студент өз нақты өзгерістерін өз аккаунтымен commit жасап, Pull Request арқылы біріктіреді. Дайын zip өздігінен GitHub-қа жүктелмейді.
Жоспар: docs/ROADMAP.md.

## 02 — Басты бет дизайны

- HomeHero, DestinationGrid, StayTypes, MapInvitation компоненттері.
- Бес қала және үш орын түрі бойынша каталогқа өту.
- Қала таңдау формасы React useState арқылы басқарылып, URL параметріне беріледі.
- Каталог әлі алдын ала қарау беті: деректер мен сүзгілер кейін жасалады.
- Жергілікті иллюстрация және бейімделетін CSS.

Алдыңғы репозиторийге жаңа нұсқаның файлдарын біріктіріңіз (бар .git сақталады). Өзгерістерді тексеріп:
```powershell
git add .
git commit -m "Design responsive HotelFlow homepage"
git push
```

Басты беттегі тау демалыс үйі — осы оқу жобасына арнайы ЖИ арқылы жасалған иллюстрация, нақты жалға берілетін нысанның фотосы емес.

## 02 — Үш тіл (i18n)

Қазақша (`kk`, әдепкі), орысша (`ru`), ағылшынша (`en`).
Тіл мәзірі барлық бар маршруттардағы мәтіндерді ауыстырады. Таңдау localStorage арқылы сақталады. HTML lang, page title және description да жаңартылады.
Кейінгі модульдерге `useLanguage()` және `t('key')` қолданыңыз. `src/i18n/translations.js` ішіндегі әр жаңа кілтті үш тілде толтырыңыз. Қала мен нысан ID-лері тілге байланысты өзгермеуі тиіс. Тіл Context-і брондау Context-інен тәуелсіз.

Екінші commit әлі жасалмаған болса: осы толық нұсқаны Commit 02 ретінде жіберіңіз. Бұрын Commit 02 жүктелген болса, тіл қолдауын бөлек commit жасаңыз:
```powershell
git add .
git commit -m "Add Kazakh Russian and English localization"
git push
```

## 03 — 150 үлгі нысан бар каталог

- 5 қала × 3 тұрғын үй түрі × 10 нысан = 150 бірегей ID.
- Нысан моделі: қала, түр, атау, тәуліктік теңгелік баға, үлгі рейтинг, қонақ сыйымдылығы, жатын бөлме саны, ыңғайлылықтар, сурет және координаттар.
- Барлық дерек ойдан құрастырылған. Координаттар тек келесі карта модулін тексеруге арналған синтетикалық нүктелер, нақты мекенжай емес.
- 150 жеке ЖИ иллюстрациясы: әр нысанның ID-іне сәйкес бірегей WebP файлы және суреттегі стильге сай үш тілдегі сипаттамасы бар. Бұл нақты нысан фотосуреті емес.
- Қала және түр бойынша бастапқы URL-навигация, бір бетте 12 карточка, беттеу.
- Қазақша, орысша, ағылшынша интерфейс және каталог атаулары.
- Дерек көзі әзірге `src/data/listings.js`; келесі кезеңде mock REST API қарастырылады.

```powershell
git add .
git commit -m "Add multilingual accommodation catalog with 150 demo listings"
git push
```

### Commit 03 — суреттерді жақсарту

Суреттер City-Type-Number ID бойынша сақталады: мысалы `almaty-hotel-01.webp`. Әрбір сипаттама суреттегі интерьер немесе сыртқы көрініс стилінен құрастырылған. Барлық суреттер оқу жобасына арнайы жасалған және нақты мекенжайдағы ғимаратты көрсетпейді.

Егер Commit 03 бұрын жүктелген болса:
```powershell
git add .
git commit -m "Give each demo listing a unique matching image"
git push
```

## 04 — Mock REST API

`npm run dev` (немесе `npm start`) бірден екі процесті іске қосады: Vite интерфейсін және локалдық HTTP mock серверін (әдепкі порт 3002). API нақты қонақүй жүйесіне қосылмайды және ешқандай нақты брондау не төлем жасамайды. React каталогын ашқан кезде деректер `fetch('/api/listings')` арқылы алынады. Vite API сұрауларын жергілікті серверге жібереді.

| HTTP | Endpoint | Нәтиже |
|---|---|---|
| GET | /api/health | API күйі |
| GET | /api/listings | 150 үлгі нысан |
| GET | /api/listings?city=almaty&type=hotel | 10 Алматы қонақүйі |
| GET | /api/listings/aktau-hotel-01 | Бір нысан |
| GET | /api/listings/missing | 404 |

- `src/api/listingsApi.js`: fetch, response validation.
- `src/hooks/useListings.js`: loading, success, error, retry, 10-second timeout and AbortController cleanup.
- `CatalogFeedback.jsx`: жүктелу, қате және бос күй, үш тілде.
- `npm run api`: серверді бөлек іске қосу. `npm run dev:client`: интерфейсті бөлек іске қосу.
- Қате күйін қолмен тексеру: екі терминалда API мен UI-ды бөлек бастаңыз, API терминалында Ctrl+C басыңыз, каталогты қайта ашыңыз; API-ды қосып, «Қайта жүктеу» басыңыз.
- Порт 3002 бос болмаса, PowerShell: `$env:HOTEL_API_PORT=3003; npm run dev`.
- `npm run build` — өндірістік бандл; `npm run preview` — бандл мен mock API-ды бірге іске қосу.
- Қарапайым демо белгісі қалдырылды, ұзын ескертулер алынды.

```powershell
git add .
git commit -m "Integrate mock REST API with loading error and retry states"
git push
```

## 05 — Іздеу, сүзгілеу, сұрыптау

- Атауы, қала, түр, аймақ, сипаттама және ыңғайлылықтар бойынша үш тілде іздеу.
- Мин/макс тәуліктік баға, ең төмен рейтинг, қонақтар саны, Wi-Fi, таңғы ас, ас үй, тұрақ.
- Сұрыптау: ұсынылған, баға өсуі/кемуі, рейтинг.
- URL query параметрлері: city, type, q, min, max, rating, guests, amenity, sort, page.
- Сүзгі өзгертуде бірінші бетке қайту, тазарту, баға диапазонын тексеру, бос нәтиже.
- useMemo: үш тілдегі индекс және сүзілген/сұрыпталған нәтиже; бет ауыстырғанда қайта есептелмейді.
- useCallback: сүзгі callback-тері; React.memo: ListingCard; динамикалық document.title.
- Екінші талаптар файлының аудиті: docs/REQUIREMENTS.md.

```powershell
git add .
git commit -m "Add multilingual search filters and catalog sorting"
git push
```

## 06 — Нысанның жеке беті

- Динамикалық маршрут: `/stays/:id` (React Router `useParams`).
- Әр карточкадан тиісті нысанға Link арқылы өту. Үлгі: `/stays/almaty-hotel-01`.
- `GET /api/listings/:id`: 150 бірегей нысанның жеке дерегі. Суреті, сипаттамасы, бағасы, рейтинг, қонақ сыйымдылығы, жатын бөлмесі, орналасу аймағы және ыңғайлылықтары.
- Қате ID үшін 404, жүктелу күйі, сервер қатесі және retry.
- Каталогқа қайту бұрынғы іздеу, сүзгі, сұрыптау және бет нөмірін сақтайды (router navigation state арқылы). Тікелей ашылған detail үшін каталогқа жалпы сілтеме бар.
- `useApiResource`: каталог және жеке бет үшін ортақ custom hook, сұранысты тоқтату, timeout, ескі жауаптың көрсетілуіне жол бермеу.
- Нысан атауы, қаласы және тіл бойынша динамикалық document.title.
- Нақты брондау, төлем және нақты мекенжай қолданылмайды; баға мен суреттер үлгі болып қалады.

```powershell
git add .
git commit -m "Add dynamic accommodation details and reusable API hook"
git push
```
