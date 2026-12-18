import { useState } from "react";
import { menu, bill, plain } from "../../shared/menu";
import { Photo, Arrow } from "./Food";
export function Specials({ detail, code, deal }) {
  const [index, next] = useState(0);
  const m = menu[[5, 3, 12][index]];
  return (
    <>
      <section id="specials" className="pad">
        <span className="script">Chef’s specials</span>
        <div id="feature">
          <div>
            <h2>{m.name}</h2>
            <p>{m.desc}</p>
            <button
              className="pill dark"
              data-act={"detail:" + m.id}
              onClick={() => detail(m.id)}
            >
              Order · ₹{m.price}
            </button>{" "}
            <button
              className="pill"
              data-act="chef"
              onClick={() => next((index + 1) % 3)}
            >
              Next special <Arrow />
            </button>
          </div>
          <Photo key={m.id} id={m.id} sizes="(max-width: 700px) 62vw, 33vw" />
        </div>
        <div id="loved">
          <h3>Most loved</h3>
          {[0, 7, 14].map((id, i) => (
            <button key={id} onClick={() => detail(id)}>
              0{i + 1} &nbsp; {menu[id].name} ↗
            </button>
          ))}
        </div>
      </section>
      <aside id="offer">
        {bill([plain(6)], "ZOO15").discount ? (
          <>
            15% off ₹499+ · Up to ₹150 · Through 31 Jan 2027{" "}
            <button className="pill dark" data-act="deal" onClick={deal}>
              {code ? "ZOO15 activated ✓" : "Use ZOO15"}
            </button>
          </>
        ) : (
          "Free standard delivery on ₹799+"
        )}
      </aside>
    </>
  );
}
const story = [
  [
    "Tomato",
    6,
    "Our starting point is a bright, tangy tomato sauce. We leave it a little chunky for a juicy bite.",
  ],
  [
    "Mozzarella",
    8,
    "We tear the mozzarella by hand. In the oven, those uneven pieces melt into little pools of cream.",
  ],
  [
    "Basil",
    7,
    "Fresh basil goes on at the very end. The heat from the pie brings out its peppery perfume.",
  ],
];

export function Kitchen({ detail, build }) {
  const [ingredient, select] = useState(0);
  return (
    <>
      <section className="pad" id="combos">
        <span className="script">Better together</span>
        <h2>Signature combos</h2>
        <div>
          {menu
            .filter((m) => m.bundle)
            .map((m) => (
              <button
                key={m.id}
                data-act={"detail:" + m.id}
                onClick={() => detail(m.id)}
              >
                <Photo id={m.id} />
                <span>
                  {m.portion}
                  <strong>{m.name}</strong>₹{m.price} ↗
                </span>
              </button>
            ))}
        </div>
      </section>
      <section id="build" className="pad">
        <div>
          <span className="script">Go a little wild</span>
          <h2>
            Your crust.
            <br />
            Your rules.
          </h2>
          <p>Pick a base pizza, choose your crust and pile on the extras.</p>
          <button className="pill" data-act="build" onClick={build}>
            Build my pizza{" "}
            <svg>
              <use href="#arrow" />
            </svg>
          </button>
        </div>
        <button
          data-act="build"
          onClick={build}
          className="pull"
          aria-label="Build your own pizza"
        >
          <img src="d6.webp" alt="" loading="lazy" decoding="async" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M6 31Q17 42 25 43M11 33Q19 41 31 45M18 35Q21 42 34 46M29 38Q36 47 44 49M36 40Q41 44 49 50M18 9Q25 27 32 23M24 16Q30 28 35 29M32 27Q34 34 44 40M38 35Q41 42 50 49" />
          </svg>
          <img src="d6.webp" alt="" loading="lazy" decoding="async" />
        </button>
      </section>
      <section id="story" className="pad">
        <div>
          <span className="script">Behind the kitchen</span>
          <h2>Fresh ingredients</h2>
          <p>
            Behind the kitchen door, a little flour flies. Our dough rests
            overnight before we stretch it by hand, layer on the good stuff and
            turn it in a wood-fired oven.
          </p>

          <div className="storyTabs">
            {story.map(([name], i) => (
              <button
                key={name}
                className="choice"
                data-act={"ingredient:" + i}
                onClick={() => select(i)}
                aria-pressed={ingredient === i}
              >
                {name}
              </button>
            ))}
          </div>
          <div id="ingredient" aria-live="polite">
            {story[ingredient][2]}
          </div>
        </div>
        <div id="still">
          <img key={ingredient} alt="" loading="lazy" src={story[ingredient][1] + ".webp"} />
        </div>
      </section>
    </>
  );
}
export function Personal({ recent, orders, reviews, detail, review, browse }) {
  const last = menu[recent[0] ?? orders[0]?.cart[0].id] || menu[0];
  const matches = menu
    .filter((m) => m.id !== last.id && m.category === last.category)
    .sort(
      (a, b) =>
        Number(b.type === last.type) - Number(a.type === last.type) ||
        Math.abs(a.heat - last.heat) - Math.abs(b.heat - last.heat),
    )
    .slice(0, 3);

  return (
    <>
      <section id="personal" className="pad">
        <span className="script">For you</span>
        <h2>Try this next</h2>
        <p>More like {last.name}</p>
        <div className="picks">
          {matches.map((m) => (
            <button key={m.id} onClick={() => detail(m.id)}>
              <Photo id={m.id} />
              {m.name} · ₹{m.price}
            </button>
          ))}
        </div>
        {!!recent.length && (
          <div className="recent">
            <strong>Recently viewed</strong>
            {recent.map((id) => (
              <button className="link" key={id} onClick={() => detail(id)}>
                {menu[id].name}
              </button>
            ))}
          </div>
        )}
      </section>
      <section id="reviews" className="pad">
        <span className="script">At your table</span>
        <h2>Customer reviews</h2>
        {reviews.length ? (
          reviews.map((r, i) => (
            <blockquote key={i}>
              {"★".repeat(r.rating)}
              <p>{r.text}</p>
              <small>{menu[r.dish].name}</small>
            </blockquote>
          ))
        ) : (
          <p>Ordered a favourite? Leave the first review on this device.</p>
        )}
        <button
          className="pill dark"
          data-act={orders.length ? "review" : "browse"}
          onClick={orders.length ? review : browse}
        >
          {orders.length ? "Review an order" : "Explore menu"}
        </button>
      </section>
    </>
  );
}
