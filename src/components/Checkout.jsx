import { useState, useEffect } from "react";
import { menu, bill } from "../../shared/menu";
import { Btn, Summary, Lines, Delivery } from "./Cart";
const fields = [
  ["name", "Full name", "name"],
  [
    "phone",
    "Mobile number",
    "tel",
    "[6-9][0-9]{9}",
    "Enter a 10-digit Indian mobile number",
  ],
  ["street", "Flat, building and street", "street-address"],
  ["city", "City", "address-level2"],
  ["pin", "PIN code", "postal-code", "[0-9]{6}", "Enter six digits"],
];
export function AddressForm({ address, save, back }) {
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    for (const k in data) {
      data[k] = data[k].trim();
      if (!data[k]) {
        const el = e.target.elements[k];
        el.value = "";
        el.reportValidity();
        return;
      }
    }
    save(data);
  }
  return (
    <form id="address" onSubmit={submit}>
      {fields.map(([key, label, ac, pattern, title]) => (
        <label key={key}>
          {label}
          <input
            name={key}
            autoComplete={ac}
            required
            maxLength={160}
            inputMode={pattern ? "numeric" : undefined}
            pattern={pattern}
            title={title}
            defaultValue={address?.[key] || ""}
          />
        </label>
      ))}
      <button className="pill dark">Save address</button>{" "}
      <Btn act="back" run={back}>
        Cancel
      </Btn>
    </form>
  );
}
function Address({ a }) {
  return (
    <span>
      {a.name} · {a.phone}
      <br />
      {a.street}
      <br />
      {a.city} {a.pin}
    </span>
  );
}
export function Checkout({
  checking,
  addresses,
  selected,
  select,
  edit,
  remove,
  cart,
  pricing,
  order,
  busy,
  error,
  back,
  ...delivery
}) {
  return (
    <>
      <h3>Deliver to</h3>
      {addresses.map((a, i) => (
        <div className="address" key={i}>
          <label>
            {checking && (
              <input
                type="radio"
                name="address"
                value={i}
                checked={selected === i}
                onChange={() => select(i)}
              />
            )}
            <Address a={a} />
          </label>
          <Btn act={"address:" + i} run={() => edit(i)}>
            Edit
          </Btn>{" "}
          <Btn act={"delete:" + i} run={() => remove(i)}>
            Delete
          </Btn>
        </div>
      ))}
      <Btn act="address:-1" run={() => edit(-1)}>
        + Add address
      </Btn>
      {checking && (
        <>
          <Delivery {...delivery} />
          <h3>Order summary</h3>
          <Lines items={cart} />
          <Summary pricing={pricing} />
          <b>Cash on delivery</b>
          <p>Demo order only. No payment or real delivery.</p>
          <div role="alert">{error}</div>
          <Btn
            style="pill dark wide"
            act="order"
            run={order}
            disabled={busy || !addresses.length}
          >
            {busy ? "Confirming…" : "Place order · ₹" + pricing.total}
          </Btn>
          <Btn act="cart" run={back}>
            Back to cart
          </Btn>
        </>
      )}
    </>
  );
}
export function Tracking({ orders, index, track, browse }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);
  const o = orders[index];
  if (!o)
    return (
      <>
        <p>Your order history will appear here after checkout.</p>
        <Btn act="browse" style="pill dark" run={browse}>
          Find a dish
        </Btn>
      </>
    );
  const eta = o.delivery ? 20 : 30,
    mins = Math.max(0, (now - o.created) / 60000);
  return (
    <>
      <p>
        Pizza-Zoo #{o.id.slice(0, 8).toUpperCase()} ·{" "}
        {new Date(o.created).toLocaleString()}
      </p>
      <div id="status">
        <h3>
          {mins >= eta
            ? "Delivered"
            : "Arriving in " + Math.ceil(eta - mins) + " min"}
        </h3>
        {["Order received", "In the oven", "Out for delivery", "Delivered"].map(
          (s, i) => (
            <p key={s}>
              {mins >= [0, 2, eta / 2, eta][i] ? "●" : "○"} &nbsp; {s}
            </p>
          ),
        )}
      </div>
      <small>Simulated delivery · Cash on delivery</small>
      <p>
        <Address a={o.address} />
      </p>
      <Lines items={o.cart} />
      <Summary pricing={bill(o.cart, o.code, o.delivery, o.created)} />
      {orders.length > 1 && (
        <>
          <h3>Order history</h3>
          {orders.map((x, i) => (
            <Btn act={"track:" + i} key={x.id} run={() => track(i)}>
              #{x.id.slice(0, 8).toUpperCase()} · ₹{x.total}
            </Btn>
          ))}
        </>
      )}
    </>
  );
}
export function Review({ orders, save }) {
  return (
    <form
      id="feedback"
      onSubmit={(e) => {
        e.preventDefault();
        save(Object.fromEntries(new FormData(e.target)));
      }}
    >
      <label>
        Your dish
        <select name="dish">
          {[...new Set(orders.flatMap((o) => o.cart.map((x) => x.id)))].map(
            (id) => (
              <option key={id} value={id}>
                {menu[id].name}
              </option>
            ),
          )}
        </select>
      </label>
      <label>
        Rating
        <select name="rating">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {"★".repeat(n)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Your review
        <input name="text" required maxLength={240} pattern=".*\S.*" />
      </label>
      <p>Saved on this device only.</p>
      <button className="pill dark">Save review</button>
    </form>
  );
}
