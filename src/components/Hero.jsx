import { menu } from "../../shared/menu";
import { src, Arrow } from "./Food";
import { usePizzaMotion } from "../hooks/usePizzaMotion";
const flavours = [0, 2, 4, 5, 6, 3];
const themes = [
  ["Classic", "Margherita", "#ffcf55", [5, 6, 7, 6], "Wood-fired!"],
  ["Fresh", "Farmhouse", "#e1ec71", [6, "i20", 5, "i22"], "Garden picks!"],
  ["BBQ", "Chicken", "#ffad54", ["i22", 5, "i19", "i22"], "Smoky & sweet"],
  ["Peri Peri", "Chicken", "#ffdc71", ["i19", "i22", 5, "i19"], "Extra hot!"],
  ["Four", "Cheese", "#7d2d0d", ["i21", 8, 5, "i21"], "Extra gooey!"],
  ["Mushroom", "Truffle", "#efd091", ["i20", 5, "i21", "i20"], "Truffle oil!"],
];

export default function Hero({ detail, add }) {
  const { index, homeRef, slide, canTap } = usePizzaMotion(flavours);
  const id = flavours[index],
    m = menu[id];
  const [a, b, accent, props, note] = themes[index];
  return (
    <section
      ref={homeRef}
      id="home"
      aria-label={m.name}
      tabIndex={-1}
      style={{ backgroundColor: m.color, "--accent": accent }}
    >
      <div id="copy" aria-live="polite">
        <span id="tag" className="script">
          {m.tag}
        </span>
        <h1 aria-label={a + " " + b}>
          {[a, b].map((word) => (
            <span
              key={word}
              style={{ "--length": Math.min(1.04, 8.3 / word.length) }}
            >
              {word}
            </span>
          ))}
        </h1>
        <p>{m.desc}</p>
        <div className="buy">
          <strong>₹{m.price}</strong>
          <button
            className="pill"
            data-act={"add:" + id}
            onClick={(e) => add(id, e.currentTarget)}
          >
            <svg>
              <use href="#bag" />
            </svg>{" "}
            Add to cart
          </button>
          <button
            className="custom"
            data-act={"detail:" + id}
            onClick={() => detail(id)}
          >
            Customise
          </button>
        </div>
      </div>
      <div className="stage">
        <button
          id="pizza"
          aria-label={"Customise " + m.name}
          onClick={() => canTap() && detail(id)}
        >
          <span className="rotor" />
        </button>
        <div className="floating" aria-hidden="true">
          {props.map((x, i) => (
            <div key={i}>
              <img draggable={false} src={x + ".webp"} alt="" />
            </div>
          ))}
        </div>
        <div className="annotation">
          <svg viewBox="0 0 95 62">
            <path d="M89 52Q30 72 12 8M5 27L11 6L32 16" />
          </svg>
          <span>{note}</span>
        </div>
      </div>
      <div className="controls">
        <button
          aria-label="Previous pizza"
          data-act="prev"
          onClick={() => slide(index - 1)}
        >
          <Arrow />
        </button>
        <div id="thumbs">
          {flavours.map((item, i) => (
            <button
              key={item}
              data-act={"slide:" + i}
              aria-pressed={i === index}
              onClick={() => slide(i)}
            >
              <img
                draggable={false}
                src={src(item, 112)}
                fetchPriority="low"
                decoding="async"
                alt={menu[item].name}
              />
            </button>
          ))}
        </div>
        <button
          aria-label="Next pizza"
          data-act="next"
          onClick={() => slide(index + 1)}
        >
          <Arrow />
        </button>
        <div id="counter">
          0{index + 1}
          <i style={{ "--progress": ((index + 1) * 100) / 6 + "%" }} />
          06
        </div>
      </div>
      <a className="explore" href="#menu">
        Explore menu <Arrow />
      </a>
    </section>
  );
}
