import { menu } from "../../shared/menu";
export const src = (id, width) =>
  width ? `/images/v1/${id}-${width}.webp` : (id < 5 ? "" : "d") + id + ".webp";

export function sources(id) {
  const widths = id === 0 ? [240, 384, 560, 800, 1254] : [240, 384, 627];
  return widths
    .map((width) => `${src(id, width === 627 ? undefined : width)} ${width}w`)
    .join(", ");
}
export const label = (m) =>
  m.category +
  " · " +
  m.portion +
  " · " +
  ["Mild", "Medium heat", "Hot"][m.heat];

export function Photo({ id, sizes = "(max-width: 900px) 27vw, 13vw" }) {
  return (
    <span className="photo">
      {(menu[id].bundle || [id]).map((i) => (
        <img
          key={i}
          src={src(i)}
          srcSet={sources(i)}
          sizes={sizes}
          loading="lazy"
          decoding="async"
          alt=""
        />
      ))}
    </span>
  );
}
export function Arrow() {
  return (
    <svg>
      <use href="#arrow" />
    </svg>
  );
}
