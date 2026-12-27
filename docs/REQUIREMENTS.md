# HotelFlow — екі тапсырма файлы бойынша сәйкестік

Қосымша құжат: «Требования к финальному проекту_6703.docx», SFT6311 Front-end Development. Бұл тізім бастапқы тапсырманы алмастырмайды. Commit 20-дегі жағдай мен аяқталатын кезеңдер бөлек көрсетілген.

| Талап | Ағымдағы жағдай / жоспар |
|---|---|
| Бір тақырып және reusable components, props, структура | HotelFlow: ортақ Layout, Header, Footer, ListingCard, CatalogTabs, CatalogFilters, CatalogFeedback, CatalogPagination, Home модульдері. |
| useState, 3–4 интерактивті сценарий | Іздеу, біріккен категория/баға/рейтинг/қонақ/ыңғайлылық сүзгілері, сұрыптау, қала таңдау, тіл ауыстыру. URL күйі useSearchParams арқылы; useState тіл, қала, жүктеу және retry үшін. Таңдаулылар мен салыстыру useState арқылы сақталады; форма және тақырып екінші студентке. |
| useEffect, REST, cleanup, localStorage | Mock API, AbortController, таймерді тазарту, тіл сақтау — дайын. |
| Динамикалық document.title | Басты бет, каталог, нысанның жеке беті (атауы және қаласы), карта, таңдаулылар, салыстыру және 404 — дайын; жаңа маршруттарға қосылады. |
| ThemeContext (light/dark, localStorage) | Commit 11 — дайын: ThemeProvider, useTheme(), түбірлік data-theme, үш тіл, тақырыпты сақтау. |
| AuthContext немесе CartContext/AppContext | Commit 11: AuthProvider, useAuth(), жергілікті демо login/logout — дайын; 1-студент, 9-кезең FavoritesContext — дайын: useFavorites, localStorage және 4 нысанға дейін салыстыру. LanguageContext те бар (қосымша). |
| BrowserRouter, Routes, NavLink, Link | Дайын. |
| Dynamic detail useParams | Commit 06 — дайын: /stays/:id, useParams, жеке REST сұрауы және 404. |
| Форма маршруты, ProtectedRoute | Commit 12: /login, /profile, ProtectedRoute, login/logout және ішкі маршрутқа қайтару — дайын. Commit 13: қорғалған /booking/:id демо форма маршруты — дайын. |
| useSearchParams + useNavigate | Каталог: қала, түр, сұрау, баға, рейтинг, қонақ, ыңғайлылық, сорттау және бет URL-да. Карта: қала, түр, бюджет және таңдалған нысан URL-да. Басты бетте useNavigate. |
| Controlled form, onSubmit, inline validation, success/reset | Каталогта controlled сүзгі мен баға диапазонын тексеру дайын. Commit 13: controlled text/email/date/select/checkbox, onSubmit, inline қателер, түзеткенде тазарту, success/reset — дайын. Үлгі email тек example.com/org/net. |
| useMemo | Индекс дерек өзгергенде ғана қайта жасалады. Сүзгі/сұрыптау дерек не сүзгі өзгергенде ғана қайта есептеледі; бет ауысқанда есеп қайталанбайды. |
| useCallback | Сүзгі өзгерту және тазарту callback-тері; тәуелділіктер өзгермегенде функцияның identity-і сақталады. FavoritesProvider әрекеттері useCallback арқылы тұрақтандырылған. |
| React.memo | ListingCard: listing prop және тіл контексті өзгермесе, ата-ананың қайта рендерінде карточка қайта рендерленбейді. |
| Loading/Empty/Error/404 | Каталог үшін дайын. Деталь және картада loading/error/retry дайын; профиль және форма кейін. |
| Семантика, alt, label/htmlFor, контраст, мобильді | Chromium-да 360/768/1280: 8 маршрут/күй × 3 өлшем × 2 тақырып — 48/48. Пернетақта, фокус, axe-core 18 тексеріс және Lighthouse accessibility 100 (Commit 10, басты бет пен каталог; финалда қайта өлшеу қажет). |
| README, чистый код, защита | README және тексеру командалары бар; Браузерлік тестте JS/console error жоқ; ESLint 0 error / 0 warning. PDF пен слайд екінші студентпен бірге финалда. |
| Бастапқы талап: ≥8 компонент, тест, ≥15 commit, PR, balanced contributions | Автоматты тесттер бар; нақты GitHub commit және PR-ды студенттер жасайды. Кемінде 15 шынайы commit; 10 кезең әр студентке. |
| Custom hook 2 жерде, advanced pattern | useApiResource ортақ custom hook каталогта, картада және жеке бетте (useListings және useListing арқылы) қолданылады; useLanguage бірнеше компонентте. Compound Components: CatalogTabGroup + CatalogTabGroup.Item, ортақ Context арқылы басқарылатын екі тәуелсіз сүзгі тобы — дайын. |
| Бастапқы талап: ≥5 маршрут, responsive 360/768/1280, Lighthouse ≥90, есеп 4–6 бет және 8–10 слайд | Бірінші студент: 6 нақты маршрут + 404; 360/768/1280 және Lighthouse accessibility ≥90 тексерілді. Есеп пен слайд екінші студентпен бірге финалда. |

