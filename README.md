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
