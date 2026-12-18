import { useState, useEffect } from "react";
import { menu, categories } from "../../shared/menu";
import { Photo, label } from "./Food";
export default function Menu({ detail }) {
  const [query, search] = useState(""),
    [type, setType] = useState(-1),
    [diet, setDiet] = useState("All");
  const list = menu.filter(
    (m) =>
      (type < 0 || m.type === type) &&
      (diet === "All" || diet === m.category) &&
      (m.name + " " + m.desc + " " + categories[m.type])
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
            e.target.animate([{ opacity: 0, translate: "0 30px" }, {}], {
              duration: 540,
              easing: "ease-out",
            });
          observer.unobserve(e.target);
        }
      }),
    );
    document
      .querySelectorAll("#results .dish")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [query, diet, type]);
  return (
    <section id="menu" className="pad">
      <div className="row">
        <div>
          <span className="script">The wild bunch</span>
          <h2>Our menu</h2>
        </div>
        <label className="search">
          <svg>
            <use href="#lens" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="Search dishes or ingredients"
            aria-label="Search menu"
          />
        </label>
      </div>

      <div id="types">
        {["All dishes", ...categories].map((name, i) => (
          <button
            key={name}
            data-act={"type:" + (i - 1)}
            aria-pressed={type === i - 1}
            onClick={() => setType(i - 1)}
          >
            {name}
          </button>
        ))}
      </div>
      <div id="filters">
        {["All", "Veg", "Non-veg"].map((v) => (
          <button
            key={v}
            data-act={"filter:" + v}
            aria-pressed={v === diet}
            onClick={() => setDiet(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <div id="results">
        {list.map((m) => (
          <button
            key={m.id}
            className="dish"
            data-act={"detail:" + m.id}
            onClick={() => detail(m.id)}
          >
            <Photo id={m.id} />
            <span>
              <small>{label(m)}</small>
              <strong>{m.name}</strong>
              <span className="taste">{m.desc}</span>
              <b>₹{m.price} &nbsp; +</b>
            </span>
          </button>
        ))}
        {!list.length && (
          <div>
            <p>No dishes match that combination.</p>
            <button
              className="pill dark"
              data-act="clear"
              onClick={() => {
                search("");
                setType(-1);
                setDiet("All");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
