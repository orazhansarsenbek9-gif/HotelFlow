# HotelFlow — бірінші студенттің қорытынды QA есебі (Commit 10)

## Тексеру командалары

PowerShell, ZIP ішіндегі HotelFlow папкасының ішінде:

```powershell
npm install
npm run check
```

`npm run check` = ESLint + Vite build + Vitest. Node.js 20.19+ немесе 22.12+ ұсынылады.

Нақты браузердегі автоматты аудит (Chrome/Edge орнатылған болуы керек):

1. Бірінші терминал: `npm run build`, одан соң `npm run preview`.
2. Екінші терминал: `npm run test:browser`.
3. Chrome/Edge стандартты Windows жолында болмаса: `$env:BROWSER_EXECUTABLE = "C:\Program Files\Google\Chrome\Application\chrome.exe"` (өз компьютеріңіздегі нақты жолды қойыңыз).
4. Preview адресі өзгерсе: `$env:HOTELFLOW_TEST_URL = "http://localhost:4173"`.

Автоматты карта тесті сыртқы OpenStreetMap тайлдарын сұрамайды: бір түсті PNG алмастыруымен Leaflet маркерлерін, карта сүзгісін, таңдау мен жеке бет сілтемесін тексереді. Нақты карта фонын ашу үшін браузерде интернет керек.

## Нәтижелер

| Тексеру | Нәтиже |
|---|---|
| ESLint | 0 қате, 0 warning |
| Vite production build | Сәтті |
| Vitest + React Testing Library | 90/90, 7 test files |
| Chromium 131 + Playwright | 24/24 viewport тексерісі |
| axe-core 4.10.3 WCAG 2.0/2.1 A, AA | 9 аудит, автоматты анықталған violation жоқ |
| Нақты браузердегі негізгі сценарий | Сәтті: пернетақта, іздеу, favorite, compare, refresh, карта, detail deep link, тіл |
| JS/console error | Браузерлік тест кезінде 0 |

Тексерілген беттер: `/`, `/stays`, `/stays/almaty-hotel-01`, `/map`, `/map?city=almaty`, `/favorites`, `/compare`, `/notfound`. Әр бет 360, 768, 1280 пиксельде тексерілді; жалпы беттің көлденең overflow-ы жоқ. Салыстыру кестесінің өз контейнерінде көлденең айналдыру әдейі қалдырылды.

Vitest құрамында selector, API contract, data, state unit-тесттер; component, маршрут және user-interaction тесттері бар. Қате API дерегі, error/retry, фильтрлер, localStorage, 404, 3 тіл, салыстыру шегі, URL күйі, фокус тексерілді.

## Lighthouse (12.3.0, жергілікті production preview, mobile)

| Бет | Performance | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|---:|
| Басты бет | өлшем жарамсыз* | 100 | 100 | 100 |
| Каталог | 100 | 100 | 100 | 100 |

*Басты беттің алғашқы жарамды аудиті, оңтайландыру алдындағы нұсқада: Performance 95, Accessibility 100, Best Practices 100, SEO 92. Соңғы UI оңтайландырылған нұсқасында скриншот жинау (NO_SCREENSHOTS) қатесі салдарынан Speed Index және жалпы Performance бағасы есептелмеді; нөл балл деп есептелмейді. Accessibility, Best Practices, SEO аудиттері орындалды. Каталогта барлық төрт көрсеткіш есептелді. Бұл нәтижелер екінші студенттің модульдері қосылмай тұрып алынған, финалда қайта тексеру қажет. Headless нәтижесі нақты құрылғыдағы нәтижемен бірдей болмауы мүмкін.

Өз компьютеріңізде: production preview ашыңыз → Chrome DevTools → Lighthouse → Mobile → Analyze page load. Accessibility кемінде 90 болуы керек. Бірінші студентте осы талап тексерілді.

## Оңтайландыру мен жетілдіру

- React.lazy + Suspense: карта/Leaflet тек картаға кіргенде жүктеледі. Commit 09 бастапқы main JS 405,44 КБ болған; Commit 10 бастапқы main JS шамамен 253 КБ, 38% аз. Карта модулі бөлек шамамен 154 КБ. Бұлар Vite build-тің minified, gzip емес өлшемдері.
- Responsive мұқаба: бастапқы 1200w 282 КБ, 640w 81 КБ, 960w 167 КБ; браузер экранға сай нұсқаны алады. 150 каталог суреті сол қалпында.
- React.memo ListingCard, useMemo selector/search index, useCallback тұрақты callback.
- Compound Components: `src/features/catalog/CatalogTabs.jsx` файлындағы `CatalogTabGroup` және `CatalogTabGroup.Item`. Екі тәуелсіз топ (қала/түр) ортақ Context және parent-тен берілетін controlled value / linkFor арқылы құралады.
- Route focus: маршрут ауысқанда негізгі мазмұнға пернетақта фокусы және scroll reset; query өзгергенде фокус сақталады. Мобильді басқару батырмалары үлкейтілді, карта toolbar ықшамдалды.
- Браузерлік тест көрсеткен қате түзетілді: карточканың толық басылатын detail link қабаты жүрекше мен салыстыру батырмасын жауып тұрған; батырмаларға жеке z-index берілді.
- API келісімі: жарамсыз бағалар, қала/түр, координат, рейтинг, қайталанған ID тексеріліп, error күйіне өтеді.
- Лицензиялар мен шектеу: React, React Router, Vite, Lucide, Leaflet, OpenStreetMap (атрибуция картада), Vitest, Testing Library, Playwright Core, axe-core, ESLint. Картаның фондық плиткалары онлайн; нақты қонақүйлердің коммерциялық деректері емес.

