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
