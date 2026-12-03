# Personal Portfolio Website

A professional portfolio website showcasing my skills, projects, and experience as a developer.

![Portfolio Preview](assets/myOwnImage.jpg)

## Overview

A fast, modern, single-page portfolio built with plain HTML, CSS and JavaScript — no frameworks, no CDNs, no build step.

## Features

- **Dark-first design with a light theme** — follows the system setting, remembers the visitor's choice, and animates the switch with the View Transitions API
- **Command menu** — press `⌘K` / `Ctrl+K` (or `/`) to jump to a section, switch theme, download the résumé or open social links
- **Bento-grid About section** with animated counters that are derived from the page (they update automatically when you add a project or post)
- **Filterable projects** (All, AI, Backend, Full stack, Java) with cursor-following spotlight cards
- **Writing section** linking to Medium articles
- **Contact form** powered by EmailJS, loaded only when someone starts typing
- **Mobile navigation**, scroll progress bar, reveal-on-scroll animations and a tech-stack marquee
- **Accessible and lightweight** — semantic HTML, keyboard support, skip link, `prefers-reduced-motion` support, self-hosted fonts and inline SVG icons

## Technologies Used

- **HTML5 / CSS3** — custom properties, CSS grid, `backdrop-filter`, `<dialog>` styling
- **Vanilla JavaScript** — IntersectionObserver, `<dialog>`, View Transitions API
- **Fonts** — Inter and JetBrains Mono, self-hosted under the SIL Open Font License (`assets/fonts`)
- **EmailJS** — contact form delivery

## Run locally

```
git clone https://github.com/ozgucdlg/Personal-Portfolio.git
cd Personal-Portfolio
python3 -m http.server 8080
```

Then open http://localhost:8080 (VS Code Live Server works too).

## Customizing

- **Projects:** copy an `<article class="card project">` block in `index.html` and set `data-tags` (`ai`, `backend`, `fullstack`, `java`) so the filters pick it up
- **Articles:** add an `<li>` to the `.post-list` in the Writing section
- **Résumé:** replace the PDF in `assets/images/profile/` and update its link in `index.html` and `js/main.js`
- **Hero rotating words:** edit the `words` array in `js/main.js`
- **Colors:** change `--accent-1`, `--accent-2` and `--accent-3` at the top of `css/style.css`

## Contact

Feel free to connect with me:

- **GitHub**: [ozgucdlg](https://github.com/ozgucdlg)
- **LinkedIn**: [Ozguc Dalga](https://www.linkedin.com/in/ozguc-dalga-702136322/)
- **Twitter**: [@dlgozguc](https://x.com/dlgozguc)

## License

This project is open source and available under the [MIT License](LICENSE). 