import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { Observer } from "gsap/Observer";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { testimonials, type Testimonial } from "@/data/testimonials";
import menuIcon from "@/assets/testimonials/menu.svg";
import navLine from "@/assets/testimonials/nav-line.svg";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Observer, useGSAP);

const SAND = "#EADBC8";
const GRAPHITE = "#4E4E4E";
const COUNT = testimonials.length;

/** Wide = the Figma desktop composition. Stacked = the mobile/portrait layout. */
const WIDE_QUERY = "(min-width: 640px) and (min-aspect-ratio: 6/5)";

interface Geometry {
  wide: boolean;
  vw: number;
  vh: number;
  /** Wheel center. It sits off-screen to the left; names ride its right edge. */
  cx: number;
  cy: number;
  /** Radius names are placed on. */
  radius: number;
  /** Vertical distance between neighbouring names at rest. */
  step: number;
  font: number;
  marker: number;
  markerGap: number;
  dot: number;
  /** Radius of the drawn progress circle. */
  arcRadius: number;
  /** Names fade out between these distances (in items) from the active one. */
  fadeStart: number;
  fadeEnd: number;
  navWidth: number;
  showNavSections: boolean;
  label: { x: number; font: number; show: boolean };
  /** Opacity for names already passed. Desktop keeps them full, as in Figma. */
  pastOpacity: number;
  quote: { left: number; top: number; width: number; height?: number; font: number };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function measure(): Geometry {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const wide = window.matchMedia(WIDE_QUERY).matches;

  if (wide) {
    // Everything is authored at 1920x1080 in Figma and scales from there.
    const s = Math.min(vw / 1920, vh / 1080);
    const step = 108 * s;
    const radius = 532 * s;
    // The quote grows faster than the rest on big screens (22px at 1920, ~31px
    // at 2560) and its box widens with it, keeping a similar line length,
    // without reaching into the names (whose widest row ends near 1260 x s).
    const quoteFont = Math.max(16, 18 * s, 26 * s - 6) + (vw >= 1440 ? 2 : 0); // +2px on larger screens
    const quoteRight = Math.max(24, 48 * s);
    const quoteWidth = Math.max(300, Math.min(quoteFont * 24.3, vw - quoteRight - 1260 * s));
    return {
      wide,
      vw,
      vh,
      cx: -146 * s,
      cy: vh / 2,
      radius,
      step,
      font: 108 * s,
      marker: 76 * s,
      markerGap: 16 * s,
      dot: Math.max(6, 12 * s),
      arcRadius: 470 * s,
      fadeStart: Math.min(3.9, radius / step - 1),
      fadeEnd: Math.min(4.75, radius / step - 0.15),
      navWidth: Math.max(56, 72 * s),
      showNavSections: vh >= 820, // section list + CTA need ~800px of height
      label: {
        x: Math.max(92 * s, Math.max(56, 72 * s) + 16),
        font: Math.max(12, 16 * s),
        // Hide when scaling would push it into the names (short landscape screens).
        show: Math.max(92 * s, Math.max(56, 72 * s) + 16) + Math.max(12, 16 * s) * 7.5 < 386 * s - 12,
      },
      pastOpacity: 1,
      quote: {
        // Sits against the right edge, but on very wide screens it stays docked
        // beside the wheel (Figma spacing: ~200px past the widest name) instead
        // of drifting off and leaving a gulf of empty space.
        left: Math.min(vw - quoteRight - quoteWidth, 1460 * s),
        top: vh / 2,
        width: quoteWidth,
        font: quoteFont,
      },
    };
  }

  // Stacked: a compact wheel in the upper part of the screen, quote below it.
  // A gentler curve than desktop so names up and down the wheel stay on screen.
  const topBar = 56;
  // Names scale with the viewport, kept modest so the quote gets the room.
  const font = clamp(Math.min(vw * 0.084, vh * 0.04), 24, 40);
  const step = font * 1.22; // airier than desktop so the wheel reads as a list
  const radius = step * 6.5;
  const visible = 3.2; // items shown either side of the active one
  const cy = topBar + 12 + step * visible;
  const arcApex = 24;
  const namesApex = arcApex + font * 0.574; // Figma gap between circle and names
  const cx = namesApex - radius;
  const quoteTop = cy + step * visible + 20;
  return {
    wide,
    vw,
    vh,
    cx,
    cy,
    radius,
    step,
    font,
    marker: font * 0.74,
    markerGap: font * 0.2,
    dot: Math.max(6, font * 0.12),
    arcRadius: arcApex - cx,
    fadeStart: visible - 0.9,
    fadeEnd: visible - 0.1,
    navWidth: 0,
    showNavSections: false,
    label: { x: 0, font: 13, show: false },
    pastOpacity: 1,
    quote: {
      left: 24,
      top: quoteTop,
      width: Math.min(vw - 48, 560),
      height: vh - quoteTop - 24,
      font: 16,
    },
  };
}

/**
 * Upcoming names show a small gray dot. As a name reaches the front, the dot
 * grows into a full circle and the portrait is revealed inside it. The size,
 * position and reveal are driven by CSS variables (--t, --hover); see index.css.
 */
function Marker({ person, size, dot }: { person: Testimonial; size: number; dot: number }) {
  const initials = person.name
    .split(" ")
    .filter((p) => p.length > 1)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <span
      className="wheel-marker relative shrink-0"
      style={{ width: size, height: size, "--m": `${size}px`, "--dot": `${dot}px` } as CSSProperties}
      aria-hidden="true"
    >
      <span className="wheel-marker__disc absolute inset-0" />
      <span className="wheel-marker__photo absolute inset-0 overflow-hidden">
        {person.avatar ? (
          <img
            src={person.avatar}
            alt=""
            width={76}
            height={76}
            className="block h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <span
            className="flex h-full w-full items-center justify-center font-bold text-sand"
            style={{ fontSize: size * 0.32, letterSpacing: "-0.02em" }}
          >
            {initials}
          </span>
        )}
      </span>
    </span>
  );
}

