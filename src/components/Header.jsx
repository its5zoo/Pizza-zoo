import { useState, useEffect } from "react";
export default function Header({ count, open }) {
  const [expanded, toggle] = useState(false);
  const [scrolled, setScrolled] = useState(scrollY > 60);
  useEffect(() => {
    const controller = new AbortController(),
      opt = { signal: controller.signal };
    window.addEventListener("scroll", () => setScrolled(scrollY > 60), opt);
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") toggle(false);
      },
      opt,
    );
    document.addEventListener(
      "click",
      (e) => {
        if (!e.target.closest(".burger")) toggle(false);
      },
      opt,
    );
    return () => controller.abort();
  }, []);
  return (
    <header
      className={(expanded ? "open " : "") + (scrolled ? "scrolled" : "")}
    >
      <a href="#home" className="logo">
        <svg viewBox="0 0 50 50" aria-hidden="true">
          <path d="M5 15Q21 -2 45 12L29 46Q27 49 24 43L5 15Z" strokeWidth="3" />
          <path
            d="M3 18Q-1 16 3 11Q22 -6 46 8Q51 12 46 16Q25 4 3 18Z"
            fill="currentColor"
          />
          <circle cx="18" cy="20" r="2.3" fill="currentColor" />
          <circle cx="32" cy="19" r="2.3" fill="currentColor" />
          <path d="M21 25Q26 33 31 24M24 35l4 2" strokeWidth="3" />
        </svg>
        Pizza-Zoo
      </a>
      <nav>
        <a href="#menu">Our menu</a>
        <a href="#specials">Specials</a>
        <a href="#build">Build your own</a>
        <a href="#story">Our kitchen</a>
        <button data-act="track" onClick={() => open("track")}>
          Track order
        </button>
      </nav>
      <button
        className="pill cart"
        data-act="cart"
        onClick={() => open("cart")}
      >
        <svg>
          <use href="#bag" />
        </svg>
        Cart{" "}
        <b id="count" key={count}>
          {count}
        </b>
      </button>
      <button
        className="burger"
        aria-label="Toggle navigation"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
        data-act="nav"
      >
        <svg>
          <path d="M2 7h20M2 16h20" />
        </svg>
      </button>
    </header>
  );
}