## Қорғауға түсіндіру

- Картада REST дерегінен әр қаланың сүзгіге сай ең арзан тәуліктік бағасы есептеледі; нысан бағасы каталогпен бірдей. Бос нәтижеде жалған баға шығарылмайды.

- React Router query параметрлері сүзгілерді URL-да сақтауға мүмкіндік береді.
- Search index 150 нысанның атауын, қаласын, түрін, сипаттамасын және ыңғайлылықтарын үш тілде индекстейді.
- Mock API күйі loading/success/error болып бөлінеді; AbortController компонент жабылғанда ескі сұрауды тоқтатады.
- Іздеу мен сүзгілеу API-дан бір рет алынған дерек үстінде орындалады; кез келген сүзгі ауысқанда бет 1-ге қайтады.
- Тесттерді `npm run check` арқылы іске қосыңыз.

- Commit 09: /favorites және /compare маршруттары, FavoritesProvider арқылы ортақ күй, контекстің memoized value-і, useCallback әрекеттері, localStorage-та тек ID-лер сақталады.

- Commit 10: React.lazy арқылы Leaflet бөлек жүктеледі; бастапқы JS шамамен 405,44 КБ → 253 КБ; responsive WebP мұқаба; API schema validation; route focus; ESLint; 90/90 тест және қосымша browser-check.mjs. Толық нәтиже: docs/QA.md.

- Commit 11: 95/95 Vitest, 48/48 Chrome viewport, 18 axe-core аудит. Тақырып, локализация, таңдаулылар және демо сессия тәуелсіз. AuthContext нақты сервер авторизациясы емес.

- Commit 12: 98/98 Vitest және build/lint сәтті. Login, profile, protected route, safe redirect, тіл және localStorage тексерілді. Браузер сценарийі жаңартылды; Chromium жоқ болғандықтан осы кезеңде қайта орындалмады.

- Commit 13: 106/106 Vitest, lint/build сәтті. Демо брондау формасы мен күн/сыйымдылық/email валидациясы; нақты дерек сақталмайды, жіберілмейді. Браузер сценарийі жаңартылды, Chromium жоқ болғандықтан қайта орындалмады.

- Commit 14: 113/113 Vitest, lint/build сәтті. Нысанға тәуелді бос/бос емес түндер, ай ауыстыру, аралық таңдау, 365 күн шегі, қолмен енгізілген аралыққа ортақ тексеріс. Браузер сценарийі жаңартылды, Chromium қолжетімсіз.

