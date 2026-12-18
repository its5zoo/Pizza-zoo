import { menu } from "../../shared/menu";
export const src = (id) => (id < 5 ? "" : "d") + id + ".webp";
export const label = (m) =>
  m.category +
  " · " +
  m.portion +
  " · " +
  ["Mild", "Medium heat", "Hot"][m.heat];

export function Photo({ id }) {
  return (
    <span className="photo">
      {(menu[id].bundle || [id]).map((i) => (
        <img key={i} src={src(i)} loading="lazy" alt="" />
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