function SideNav({ g }: { g: Geometry }) {
  return (
    <nav
      aria-label="Site"
      className="absolute inset-y-0 left-0 z-20 overflow-hidden border-r border-hairline bg-ink"
      style={{ width: g.navWidth }}
    >
      <img
        src={menuIcon}
        alt=""
        aria-hidden="true"
        width={28}
        height={11.5}
        className="absolute left-1/2 top-[35px] -translate-x-1/2"
      />

      {g.showNavSections && (
        <ol className="absolute left-0 right-0 top-[80px]" aria-hidden="true">
          <li className="relative flex h-[200px] items-center justify-center border-y border-hairline">
            <img
              src={navLine}
              alt=""
              width={200}
              height={1.5}
              className="absolute left-0 top-0 block origin-top-left rotate-90"
            />
            <span className="block rotate-90 whitespace-pre text-[16px] font-bold uppercase leading-[1.2] tracking-[-0.02em] text-sand">
              {"I.   Leading the way"}
            </span>
          </li>
          {["II.", "III.", "IV.", "V."].map((n) => (
            <li
              key={n}
              className="flex h-[82px] items-center justify-center border-b border-hairline"
            >
              <span className="block rotate-90 text-[16px] font-bold uppercase leading-[1.2] tracking-[-0.02em] text-graphite">
                {n}
              </span>
            </li>
          ))}
        </ol>
      )}

      <a
        href="#"
        className="group absolute bottom-0 left-0 right-0 flex h-[186px] items-center justify-center border-l border-hairline bg-sunset text-ink transition-colors duration-300 hover:bg-cream"
      >
        <span className="flex rotate-90 items-center gap-2 whitespace-nowrap text-[16px] font-bold uppercase leading-[1.2] tracking-[-0.02em]">
          Let’s connect
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={2.5}
          />
        </span>
      </a>
    </nav>
  );
}

