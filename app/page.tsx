"use client";

import { type FormEvent, type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";

const destinations = [
  {
    city: "Kyoto",
    country: "Japan",
    note: "Quiet mornings, another world",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1100&q=85",
    price: "$640",
    tag: "CULTURE",
  },
  {
    city: "Lisbon",
    country: "Portugal",
    note: "Take the long way to the sea",
    image:
      "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1100&q=85",
    price: "$520",
    tag: "CITY BREAK",
  },
  {
    city: "Bali",
    country: "Indonesia",
    note: "A little further from everything",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1100&q=85",
    price: "$780",
    tag: "SLOW TRAVEL",
  },
];

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function PlaneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none">
      <path
        d="m25.4 3.2-7.5 21.3-4.1-9-9-4.1 20.6-8.2ZM13.8 15.2l5.1-5.1"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.45"
      />
    </svg>
  );
}

function WelcomeIntro({ onFinish }: { onFinish: () => void }) {
  return (
    <div className="welcome" role="dialog" aria-label="Welcome to Majnu Travels">
      <div className="welcome-grain" />
      <div className="welcome-content">
        <div className="welcome-mark"><PlaneIcon /></div>
        <p className="eyebrow welcome-eyebrow">A little further, a little freer</p>
        <h1>Majnu <span>Travels</span></h1>
        <div className="welcome-route" aria-hidden="true">
          <span />
          <i><PlaneIcon /></i>
          <span />
        </div>
        <p className="welcome-caption">Your next story starts here.</p>
      </div>
      <div className="welcome-bottom">
        <span>MAJNU TRAVELS</span>
        <button type="button" onClick={onFinish}>Skip intro <ArrowIcon /></button>
      </div>
      <div className="welcome-progress" />
    </div>
  );
}

type Snowflake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  windFactor: number;
  phase: number;
  opacity: number;
};

type WindStreak = {
  x: number;
  y: number;
  length: number;
  speed: number;
};

type WindRibbon = {
  startAt: number;
  duration: number;
  direction: number;
  y: number;
  amplitude: number;
  phase: number;
  length: number;
  opacity: number;
};

function randomBetween(minimum: number, maximum: number) {
  return minimum + Math.random() * (maximum - minimum);
}

