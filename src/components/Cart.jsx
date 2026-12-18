import { useState, Fragment } from "react";
import { config, menu, amount, bill } from "../../shared/menu";
import { Photo, label, Arrow, src } from "./Food";
export function Btn({ act, run, style = "link", children, ...attrs }) {
  return (
    <button
      type="button"
      data-act={act}
      onClick={run}
      className={style}
      {...attrs}
    >
      {children}
    </button>
  );
}
function Quantity({ qty, change, index = "draft" }) {
  return (
    <div className="stepper">
      <Btn
        style=""
        act={"minus:" + index}
        disabled={qty <= 1}
        aria-label="Decrease quantity"
        run={() => change(qty - 1)}
      >
        −
      </Btn>
      <b>{qty}</b>
      <Btn
        style=""
        act={"plus:" + index}
        disabled={qty >= 99}
        aria-label="Increase quantity"
        run={() => change(qty + 1)}
      >
        +
      </Btn>
    </div>
  );
}
export function Builder({ detail }) {
  return menu
    .filter((m) => m.type < 3)
    .map((m) => (
      <Btn
        key={m.id}
        act={"detail:" + m.id}
        style="line wide"
        run={() => detail(m.id)}
      >
        <img src={src(m.id,112)} alt="" />
        {m.name}
        <b>₹{m.price}</b>
      </Btn>
    ));
}
export function Customise({ item, editing, put }) {
  const [draft, set] = useState(item);
  const m = menu[draft.id];
  function choose(j, k) {
    if (j < 2) return set({ ...draft, [j ? "crust" : "size"]: k });
    const extras = draft.extras;
    set({
      ...draft,
      extras: extras.includes(k)
        ? extras.filter((a) => a !== k)
        : m.type === 9
          ? [k]
          : [...extras, k].sort(),
    });
  }
  return (
    <>
      <div className="preview" style={{ background: m.color }}>
        <Photo id={m.id} sizes="min(20vh, 260px)" />
      </div>
      <p>
        {draft.extras.includes(5)
          ? "Non-veg · " + m.portion + " · BBQ chicken added"
          : label(m)}{" "}
        · {m.desc}
      </p>
      {config(m.id).map((choices, j) =>
        j === 1 && m.type >= 3 ? null : (
          <Fragment key={j}>
            <h3>{["Size", "Crust", "Extras"][j]}</h3>
            <div className="choices">
              {choices.map(([name, p], k) => (
                <Btn
                  style="choice"
                  key={k}
                  act={"option:" + j + ":" + k}
                  run={() => choose(j, k)}
                  aria-pressed={
                    j === 2
                      ? draft.extras.includes(k)
                      : draft[j ? "crust" : "size"] === k
                  }
                >
                  {name}
                  {p ? " +₹" + p : ""}
                </Btn>
              ))}
            </div>
          </Fragment>
        ),
      )}
      <div className="bar row">
        <Quantity qty={draft.qty} change={(qty) => set({ ...draft, qty })} />
        <Btn act="confirm" style="pill dark" run={() => put(draft)}>
          {editing ? "Update" : "Add to cart"} · ₹{amount(draft)}
        </Btn>
      </div>
    </>
  );
}
export function Summary({ pricing: { subtotal, fee, total, discount } }) {
  return (
    <div className="summary">
      <div className="row">
        Subtotal<span>₹{subtotal}</span>
      </div>
      <div className="row">
        Delivery<span>{fee ? "₹" + fee : "Free"}</span>
      </div>
      {!!discount && (
        <div className="row">
          ZOO15<span>−₹{discount}</span>
        </div>
      )}
      <strong className="row">
        Total<span>₹{total}</span>
      </strong>
    </div>
  );
}
export function Lines({ items, setCart, edit }) {
  return items.map((x, i) => {
    const groups = config(x.id);
    const opts = [
      groups[0][x.size],
      groups[1][x.crust],
      ...x.extras.map((j) => groups[2][j]),
    ]
      .map((y) => y[0])
      .filter(Boolean)
      .join(", ");
    return (
      <div className="line" key={i}>
        <Photo id={x.id} sizes="76px" />
        <div>
          <strong>
            {!edit && x.qty + " × "}
            {menu[x.id].name}
          </strong>
          <small>{opts}</small>
          {edit && (
            <>
              <Quantity
                index={i}
                qty={x.qty}
                change={(qty) =>
                  setCart(items.map((v, k) => (i === k ? { ...v, qty } : v)))
                }
              />
              <Btn act={"edit:" + i} run={() => edit(x.id, i)}>
                Edit
              </Btn>
            </>
          )}
        </div>
        <div>
          ₹{amount(x)}
          {edit && (
            <Btn
              act={"remove:" + i}
              run={() => setCart(items.filter((_, k) => i !== k))}
            >
              Remove
            </Btn>
          )}
        </div>
      </div>
    );
  });
}
export function Delivery({ delivery, setDelivery }) {
  return (
    <>
      <h3>Delivery</h3>
      <div className="choices">
        {["Standard · 30 min", "Express · 20 min +₹49"].map((v, i) => (
          <Btn
            style="choice"
            key={v}
            act={"delivery:" + i}
            aria-pressed={delivery === i}
            run={() => setDelivery(i)}
          >
            {v}
          </Btn>
        ))}
      </div>
    </>
  );
}
export function Cart({
  cart,
  setCart,
  detail,
  browse,
  code,
  setCode,
  pricing,
  checkout,
  ...delivery
}) {
  const [error, setError] = useState("");
  if (!cart.length)
    return (
      <>
        <p>Nothing in here yet. Let’s fix that.</p>
        <Btn style="pill dark" act="browse" run={browse}>
          Explore the menu
        </Btn>
      </>
    );
  function promo(e) {
    e.preventDefault();
    const value = e.target.elements.coupon.value.trim().toUpperCase();
    if (!bill(cart, value).discount)
      return setError(
        value === "ZOO15"
          ? "Requires ₹499+ through 31 Jan 2027"
          : "Unknown coupon code",
      );
    setCode(value);
    setError("");
  }
  return (
    <>
      <Lines items={cart} setCart={setCart} edit={detail} />
      <Btn act="browse" run={browse}>
        + Add another dish
      </Btn>
      <form id="promo" onSubmit={promo}>
        <input
          key={code}
          name="coupon"
          aria-label="Coupon code"
          placeholder="Coupon code"
          defaultValue={code}
          readOnly={!!code}
        />
        {code ? (
          <Btn act="unpromo" run={() => setCode("")}>
            Remove
          </Btn>
        ) : (
          <button className="link">Apply</button>
        )}
      </form>
      <small id="response" role="status">
        {error ||
          (code
            ? pricing.discount
              ? "ZOO15 applied"
              : "ZOO15 requires ₹499+ and expires 31 Jan 2027"
            : "")}
      </small>
      <Delivery {...delivery} />
      <Summary pricing={pricing} />
      <Btn style="pill dark wide" act="checkout" run={checkout}>
        Checkout <Arrow />
      </Btn>
    </>
  );
}