## Қорытынды

Бірінші студенттің 10 кезеңдік код пакеті аяқталды. ThemeContext, AuthContext, protected route, толық валидтелетін демо форма, брондау тарихы, басқару панелі және пікірлер — екінші студенттің жұмысы. GitHub-та нақты commits, pull request, финалдық PDF, 8–10 слайд, live demo немесе жергілікті іске қосу туралы түсіндірме, екі студенттің қорғауы әлі қажет. Авторлар өздері қолданған AI көмегін және кітапханаларды ашық көрсетіп, кодтың не істейтінін түсіндіруі тиіс.

## Commit 11 қосымша тексерісі

- ESLint 0 error/warning; production build; Vitest 95/95.
- 8 бет/күй × 3 өлшем × 2 тақырып = 48/48 viewport тест. 9 light + 9 dark axe-core тексерісі: violation жоқ.
- Chrome нақты әрекеттері: theme toggle және refresh, demo login/logout және refresh, алдындағы favorite/compare/map/navigation/language сценарийлері. Browser error жоқ.
- Карта фоны автоматты тестте жасанды бір түсті тайл; нақты интернеттегі OSM фон өзгеріссіз.
- Lighthouse Commit 10 нәтижесі тарихи; Commit 11-де қайта өлшенбеді.

## Commit 12 қосымша тексерісі

- ESLint: 0 errors/warnings; production build: сәтті; Vitest: 98/98 (7 файл).
- Жеке кабинетке қонақ ретінде өтудегі redirect, демо кіру/шығу, сессия қалпына келуі, сақталған орындар саны, үш тіл және safe return path тексерілді.
- browser-check.mjs /login және /profile, 60 viewport және 22 axe scan үшін жаңартылды. Осы ортада Chromium орындалатын файлы болмағандықтан Commit 12 браузер аудиты орындалмады. Алдыңғы Commit 11 нәтижелері тарихи.
- ProtectedRoute тек клиенттік демо маршрутты басқарады; нақты қауіпсіз авторизация немесе серверлік сессия емес.

## Commit 13 қосымша тексерісі

- ESLint 0 errors/warnings, production build өтті; Vitest 106/106 (8 файл).
- Демо формаға кіру, redirect, міндетті өріс, күндер, қонақ саны, example email, inline қате түзету, submit success, reset, 3 тіл және missing listing тексерілді.
- Браузер сценарийіне /booking/:id және demo form journey қосылды: 66 viewport, 24 axe scan жоспарланған, осы ортада Chromium бинарі болмағандықтан орындалмады.
- Бұл кезеңде демо форманың тек клиенттік күйі бар, брондау тарихына сақталмайды, нақты өтінім немесе төлем жіберілмейді.

## Commit 14 қосымша тексерісі

- ESLint 0 errors/warnings, production build сәтті; Vitest 113/113 (9 файл).
- Күнтізбе: ай шекарасы, кібісе жыл, дүйсенбіден басталатын апта, нысанға тәуелді deterministic fixture, бос емес түндер, [check-in, check-out) аралығы, 365 күн шегі, UI және қолмен енгізілген күндердің валидациясы.
- Бос емес түннің күні шығу күні бола алады, себебі шығу түніне ақы есептелмейді. Келу күні ретінде тыйым салынады.
- Browser test: calendar journey қосылды; Chromium бинарі қолжетімсіз болғандықтан бұл commit-те браузер және axe аудиті қайта орындалмады.
- Деректер демонстрациялық: нақты қолжетімділік, төлем және брондау жүйесі жоқ.

## Commit 15 қосымша тексерісі

- 119/119 Vitest (10 файл), lint/build сәтті.
- Баға есептеуі жарамды түндер, invalid range, unavailable range, rate, UI total және reset арқылы тексерілді.
- Login/register: қате пароль, дұрыс үлгі, duplicate login, mismatch, remount, logout, пароль сақталмауы тексерілді.
- `/register` қосылып, 72 viewport және 26 axe-core scan сценарийі жаңартылды; Chromium бинарі жоқ болғандықтан браузер аудиті қайта орындалмады.
- Тіркелу тек оқу тестілік ID, барлығына ортақ ашық тестілік құпиясөз; нақты қауіпсіз серверлік авторизация емес. Баға тек үлгі есеп.

## Commit 16 қосымша тексерісі