function TopBar() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex h-14 items-stretch border-b border-hairline bg-ink">
      <span className="flex w-14 items-center justify-center border-r border-hairline" aria-hidden="true">
        <img src={menuIcon} alt="" width={28} height={11.5} />
      </span>
      <span className="flex flex-1 items-center px-4 text-[13px] font-bold uppercase leading-none tracking-[0.02em] text-coral" aria-hidden="true">
        Testimonials
      </span>
      <a
        href="#"
        className="flex items-center gap-1.5 bg-sunset px-4 text-[13px] font-bold uppercase leading-none tracking-[-0.01em] text-ink active:bg-cream"
      >
        Let’s connect
        <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
      </a>
    </header>
  );
}

export const TestimonialWheel = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const arcRef = useRef<SVGCircleElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);
  const quoteScrollRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const posRef = useRef(0);
  const activeRef = useRef(0);
  /** Index a key press or wheel step is heading to, so quick presses add up. */
  const pendingRef = useRef<number | null>(null);
  const firstQuote = useRef(true);

  const [g, setG] = useState<Geometry>(() => measure());
  const [active, setActive] = useState(0);
  const geoRef = useRef(g);
  geoRef.current = g;

  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // Place every name on the wheel for a fractional position (0 … COUNT-1).
  const render = useCallback((pos: number) => {
    posRef.current = pos;
    const geo = geoRef.current;

    rowRefs.current.forEach((row, i) => {
      if (!row) return;
      const off = i - pos;
      const dist = Math.abs(off);
      const dy = off * geo.step;
      const x = geo.cx + Math.sqrt(Math.max(0, geo.radius * geo.radius - dy * dy));
      const y = geo.cy + dy;
      const fade = clamp((dist - geo.fadeStart) / (geo.fadeEnd - geo.fadeStart), 0, 1);
      const unlit = clamp(dist, 0, 1); // only the active name is lit; the rest rest in gray

      row.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translateY(-50%)`;
      const past = clamp(-off, 0, 1);
      row.style.opacity = String((1 - fade) * (1 - past * (1 - geo.pastOpacity)));
      row.style.pointerEvents = fade > 0.6 ? "none" : "auto";

      // Color, dot-to-portrait reveal and hover all derive from these in CSS.
      row.style.setProperty("--unlit", unlit.toFixed(3));
      row.style.setProperty("--t", (1 - unlit).toFixed(3));
    });

    // Progress ring: sweeps from 12 o'clock, through the active name at 3 o'clock, to 6.
    const arc = arcRef.current;
    if (arc) {
      const c = 2 * Math.PI * geo.arcRadius;
      const p = COUNT > 1 ? pos / (COUNT - 1) : 1;
      arc.style.strokeDasharray = `${(c * 0.5 * p).toFixed(2)} ${c.toFixed(2)}`;
    }

    const idx = clamp(Math.round(pos), 0, COUNT - 1);
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
    if (pendingRef.current !== null && Math.abs(pos - pendingRef.current) < 0.02) pendingRef.current = null;
  }, []);

  // Re-measure on resize/orientation change. ScrollTrigger refreshes itself.
  useEffect(() => {
    const onResize = () => setG(measure());
    window.addEventListener("resize", onResize);
    const mq = window.matchMedia(WIDE_QUERY);
    mq.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onResize);
    };
  }, []);

  useLayoutEffect(() => {
    render(posRef.current);
  }, [g, render]);

  // Scroll-jack: pin the section and map scroll distance to wheel position.
  useGSAP(
    () => {
      const proxy = { pos: 0 };
      const steps = COUNT - 1;
      tweenRef.current = gsap.to(proxy, {
        pos: steps,
        ease: "none",
        onUpdate: () => render(proxy.pos),
        scrollTrigger: {
          trigger: sectionRef.current,
          pin: true,
          start: "top top",
          end: () => `+=${steps * window.innerHeight * 0.6}`,
          scrub: reducedMotion ? true : 0.7,
          snap: {
            snapTo: 1 / steps,
            inertia: false, // settle on the nearest name, never fling past several
            duration: { min: 0.25, max: 0.7 },
            delay: 0.08,
            ease: "power2.inOut",
          },
          invalidateOnRefresh: true,
        },
      });
    },
    { scope: sectionRef, dependencies: [render, reducedMotion] },
  );

  // Click a name: scroll the page to where that testimonial is active.
  const jumpTo = useCallback(
    (index: number) => {
      const st = tweenRef.current?.scrollTrigger;
      if (!st) return;
      pendingRef.current = index;
      const target = st.start + ((st.end - st.start) * index) / (COUNT - 1);
      const distance = Math.abs(index - posRef.current);
      gsap.to(window, {
        scrollTo: { y: target, autoKill: true, onAutoKill: () => (pendingRef.current = null) },
        duration: reducedMotion ? 0 : clamp(0.55 + distance * 0.12, 0.55, 1.4),
        ease: "power3.inOut",
        overwrite: true,
      });
    },
    [reducedMotion],
  );

  // Keyboard and mouse wheel step one name at a time while the wheel is pinned.
  // At either end they let go, so the page can keep scrolling past the section.

  const step = useCallback(
    (dir: number) => {
      const from = pendingRef.current ?? activeRef.current;
      const to = clamp(from + dir, 0, COUNT - 1);
      if (to === from) return false;
      pendingRef.current = to;
      jumpTo(to);
      return true;
    },
    [jumpTo],
  );

  useEffect(() => {
    const inWheel = () => {
      const st = tweenRef.current?.scrollTrigger;
      return !!st && window.scrollY >= st.start - 2 && window.scrollY <= st.end + 2;
    };
    // Can the quote panel under the pointer still scroll this way? Then let it.
    const quoteCanScroll = (target: EventTarget | null, dir: number) => {
      const panel = quoteScrollRef.current;
      if (!panel || !(target instanceof Node) || !panel.contains(target)) return false;
      return dir > 0
        ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1
        : panel.scrollTop > 0;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !inWheel()) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable='true']")) return;
      let dir = 0;
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
        case "j":
          dir = 1;
          break;
        case "ArrowUp":
        case "PageUp":
        case "k":
          dir = -1;
          break;
        case " ":
          dir = e.shiftKey ? -1 : 1;
          if (el?.closest("button, a")) return; // Space activates focused controls
          break;
        case "Home":
          dir = -COUNT;
          break;
        case "End":
          dir = COUNT;
          break;
        default:
          return;
      }
      if (step(dir)) e.preventDefault();
    };

    // Wheel gesture tracking: one name per gesture, without trackpad momentum
    // skipping ahead. A new step needs the last one to have had a moment, plus a
    // sign of a fresh push: a pause in events, or a delta that grows instead of
    // decaying. A mouse wheel spun continuously still steps about once a second.
    let lockedAt = -Infinity;
    let lastEventAt = -Infinity;
    let lastAbs = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !inWheel()) return;
      const dir = Math.sign(e.deltaY);
      if (!dir || quoteCanScroll(e.target, dir)) return;
      const from = pendingRef.current ?? activeRef.current;
      if (from + dir < 0 || from + dir > COUNT - 1) return; // release at the ends
      e.preventDefault();

      const now = performance.now();
      const abs = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : 1);
      const gap = now - lastEventAt;
      const sinceStep = now - lockedAt;
      const freshPush = gap > 180 || abs > lastAbs * 1.3 + 2;
      lastEventAt = now;
      lastAbs = abs;

      const ready = sinceStep > (reducedMotion ? 200 : 350) && (freshPush || (sinceStep > 900 && abs >= 50));
      if (!ready || abs < 4) return;
      lockedAt = now;
      step(dir);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [step, reducedMotion]);

  // Bring each new quote in: lift out of a soft blur.
  useLayoutEffect(() => {
    const el = quoteRef.current;
    if (!el) return;
    if (quoteScrollRef.current) quoteScrollRef.current.scrollTop = 0;
    if (firstQuote.current) {
      firstQuote.current = false;
      return;
    }
    if (reducedMotion) {
      gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, overwrite: true });
    } else {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 18, filter: "blur(8px)" },
        { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "expo.out", overwrite: true },
      );
    }
  }, [active, reducedMotion]);

  const current = testimonials[active];

  // Fit the quote to its panel. On the stacked layout the type steps down
  // (18px to 14px) until the quote fits; if it still doesn't, the panel scrolls
  // and fades at the bottom edge. Desktop keeps the Figma size.
  const blockquoteRef = useRef<HTMLQuoteElement>(null);
  const [quoteFit, setQuoteFit] = useState<{ font: number; overflows: boolean }>({
    font: g.quote.font,
    overflows: false,
  });
  useLayoutEffect(() => {
    const scroller = quoteScrollRef.current;
    const inner = quoteRef.current;
    const bq = blockquoteRef.current;
    if (!scroller || !inner || !bq) return;
    const panel = scroller.parentElement as HTMLElement;
    const fits = () => inner.offsetHeight <= panel.clientHeight;
    let font = g.quote.font;
    if (!g.wide) {
      font = 18;
      bq.style.fontSize = `${font}px`;
      while (!fits() && font > 14) {
        font -= 0.5;
        bq.style.fontSize = `${font}px`;
      }
    } else {
      bq.style.fontSize = `${font}px`;
    }
    setQuoteFit({ font, overflows: !fits() });
  }, [active, g]);
  const quoteOverflows = quoteFit.overflows;

  // Touch: drag the wheel directly. The finger moves the names 1:1, a flick
  // carries on by its momentum, and it always settles on a name. Taps on names
  // still work. The page scroll stays the source of truth, so scrolling,
  // keys and dragging never disagree.
  const dragZoneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (g.wide || !sectionRef.current) return;
    let startPos = 0;
    let lastPos = 0;
    const toScroll = (pos: number) => {
      const st = tweenRef.current?.scrollTrigger;
      if (!st) return;
      window.scrollTo(0, st.start + ((st.end - st.start) * pos) / (COUNT - 1));
      ScrollTrigger.update();
      st.getTween()?.progress(1); // skip the scrub lag: follow the finger exactly
    };
    let dragging = false;
    const obs = Observer.create({
      target: sectionRef.current,
      type: "touch,pointer",
      dragMinimum: 4,
      lockAxis: true,
      onPress: (self) => {
        // Mouse users scroll and click; dragging is for touch.
        const geo = geoRef.current;
        // Mouse users scroll and click; dragging is for touch, on the wheel area.
        dragging =
          (self.event as PointerEvent).pointerType !== "mouse" && self.startY! > 56 && self.startY! < geo.quote.top;
        if (!dragging) return;
        gsap.killTweensOf(window);
        startPos = lastPos = posRef.current;
      },
      onDrag: (self) => {
        if (!dragging) return;
        const geo = geoRef.current;
        const dy = self.y! - self.startY!;
        lastPos = clamp(startPos - dy / geo.step, 0, COUNT - 1);
        pendingRef.current = null;
        toScroll(lastPos);
      },
      onDragEnd: (self) => {
        if (!dragging) return;
        dragging = false;
        const geo = geoRef.current;
        const projected = lastPos - (self.velocityY * 0.18) / geo.step;
        jumpTo(clamp(Math.round(projected), 0, COUNT - 1));
      },
    });
    return () => obs.kill();
  }, [g.wide, jumpTo]);

  return (
    <main className="bg-ink text-sand">
      <section
        ref={sectionRef}
        aria-labelledby="testimonials-heading"
        className="relative h-[100svh] w-full overflow-hidden bg-ink"
      >
        <h1 id="testimonials-heading" className="sr-only">
          Testimonials
        </h1>

        {/* Progress circle, concentric with the wheel */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx={g.cx} cy={g.cy} r={g.arcRadius} fill="none" stroke={GRAPHITE} strokeWidth={1} />
          <circle
            ref={arcRef}
            cx={g.cx}
            cy={g.cy}
            r={g.arcRadius}
            fill="none"
            stroke={SAND}
            strokeWidth={1}
            transform={`rotate(-90 ${g.cx} ${g.cy})`}
            strokeDasharray={`0 ${2 * Math.PI * g.arcRadius}`}
          />
        </svg>

        {!g.wide && (
          <div
            ref={dragZoneRef}
            className="absolute inset-x-0 top-14 touch-none"
            style={{ height: g.quote.top - 56 - 8 }}
            aria-hidden="true"
          />
        )}

        {g.wide ? <SideNav g={g} /> : <TopBar />}

        {g.wide && g.label.show && (
          <p
            aria-hidden="true"
            className="absolute z-10 -translate-y-1/2 font-bold uppercase leading-[1.2] tracking-[-0.02em] text-coral"
            style={{ left: g.label.x, top: g.cy, fontSize: g.label.font }}
          >
            Testimonials
          </p>
        )}

        <ol className="pointer-events-none absolute inset-0" aria-label="Choose a testimonial">
          {testimonials.map((person, i) => (
            <li key={person.id}>
              <button
                ref={(el) => (rowRefs.current[i] = el)}
                type="button"
                onClick={() => jumpTo(i)}
                // Keyboard users can tab through every name, even ones turned off-screen.
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && jumpTo(i)}
                aria-current={active === i ? "true" : undefined}
                aria-controls="testimonial-quote"
                className={`wheel-name absolute left-0 top-0 flex items-center whitespace-nowrap rounded-sm text-left will-change-transform ${g.wide ? "" : "touch-none"}`}
                style={{ gap: g.markerGap }}
              >
                <span
                  className="wheel-name__label cap-trim font-bold tracking-[-0.04em]"
                  style={{ fontSize: g.font, "--font": `${g.font}px` } as CSSProperties}
                >
                  {person.name}
                </span>
                <Marker person={person} size={g.marker} dot={g.dot} />
              </button>
            </li>
          ))}
        </ol>

        <figure
          id="testimonial-quote"
          className="absolute z-10"
          style={
            g.wide
              ? {
                  left: g.quote.left,
                  top: g.quote.top,
                  width: g.quote.width,
                  maxHeight: g.vh - 96,
                  transform: "translateY(-50%)",
                  display: "flex",
                }
              : { left: g.quote.left, top: g.quote.top, width: g.quote.width, height: g.quote.height }
          }
        >
          {/* Long quotes scroll inside the panel; a fade at the bottom says there is more. */}
          <div
            ref={quoteScrollRef}
            className="quote-scroll max-h-full min-h-0 w-full overflow-y-auto"
            style={
              quoteOverflows
                ? {
                    paddingBottom: 40,
                    maskImage: "linear-gradient(to bottom, black calc(100% - 56px), transparent)",
                    WebkitMaskImage: "linear-gradient(to bottom, black calc(100% - 56px), transparent)",
                  }
                : undefined
            }
          >
            <div ref={quoteRef}>
              <blockquote
                ref={blockquoteRef}
                className="font-medium leading-[1.4] tracking-[-0.01em] text-sand [text-wrap:pretty]"
                style={{ fontSize: quoteFit.font }}
              >
                “{current.quote}”
              </blockquote>
              <figcaption className="sr-only">{current.name}</figcaption>
            </div>
          </div>
        </figure>
      </section>
    </main>
  );
};