function SnowEffect() {
  const snowfallRef = useRef<HTMLCanvasElement>(null);
  const groundRef = useRef<HTMLCanvasElement>(null);
  const snowPile = useRef<number[]>([]);
  const drawGroundRef = useRef<() => void>(() => {});
  const dragging = useRef(false);
  const dragged = useRef(false);

  useEffect(() => {
    const snowfallCanvas = snowfallRef.current;
    const groundCanvas = groundRef.current;
    const page = snowfallCanvas?.parentElement;
    const snowfallContext = snowfallCanvas?.getContext("2d");
    const groundContext = groundCanvas?.getContext("2d");

    if (!snowfallCanvas || !groundCanvas || !page || !snowfallContext || !groundContext) {
      console.error("Snow effect could not start because a canvas or its 2D context is unavailable.");
      return;
    }

    const canvas = snowfallCanvas;
    const ground = groundCanvas;
    const main = page;
    const snowContext = snowfallContext;
    const pileContext = groundContext;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scale = Math.min(window.devicePixelRatio || 1, 1.25);
    const flakes: Snowflake[] = [];
    let viewWidth = 0;
    let viewHeight = 0;
    let pageWidth = 0;
    let frame = 0;
    let lastFrame = 0;
    let windStrength = 0;
    let gustDirection = 1;
    let nextGustDirection = Math.random() < .5 ? -1 : 1;
    let gustMagnitude = 0;
    let gustEndsAt = 0;
    let nextGustAt = performance.now() + randomBetween(2800, 6200);

    function drawGround() {
      const height = 52;
      pileContext.clearRect(0, 0, pageWidth, height);
      const pile = snowPile.current;
      if (pile.length === 0 || !pile.some((amount) => amount > 0)) return;

      const binWidth = pageWidth / pile.length;
      pileContext.beginPath();
      pileContext.moveTo(0, height);
      pileContext.lineTo(0, height - pile[0]);
      for (let index = 1; index < pile.length; index += 1) {
        const x = index * binWidth;
        const midpoint = x - binWidth / 2;
        const average = (pile[index - 1] + pile[index]) / 2;
        pileContext.quadraticCurveTo(midpoint, height - pile[index - 1], x, height - average);
      }
      pileContext.lineTo(pageWidth, height);
      pileContext.closePath();

      const gradient = pileContext.createLinearGradient(0, 8, 0, height);
      gradient.addColorStop(0, "rgba(244, 248, 249, .88)");
      gradient.addColorStop(1, "rgba(190, 207, 213, .64)");
      pileContext.fillStyle = gradient;
      pileContext.shadowColor = "rgba(239, 247, 250, .55)";
      pileContext.shadowBlur = 12;
      pileContext.fill();
      pileContext.shadowBlur = 0;
      pileContext.strokeStyle = "rgba(255, 255, 255, .72)";
      pileContext.lineWidth = 1;
      pileContext.stroke();
    }
    drawGroundRef.current = drawGround;

    function resize() {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const nextPageWidth = main.scrollWidth;
      const oldPageWidth = pageWidth;
      const oldViewWidth = viewWidth;
      viewWidth = nextWidth;
      viewHeight = nextHeight;
      pageWidth = nextPageWidth;

      canvas.width = Math.ceil(viewWidth * scale);
      canvas.height = Math.ceil(viewHeight * scale);
      snowContext.setTransform(scale, 0, 0, scale, 0, 0);

      const oldPile = snowPile.current;
      const nextPile = new Array(Math.max(1, Math.ceil(pageWidth / 7))).fill(0);
      if (oldPile.length > 0 && oldPageWidth > 0) {
        oldPile.forEach((amount, index) => {
          const oldX = ((index + 0.5) / oldPile.length) * oldPageWidth;
          const newIndex = Math.min(nextPile.length - 1, Math.floor((oldX / pageWidth) * nextPile.length));
          nextPile[newIndex] = amount;
        });
      } else if (reducedMotion) {
        nextPile.fill(5);
      }
      snowPile.current = nextPile;

      ground.width = Math.ceil(pageWidth * scale);
      ground.height = Math.ceil(52 * scale);
      ground.style.width = `${pageWidth}px`;
      ground.style.height = "52px";
      pileContext.setTransform(scale, 0, 0, scale, 0, 0);

      flakes.forEach((flake) => {
        flake.x = (flake.x / Math.max(oldViewWidth, 1)) * viewWidth;
        flake.y = Math.min(flake.y, viewHeight);
      });
      drawGround();
    }

    resize();
    for (let index = 0; index < 58; index += 1) {
      flakes.push({
        x: Math.random() * viewWidth,
        y: Math.random() * viewHeight,
        radius: .7 + Math.random() * 1.5,
        speed: .65 + Math.random() * 1.15,
        drift: -.22 + Math.random() * .44,
        windFactor: .55 + Math.random() * .8,
        phase: Math.random() * Math.PI * 2,
        opacity: .2 + Math.random() * .43,
      });
    }
    const windStreaks: WindStreak[] = Array.from({ length: 9 }, () => ({
      x: Math.random() * viewWidth,
      y: Math.random() * viewHeight,
      length: 24 + Math.random() * 42,
      speed: 3 + Math.random() * 4,
    }));
    const windRibbons: WindRibbon[] = [];

    function animate(timestamp: number) {
      const delta = lastFrame === 0 ? 1 : Math.min((timestamp - lastFrame) / 16.67, 2);
      lastFrame = timestamp;

      if (gustEndsAt === 0 && timestamp >= nextGustAt) {
        gustDirection = nextGustDirection;
        nextGustDirection *= -1;
        gustMagnitude = .9 + Math.random() * .7;
        gustEndsAt = timestamp + randomBetween(1700, 3100);
        for (let index = 0; index < 3; index += 1) {
          windRibbons.push({
            startAt: timestamp + index * 190,
            duration: randomBetween(1700, 2500),
            direction: gustDirection,
            y: randomBetween(viewHeight * .18, viewHeight * .8),
            amplitude: randomBetween(10, 28),
            phase: Math.random() * Math.PI * 2,
            length: randomBetween(viewWidth * .4, viewWidth * .78),
            opacity: randomBetween(.55, .9),
          });
        }
      } else if (gustEndsAt !== 0 && timestamp >= gustEndsAt) {
        gustEndsAt = 0;
        nextGustAt = timestamp + randomBetween(6200, 11600);
      }

      const targetWind = gustEndsAt > timestamp ? gustDirection * gustMagnitude : 0;
      windStrength += (targetWind - windStrength) * Math.min(1, .035 * delta);

      snowContext.clearRect(0, 0, viewWidth, viewHeight);

      if (Math.abs(windStrength) > .16) {
        const direction = Math.sign(windStrength);
        snowContext.lineWidth = .85;
        snowContext.strokeStyle = `rgba(222, 235, 239, ${Math.min(.24, Math.abs(windStrength) * .16)})`;
        windStreaks.forEach((streak) => {
          streak.x += direction * streak.speed * Math.abs(windStrength) * delta;
          if (direction > 0 && streak.x - streak.length > viewWidth) {
            streak.x = -streak.length;
            streak.y = Math.random() * viewHeight;
          } else if (direction < 0 && streak.x + streak.length < 0) {
            streak.x = viewWidth + streak.length;
            streak.y = Math.random() * viewHeight;
          }
          snowContext.beginPath();
          snowContext.moveTo(streak.x, streak.y);
          snowContext.lineTo(streak.x - direction * streak.length, streak.y + .5);
          snowContext.stroke();
        });
      }

      for (let index = windRibbons.length - 1; index >= 0; index -= 1) {
        const ribbon = windRibbons[index];
        const progress = (timestamp - ribbon.startAt) / ribbon.duration;
        if (progress < 0) continue;
        if (progress >= 1) {
          windRibbons.splice(index, 1);
          continue;
        }

        const direction = ribbon.direction;
        const head = direction > 0
          ? -ribbon.length + progress * (viewWidth + ribbon.length * 2)
          : viewWidth + ribbon.length - progress * (viewWidth + ribbon.length * 2);
        const tail = head - direction * ribbon.length;
        const envelope = Math.sin(progress * Math.PI) * ribbon.opacity;
        const wave = progress * Math.PI * 3 + ribbon.phase;
        const startY = ribbon.y + Math.sin(wave) * ribbon.amplitude;
        const endY = ribbon.y + Math.sin(wave + 1.8) * ribbon.amplitude;
        const gradient = snowContext.createLinearGradient(tail, startY, head, endY);
        gradient.addColorStop(0, "rgba(201, 231, 244, 0)");
        gradient.addColorStop(.28, `rgba(205, 231, 243, ${envelope * .42})`);
        gradient.addColorStop(.58, `rgba(242, 250, 255, ${envelope * .82})`);
        gradient.addColorStop(1, "rgba(201, 231, 244, 0)");

        snowContext.beginPath();
        snowContext.moveTo(tail, startY);
        snowContext.bezierCurveTo(
          tail + direction * ribbon.length * .32,
          ribbon.y - ribbon.amplitude * 1.5,
          tail + direction * ribbon.length * .72,
          ribbon.y + ribbon.amplitude * 1.6,
          head,
          endY,
        );
        snowContext.strokeStyle = gradient;
        snowContext.lineWidth = 2.4;
        snowContext.shadowColor = `rgba(202, 231, 245, ${envelope * .7})`;
        snowContext.shadowBlur = 13;
        snowContext.stroke();
        snowContext.shadowBlur = 0;

        snowContext.beginPath();
        snowContext.moveTo(tail, startY - 5);
        snowContext.bezierCurveTo(
          tail + direction * ribbon.length * .35,
          ribbon.y - ribbon.amplitude * 1.8 - 5,
          tail + direction * ribbon.length * .7,
          ribbon.y + ribbon.amplitude * 1.2 - 5,
          head,
          endY - 5,
        );
        snowContext.strokeStyle = `rgba(223, 240, 248, ${envelope * .3})`;
        snowContext.lineWidth = .8;
        snowContext.stroke();
      }

      flakes.forEach((flake) => {
        flake.y += flake.speed * delta;
        flake.x += (flake.drift + Math.sin(timestamp / 1500 + flake.phase) * .18 + windStrength * flake.windFactor) * delta;

        if (flake.x < -4) flake.x = viewWidth + 4;
        if (flake.x > viewWidth + 4) flake.x = -4;
        if (flake.y + flake.radius >= viewHeight) {
          const index = Math.max(0, Math.min(snowPile.current.length - 1, Math.floor((flake.x / pageWidth) * snowPile.current.length)));
          snowPile.current[index] = Math.min(30, snowPile.current[index] + flake.radius * .32);
          flake.y = -Math.random() * Math.min(viewHeight, 180);
          drawGround();
        }

        snowContext.beginPath();
        snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        snowContext.fillStyle = `rgba(245, 249, 250, ${flake.opacity})`;
        snowContext.fill();
      });

      frame = window.requestAnimationFrame(animate);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(main);
    window.addEventListener("resize", resize);
    if (!reducedMotion) frame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  function startWiping(event: ReactPointerEvent<HTMLButtonElement>) {
    dragging.current = true;
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function continueWiping(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging.current) return;
    dragged.current = true;
    const page = snowfallRef.current?.parentElement;
    if (!page || snowPile.current.length === 0) return;

    const pageWidth = page.scrollWidth;
    const pile = snowPile.current;
    const x = event.clientX - page.getBoundingClientRect().left;
    const binWidth = pageWidth / pile.length;
    const center = Math.floor(x / binWidth);

    for (let offset = -8; offset <= 8; offset += 1) {
      const index = center + offset;
      if (index < 0 || index >= pile.length) continue;
      pile[index] = Math.max(0, pile[index] - (1 - Math.abs(offset) / 9) * 18);
    }
    drawGroundRef.current();
  }

  function stopWiping() {
    dragging.current = false;
    window.setTimeout(() => { dragged.current = false; }, 0);
  }

  function clearSnow() {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    snowPile.current.fill(0);
    drawGroundRef.current();
  }

  return (
    <>
      <canvas className="snowfall-canvas" ref={snowfallRef} aria-hidden="true" />
      <canvas className="snow-ground" ref={groundRef} aria-hidden="true" />
      <button
        className="snow-wipe-zone"
        type="button"
        aria-label="Drag to sweep away the accumulated snow, or press to clear it"
        onPointerDown={startWiping}
        onPointerMove={continueWiping}
        onPointerUp={stopWiping}
        onPointerCancel={stopWiping}
        onClick={clearSnow}
      />
    </>
  );
}

export default function Home() {
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [travellerMenuOpen, setTravellerMenuOpen] = useState(false);
  const [travellers, setTravellers] = useState(2);
  const [origin, setOrigin] = useState("New York");
  const [destination, setDestination] = useState("Anywhere");
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setWelcomeOpen(false), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const revealElements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    document.documentElement.classList.add("motion-ready");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      revealElements.forEach((element) => element.classList.add("is-revealed"));
      return () => document.documentElement.classList.remove("motion-ready");
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    revealElements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("motion-ready");
    };
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmation(`Your ${origin} → ${destination} search is ready. Let’s find your flight.`);
  }

  function trackCardPointer(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pointer-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
  }

  function resetCardPointer(event: ReactPointerEvent<HTMLButtonElement>) {
    event.currentTarget.style.removeProperty("--pointer-x");
    event.currentTarget.style.removeProperty("--pointer-y");
  }

  function chooseDestination(city: string) {
    setDestination(city);
    document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main>
      <SnowEffect />
      {welcomeOpen && <WelcomeIntro onFinish={() => setWelcomeOpen(false)} />}

      <header className="site-header">
        <a className="brand" href="#home" aria-label="Majnu Travels home">
          <span className="brand-mark"><PlaneIcon /></span>
          <span className="brand-name">majnu<span>travels</span></span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span /><span />
        </button>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <a href="#destinations" onClick={() => setMenuOpen(false)}>Destinations</a>
          <a href="#our-way" onClick={() => setMenuOpen(false)}>Our way</a>
          <a href="#journal" onClick={() => setMenuOpen(false)}>The journal</a>
          <a className="nav-cta" href="#plan" onClick={() => setMenuOpen(false)}>
            Plan a trip <ArrowIcon diagonal />
          </a>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-image" />
        <div className="hero-shade" />
        <svg className="hero-flight-path" viewBox="0 0 240 120" fill="none" aria-hidden="true">
          <path className="flight-path" d="M8 104C55 25 123 26 222 15" />
          <circle className="flight-node" cx="222" cy="15" r="3" />
        </svg>
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><span /> THE WORLD, A LITTLE CLOSER</p>
          <h1>Somewhere<br />is calling<span>.</span></h1>
          <p className="hero-description">
            Flights that take you beyond the itinerary.<br className="desktop-break" />
            Journeys that feel like they were made for you.
          </p>
          <a className="hero-link" href="#plan">Find your somewhere <ArrowIcon /></a>
        </div>
        <div className="hero-aside">
          <span>01 / 03</span>
          <i />
          <span>THE OPEN ROAD</span>
        </div>
        <div className="hero-bottom">
          <span>35° 41&apos; 22.2&quot; N &nbsp; 139° 41&apos; 30.1&quot; E</span>
          <span>YOUR NEXT CHAPTER, OUT THERE</span>
        </div>
        <div className="hero-stamp" aria-label="Go a little further">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <defs><path id="stamp-circle" d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0" /></defs>
            <text><textPath href="#stamp-circle">GO A LITTLE FURTHER · GO A LITTLE FURTHER · </textPath></text>
          </svg>
          <span><PlaneIcon /></span>
        </div>
      </section>

      <section className="search-section" id="plan" aria-label="Search for a flight" data-reveal="up">
        <div className="search-heading">
          <div>
            <p className="eyebrow">THE FIRST STEP</p>
            <h2>Where to next?</h2>
          </div>
          <span className="search-note">One way there. A thousand ways back.</span>
        </div>
        <form className="search-form" onSubmit={handleSearch}>
          <label className="search-field">
            <span className="field-label">FROM</span>
            <span className="field-value">
              <span className="field-pin" aria-hidden="true">⌖</span>
              <input aria-label="Departure city" value={origin} onChange={(event) => setOrigin(event.target.value)} />
            </span>
          </label>
          <div className="field-divider"><span>→</span></div>
          <label className="search-field">
            <span className="field-label">TO</span>
            <span className="field-value">
              <span className="field-pin" aria-hidden="true">⌖</span>
              <input aria-label="Destination city" value={destination} onChange={(event) => setDestination(event.target.value)} />
            </span>
          </label>
          <label className="search-field date-field">
            <span className="field-label">WHEN</span>
            <span className="field-value">
              <span className="field-pin calendar-icon" aria-hidden="true">▦</span>
              <input aria-label="Departure date" type="date" required />
            </span>
          </label>
          <div className="search-field travellers-field">
            <span className="field-label">WHO&apos;S GOING?</span>
            <button
              className="traveller-trigger"
              type="button"
              aria-expanded={travellerMenuOpen}
              onClick={() => setTravellerMenuOpen(!travellerMenuOpen)}
            >
              <span><span className="field-pin" aria-hidden="true">♙</span>{travellers} travellers</span>
              <span className="tiny-chevron">⌄</span>
            </button>
            {travellerMenuOpen && (
              <div className="traveller-popover">
                <span>Travellers</span>
                <div>
                  <button type="button" aria-label="Remove a traveller" disabled={travellers <= 1} onClick={() => setTravellers(Math.max(1, travellers - 1))}>−</button>
                  <strong>{travellers}</strong>
                  <button type="button" aria-label="Add a traveller" onClick={() => setTravellers(Math.min(9, travellers + 1))}>+</button>
                </div>
              </div>
            )}
          </div>
          <button className="search-button" type="submit" aria-label="Search flights"><ArrowIcon /></button>
        </form>
        <div className="search-foot">
          <span><i /> Thoughtful trips, no guesswork.</span>
          <button type="button" onClick={() => { setOrigin("New York"); setDestination("Anywhere"); setConfirmation(""); }}>
            Reset search <span>↺</span>
          </button>
        </div>
        {confirmation && <p className="confirmation" role="status">{confirmation}</p>}
      </section>

      <section className="destinations section-wrap" id="destinations">
        <div className="section-heading" data-reveal="up">
          <div>
            <p className="eyebrow">A FEW PLACES TO BEGIN</p>
            <h2>Not all who wander<br className="desktop-break" /> need a plan.</h2>
          </div>
          <a className="text-link" href="#plan">Explore all destinations <ArrowIcon /></a>
        </div>
        <div className="destination-grid">
          {destinations.map((place, index) => (
            <button
              className={`destination-card destination-card-${index + 1}`}
              key={place.city}
              style={{ backgroundImage: `linear-gradient(180deg, transparent 38%, rgba(12, 24, 25, .75) 100%), url("${place.image}")` }}
              type="button"
              data-reveal="up"
              onPointerMove={trackCardPointer}
              onPointerLeave={resetCardPointer}
              onClick={() => chooseDestination(place.city)}
              aria-label={`Explore ${place.city}, ${place.country}, flights from ${place.price}`}
            >
              <span className="destination-tag">{place.tag}</span>
              <span className="destination-arrow"><ArrowIcon diagonal /></span>
              <span className="destination-content">
                <span className="destination-country">{place.country}</span>
                <span className="destination-city">{place.city}</span>
                <span className="destination-note">{place.note}</span>
              </span>
              <span className="destination-price">Flights from <strong>{place.price}</strong></span>
            </button>
          ))}
        </div>
      </section>

      <section className="our-way" id="our-way">
        <div className="our-way-image" role="img" aria-label="A quiet mountain road disappearing into the hills" data-reveal="left" />
        <div className="our-way-copy" data-reveal="up">
          <p className="eyebrow">TRAVEL, WITH A LITTLE MORE FEELING</p>
          <h2>Less chasing.<br />More <em>being there.</em></h2>
          <p className="our-way-description">
            The best parts of a trip rarely make it onto a checklist. We make the getting-there feel just as good as the being-there—with better fares, thoughtful details, and room for the unexpected.
          </p>
          <a className="text-link" href="#journal">A little about us <ArrowIcon /></a>
          <div className="way-stat">
            <strong>47<span>+</span></strong>
            <span>countries, and counting<br />with our travellers</span>
          </div>
        </div>
      </section>

      <section className="journal section-wrap" id="journal">
        <div className="journal-line" />
        <div className="journal-copy" data-reveal="up">
          <p className="eyebrow">A NOTE FROM THE JOURNAL</p>
          <h2>Take the scenic<br />route. Always.</h2>
        </div>
        <p className="journal-quote" data-reveal="up">
          “We went without much of a plan and came back with stories we still tell at dinner.”
          <span>— Anika &amp; Dev, somewhere in Portugal</span>
        </p>
        <a className="journal-link" href="#destinations" aria-label="Read the travel journal" data-reveal="up"><ArrowIcon diagonal /></a>
      </section>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark"><PlaneIcon /></span>
          <span className="brand-name">majnu<span>travels</span></span>
        </a>
        <p>Go where you feel most like yourself.</p>
        <div className="footer-meta">
          <span>© 2025 MAJNU TRAVELS</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}