- Commit 15: login/register тестілік аккаунттар, логин/құпиясөзді тексеру, price breakdown, түн саны × тәуліктік баға. Құпиясөз ашық ортақ тестілік мән, сақталмайды. Нақты серверлік авторизация/брондау/төлем жоқ.

- Commit 16: 124/124 тест. Тіркелу еркін оқу логин/пароль, PBKDF2 salt/verifier; ашық пароль жоқ, браузерлік (серверлік емес) сессия. Жеке брондау тарихы, бас тарту, жергілікті күндердің қайта босатылуы. Браузер аудиті орындалмады.

- Commit 17: owner/traveler рөлдері, OwnerRoute, /admin, нысан және брондау тізімдері, сүзгі, статистика, жергілікті бас тарту. Рөлді оқу тіркелуі кезінде таңдауға болады, серверлік әкімші құқығы емес.
- Commit 18: нысан CRUD, үш тілдегі атау/сипаттама, controlled форма, шағын сурет, валидация, жергілікті сақтау, белсенді брондауды қорғау. Mock API базасы өзгермейді.
- Commit 19: пікірлер контексті, жұлдыздық бағалау, бақыланатын форма, пайдаланушының өз пікірін өзгерту/жою, localStorage, рейтинг орташа мәні, үш тіл, тесттер.

- Commit 20: брондау сақтау қатесін дұрыс көрсету, қосымша regression тесттер, CSS қорғанысы, 144/144 Vitest, lint/build, HTTP smoke және CI конфигурациясы, қорытынды README.
- Соңғы тексерілмеген бөліктер: нақты Chromium/axe/Lighthouse өлшеуі, GitHub commit/PR және CI run, PDF есеп пен слайдтар. Бұлар код пакетімен автоматты орындалмайды. Қараңыз: docs/FINAL-CHECKLIST.md.

## Commit 22 — соңғы салыстыру және нақты статус

| F | Статус | Дәлел |
|---|---|---|
| F1 | Код дайын | Layout, Header, Footer, ListingCard, CatalogTabs, CatalogFilters, CatalogFeedback, BookingForm және т.б. |
| F2 | Код дайын | useState арқылы қала, таңдаулылар, басқару сүзгілері және форма; каталог URL-да іздеу/сүзгі/сұрыптауды сақтайды |
| F3 | Код дайын | useApiResource, AbortController, timeout cleanup; localStorage; document.title |
| F4 | Код дайын | 7 Provider және custom context hooks |
| F5 | Код дайын | BrowserRouter, 11 маршрут + 404, ProtectedRoute, OwnerRoute, NavLink, useNavigate, useParams, useSearchParams |
| F6 | Түзетілді | BookingForm және LoginPage жарамсыз кезде submit disabled; touched, inline errors, aria-describedby; booking success/reset |
| F7 | Түзетілді | Home DestinationGrid loading/error/retry/empty; қалған каталог/деталь/карта request states бар |
| F8 | Код дайын | useApiResource екі hook арқылы бірнеше бетте қолданылады |
| F9 | Код дайын | React.memo, useMemo, useCallback, React.lazy, суреттерді lazy loading |
| F10 | Код дайын | CatalogTabGroup + CatalogTabGroup.Item |
| F11 | CSS дайын; қайта аудит керек | 360/768/1280 браузерлік тексеріс міндетті |
| F12 | Құрылым дайын; қайта аудит керек | Семантика, alt, label, ARIA, фокус; соңғы Lighthouse 90+, contrast 4.5:1 және тек keyboard walkthrough нақты өлшенеді |

148/148 Vitest; 0 ESLint error/warning; production build және HTTP smoke сәтті. Қолданылмаған екі модуль алынды. Соңғы нұсқаның нақты браузер нәтижесі бұл ортада расталмаған. GitHub PR, тең үлес, скриншот, PDF 4–6 бет және 8–10 слайд бөлек орындалады.