- 124/124 Vitest (11 файл), lint/build өтті.
- Еркін оқу логин/пароль, mismatch/duplicate, қате пароль, remount, logout, password plaintext сақталмауы; PBKDF2 және жаңа storage key.
- Брондау сақтау, профиль тарихы, басқа аккаунтты көрсетпеу, бас тарту, түндерді босату, corrupted storage.
- Browser script жаңа login және history journey-ге бейімделді. Chromium бинарі жоқ, осы кезеңнің браузер аудиті орындалмады.
- Нақты серверлік авторизация, төлем не брондау жоқ; ескі ортақ логиндер орнына жаңа оқу аккаунты тіркеледі.

## Commit 17 қосымша тексерісі

- 131/131 Vitest, lint/build сәтті.
- Guest redirect, traveler denial, session/account role mismatch, owner registration және профильден басқару, city/type/query, admin booking status filtering және cancel, статистиканың тек белсенді өтінімдерді есептеуі.
- Бұрынғы 124 тест сақталды. Browser script 78 viewport / 28 axe scan және owner panel journey үшін жаңартылды; Chromium бұл ортада қолжетімсіз, аудит орындалмады.
- Admin дерегі — браузердегі оқу дерегі; нақты ұйымдағы иесінің құқығы мен серверлік авторизация емес.

## Commit 18 қосымша тексерісі

- 135/135 Vitest, 13 test files; lint/build сәтті.
- Нысан жасау → бағаны өзгерту → қайта ашу → ағылшын тіліне көшу → басқа тілде іздеу → жою → 404 сынағы.
- Белсенді брондау жоюға кедергі болады; өтінімнен бас тартылған соң нысан жойылады және таңдаулылар/салыстыру тазаланады.
- Catalog overlay unit tests: баға валидациясы, карта деректерін біріктіру, жарамсыз storage және сурет.
- Chromium қолжетімсіз: нақты браузердегі жаңа редактор мен responsive көрінісі қолмен тексерілмеген.

## Commit 19 қосымша тексерісі

- 141/141 Vitest, 14 test files; lint/build сәтті.
- Қонақ → кіру → сол нысанға қайту; саяхатшы пікір қалдыру, екі пікірдің орташа рейтингі, каталогқа әсері, қайта ашу, жаңарту, өз пікірін жою, өзге пікірдің сақталуы.
- Иесі аккаунтында пікір формасы жоқ; үш тілдегі интерфейс.
- Unit tests: жұлдыз/мәтін валидациясы, бүлінген сақтау, қайталанған пікірлер, нысандардың оқшаулануы, орташа және бастапқы рейтинг.
- Жаңа интерфейстің нақты Chromium визуалдық тексерісі орындалмады.

## Commit 20 қорытынды тексерісі

| Тексеріс | Нәтиже |
|---|---|
| Vitest | 144/144, 14 test files |
| ESLint | өтті, 0 error / 0 warning |
| Vite build | өтті |
| Production HTTP smoke | 12 SPA маршрут, 6 API тексерісі, 150 бірегей сурет жолы + placeholder |
| Жаңа regression | сақтау қатесінде жалған брондау/бас тарту көрсетілмейді; retry; malformed listing ID |
| Browser test script | CRUD және пікір сценарийі қосылды; нақты орындау мүмкін болмады |
| 360/768/1280, axe, Lighthouse | Commit 20 үшін нақты браузерде қайта өлшенбеді: Chromium executable жоқ |
| GitHub Actions | конфигурация қосылды; GitHub-та нақты іске қосылғаны тексерілмеді |

Браузер аудитін өз компьютерінде Chrome/Edge және production preview арқылы орындау керек. HTTP smoke нақты JavaScript рендеринг тексерісін алмастырмайды.

## Commit 21 — қала фотокарточкалары

- 146/146 Vitest, lint/build сәтті.
- 5 жергілікті WebP иллюстрациясы (512×512), қаланың дұрыс сілтемесі, API дерегінен есептелетін сан, тіл ауыстыру және API қатесіндегі мәтін тексерілді.
- HTTP smoke: 12 SPA маршрут, 6 API тексерісі, 150 нысан суреті, placeholder және 5 қала суреті сәтті жүктелді.
- Жаңа дизайн нақты браузерде визуалды тексерілмеді (Chromium бинарі жоқ).

## Commit 22 — екі талаптар файлы бойынша түзетулер

- 148/148 Vitest (14 test files), ESLint 0 error/warning, Vite production build.
- F6: жарамсыз брондау, кіру, тіркелу кезінде submit disabled; түзетілгенде қайта қосылады. Touched field inline errors, aria-invalid/aria-describedby, reset, success және бос емес күндер сақталды.
- F7: Home city counts loading, error, retry, empty; бес қала карточкасы қате кезінде жоғалмайды, жалған сан көрсетілмейді.
- HTTP smoke: 12 SPA route, 6 API тексерісі, 150 unique listing images + placeholder + 5 city images.
- Browser script жаңа disabled submit flow-ға бейімделді. Chromium wrapper бар, бірақ орындалатын Chromium бинарі жоқ, сондықтан browser, viewport, axe, Lighthouse нәтижесі алынбады.
- 2 қолданылмайтын файл жойылды. ZIP overlay көшіргенде ескі ComingSoonPage.jsx және testAccounts.js жеке жойылуы қажет.
