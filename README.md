# Testimonial Wheel Spin

A scroll-driven testimonial wheel built with React and GSAP. The page pins in place, and scrolling turns a wheel of names. Each name that reaches the front lights up with its portrait, and that person's quote fades in beside it. Click any name to spin straight to it.

**Live demo:** https://wonjyou.github.io/testimonial-wheel-spin/

![Desktop: scrolling turns the wheel and clicking a name jumps to it](docs/demo-desktop.gif)

<img src="docs/demo-mobile.gif" alt="Mobile: compact wheel with the quote below" width="280" />

## How it works

- **Scroll-jacking.** A GSAP ScrollTrigger pins the section and maps scroll distance to the wheel's position, one name per ~60% of the viewport height. Scrubbing smooths the motion, and snapping always settles on a name.
- **Mouse wheel and trackpad.** Each wheel gesture turns the wheel exactly one name. Trackpad momentum can't skip ahead, and a mouse wheel spun continuously steps about once a second. At the first and last names the wheel lets go, so the page scrolls on as normal. On touch screens, drag the wheel itself: names follow your finger, a flick carries on with its momentum and it always settles on a name. Tapping a name still jumps to it.
- **The wheel.** Names sit on a circle whose center is off-screen to the left, so they ride its right edge. Each frame places them for a fractional position, which makes the turn continuous rather than stepping from name to name.
- **Active vs. resting.** Only the active name is Warm Sand with its portrait. Every other name rests in Dark Gray with a small dot. As a name reaches the front, its dot grows into a full circle and the portrait is revealed inside it, and it shrinks back as the name moves on.
- **Progress ring.** The thin circle fills from 12 o'clock to 6 o'clock as you move through the list.
- **Hover.** Pointing at a name, or focusing it with the keyboard, leans the row forward along the wheel, warms a gray name toward sand and swells its dot. Lit names zoom their portrait slightly.
- **Click to jump.** Clicking a name scrolls the page to that name's position, so the wheel, the scroll position and the quote stay in sync. Keyboard users can tab through every name, including ones turned off-screen.
- **Keyboard shortcuts.** While the wheel is on screen:

  | Key | Action |
  | --- | --- |
  | `↓` `PageDown` `Space` `J` | Next testimonial |
  | `↑` `PageUp` `Shift+Space` `K` | Previous testimonial |
  | `Home` / `End` | First / last testimonial |
  | `Tab` | Move focus name by name; the wheel follows |

- **Quote transition.** Each new quote lifts in out of a soft blur.
- **Reduced motion.** With `prefers-reduced-motion`, scrubbing has no lag, jumps are instant and quotes only fade.

## Layouts

| Layout | When | What changes |
| --- | --- | --- |
| Desktop | Landscape, 640px wide and up | Follows the Figma comp: side nav, large names on the left arc, quote on the right. Everything scales from the 1920×1080 artboard, and the quote grows faster on big screens (22px at 1920 wide, about 31px at 2560). |
| Mobile | Portrait screens | Top bar with the menu, label and "Let's connect". A compact wheel with a gentler curve sits in the upper part, and the quote below it. Names scale with the screen, and the quote's type steps down from 18px to 14px to fit its panel. |

Quotes that still don't fit scroll inside their panel, with a fade at the bottom edge when there's more. On shorter desktop screens the nav's section list hides so it doesn't run into the "Let's connect" tab.

## Tech stack

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + TypeScript
- [GSAP](https://gsap.com/) with ScrollTrigger and ScrollToPlugin (`@gsap/react` for cleanup)
- [Tailwind CSS](https://tailwindcss.com/)

## Getting started

Requires Node.js 18+.

```sh
git clone https://github.com/wonjyou/testimonial-wheel-spin.git
cd testimonial-wheel-spin
npm install
npm run dev
```

The dev server runs at http://localhost:8080.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── components/TestimonialWheel.tsx   # Layout, wheel geometry, GSAP scroll + click logic
├── data/testimonials.ts              # Names, portraits and quotes
├── assets/testimonials/              # Portraits and icons exported from Figma
├── assets/fonts/                     # Plus Jakarta Sans (self-hosted)
└── index.css                         # Palette tokens and font faces
```

## Customizing

**Testimonials.** Edit `src/data/testimonials.ts`. The quotes and portraits come from the testimonials on the WJY Studios site. Rob Stone's is shortened to six of its original sentences, word for word. The wheel adapts to any number of entries, and people without an `avatar` get a monogram.

**Wheel geometry.** `measure()` in `TestimonialWheel.tsx` holds every size for both layouts: radius, spacing between names, font size, fade range and quote position.

**Scroll feel.** In the `useGSAP` block, `end` sets how much scrolling each name takes, `scrub` sets the smoothing lag and `snap` sets how it settles.

**Colors and type.** The Figma palette (Almost-Black, Warm Sand, Dark Gray, Coral Red, Sunset Orange, Peach Cream) lives in `src/index.css` and is exposed to Tailwind as `ink`, `sand`, `graphite`, `coral`, `sunset` and `cream`. The Figma file uses Avantt, a commercial typeface. This repo uses the open-source Plus Jakarta Sans as a close stand-in, so the public build carries no font license. To use Avantt, add your licensed web font files and swap the `@font-face` rules.

**Links.** The "Let's connect" buttons point to `#`. Set their `href` in `SideNav` and `TopBar`.

## Deployment

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. The Vite `base` is set to `/testimonial-wheel-spin/` for production builds. If you fork or rename the repo, update it in `vite.config.ts`.
