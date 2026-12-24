<div align="center">

# **GWApa** .ᐟ 𐙚 ⋆.˚ ᡣ𐭩

### *beauty **and** brains, obviously.*

`gwapa` is bisaya for pretty. look closer, there's a **GWA** in it ⊹₊ ⋆

*˚₊‧ pretty face, prettier GWA ‧₊˚*

**[enter your acad baddie era ⊹₊ ⋆](https://nsfw-syntaxia.github.io/GWApa/)**

</div>

---

> `꒰ᐢ. .ᐢ꒱` a coquette grade tracker with a little study space and games. built with **TypeScript**, **Vite** and plain **CSS**. no framework, no backend, works offline.

![gwapa on desktop](docs/screenshots/home.png)

---

## **──★ ˙🧷 ̟   features !**

- **grades:** records per semester, cumulative GWA, honors range, and the average you still need
- **finals calculator:** what you need on the rest of your finals to reach your goal
- **honors planner:** what-if grades, GWA trend and honors reminders
- **study space:** teacup pomodoro, to-dos with scrapbook exam tickets that count down, class schedule, flashcards with shuffle, scoring and a review list, a record player with six cozy sounds, sticker book
- **games:** sticker match, bunny's picnic, ribbon trail, tea party sudoku
- **yours:** change colors and background, install it, export and import backups

---

## **──★ ˙🧷 ̟   peek inside !**

<table>
<tr>
<td width="33%" valign="top"><img src="docs/screenshots/records.png" alt="records"><br><b>records</b> <code>🎀</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/calculator.png" alt="finals calculator"><br><b>finals calculator</b> <code>🌷</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/honors.png" alt="honors planner"><br><b>honors planner</b> <code>🏵️</code></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/screenshots/todo.png" alt="to-dos and exam ticket"><br><b>exam ticket</b> <code>🍒</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/sounds.png" alt="record player"><br><b>record player</b> <code>🐰</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/play.png" alt="games"><br><b>tea party sudoku</b> <code>🧸</code></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/screenshots/timer.png" alt="teacup pomodoro"><br><b>teacup pomodoro</b> <code>🫖</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/schedule.png" alt="class schedule"><br><b>class schedule</b> <code>🗓️</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/flashcards.png" alt="flashcards"><br><b>flashcards</b> <code>💌</code></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/screenshots/stickers.png" alt="sticker book"><br><b>sticker book</b> <code>🌼</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/match.png" alt="sticker match"><br><b>sticker match</b> <code>🍓</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/picnic.png" alt="bunny's picnic"><br><b>bunny's picnic</b> <code>🧺</code></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/screenshots/ribbon.png" alt="ribbon trail"><br><b>ribbon trail</b> <code>🎀</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/colors.png" alt="color and background picker"><br><b>make it yours</b> <code>🎨</code></td>
<td width="33%" valign="top"><img src="docs/screenshots/backup.png" alt="backup screen"><br><b>backup</b> <code>✉️</code></td>
</tr>
</table>

every subject and grade in these pictures is made up `꒰｡•ᴗ•｡꒱`

---

## **──★ ˙🧷 ̟   tech stack !**

<p align="left">
    <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/typescript/typescript-original.svg" alt="TypeScript" width="60"/>
    <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/vitejs/vitejs-original.svg" alt="Vite" width="60"/>
    <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/css3/css3-original.svg" alt="CSS" width="60"/>
    <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/vitest/vitest-original.svg" alt="Vitest" width="60"/>
</p>

---

## **──★ ˙🧷 ̟   your data !**

gwapa **starts empty**. everything stays in your browser and nothing is uploaded.

- add grades under **Records**, or import a file: see **[importing your grades](docs/IMPORTING.md)**
- just looking? import the made-up **[sample backup](docs/sample-backup.json)**
- clearing site data erases everything, so export a backup often

---

## **──★ ˙🧷 ̟   grading rules !**

- scale `1.0` to `5.0`, where `5.0` is highest and `3.0` passes
- GWA = `sum(final × units) / sum(units)`, skipping excluded (NSTP) and ungraded subjects
- default final grade = 50% midterm + 15% formative + 15% prefinal exam + 20% final exam
- default midterm grade = 40% formative + 25% prelim exam + 35% midterm exam (weights are editable)
- an official midterm grade overrides an estimate from scores
- percent scores convert linearly (0% = 1.0, passing % = 3.0, 100% = 5.0). this is an **estimate**, not a school rule

---

## **──★ ˙🧷 ̟   getting started !**

```bash
git clone https://github.com/nsfw-syntaxia/GWApa.git
cd GWApa
npm install
npm run dev
```

open **http://localhost:5173/GWApa/**

`npm test` runs the tests and `npm run build` makes the production build. pushing to `main` deploys to GitHub Pages (set **Settings → Pages → Source** to **GitHub Actions** once).

---

## **──★ ˙🧷 ̟   developer !**

**[nsfw-syntaxia](https://github.com/nsfw-syntaxia)** `૮₍´˶• . • ⑅ ₎ა`
