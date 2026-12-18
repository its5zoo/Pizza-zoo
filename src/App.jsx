import { useState, useRef } from "react";
import { menu, bill, plain } from "../shared/menu";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Menu from "./components/Menu";
import { Specials, Kitchen, Personal } from "./components/Discover";
import { Cart, Builder, Customise } from "./components/Cart";
import { Checkout, AddressForm, Tracking, Review } from "./components/Checkout";
import Drawer from "./components/Drawer";
import useStored from "./hooks/useStored";
import useEffects from "./hooks/useEffects";

export default function App() {
  useEffects();
  const [cart, setCart] = useStored("cart", []);
  const [code, setCode] = useStored("code", "");
  const [delivery, setDelivery] = useStored("delivery", 0);
  const [addresses, setAddresses] = useStored("addresses", []);
  const [orders, setOrders] = useStored("orders", []);
  const [reviews, setReviews] = useStored("reviews", []);
  const [recent, setRecent] = useStored("recent", []);
  const [selected, select] = useState(0);
  const [panel, setPanel] = useState({});
  const [reset, resetFilters] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef({});
  const pricing = bill(cart, code, delivery);
  const { name, index = -1, id, back } = panel;
  function open(name, params = {}) {
    if (!busy) {
      setPanel({ name, ...params });
      setError("");
    }
  }
  function browse() {
    open(null);
    resetFilters((n) => n + 1);
    requestAnimationFrame(() =>
      document.getElementById("menu").scrollIntoView(),
    );
  }
  function detail(id, index = -1) {
    setRecent((items) => [id, ...items.filter((x) => x !== id)].slice(0, 5));
    open("detail", { id, index });
  }
  function put(item, edit = -1) {
    setCart((items) => {
      const next = items.filter((_, i) => i !== edit);
      const match = next.find(
        (x) =>
          x.id === item.id &&
          x.size === item.size &&
          x.crust === item.crust &&
          x.extras.join() === item.extras.join() &&
          x.qty + item.qty <= 99,
      );
      return match
        ? next.map((x) => (x === match ? { ...x, qty: x.qty + item.qty } : x))
        : [...next, item];
    });
  }
  function add(id, button) {
    put(plain(id));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return open("cart");
    const img = document.querySelector("#pizza img:last-child").cloneNode();
    const r = button.getBoundingClientRect(),
      c = document.querySelector(".cart").getBoundingClientRect();
    img.style.opacity = "";
    img.className = "fly";
    document.body.append(img);
    button.disabled = true;
    img
      .animate(
        [
          { transform: "translate(" + r.x + "px," + r.y + "px)" },
          {
            transform:
              "translate(" + c.x + "px," + c.y + "px) rotate(300deg) scale(.2)",
          },
        ],
        { duration: 440, easing: "ease-in" },
      )
      .finished.then(() => {
        img.remove();
        button.disabled = false;
        setPanel((p) => (p.name ? p : { name: "cart" }));
      });
  }
  async function order() {
    if (busy) return;
    setBusy(true);
    setError("");
    const data = {
      cart,
      address: addresses[selected],
      total: pricing.total,
      code,
      delivery,
    };
    try {
      const key = JSON.stringify(data);
      if (pending.current.key !== key)
        pending.current = { key, id: crypto.randomUUID() };
      const payload = { ...data, id: pending.current.id };
      const response = await fetch("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw Error();
      const result = await response.json();
      setOrders([{ ...payload, ...result }, ...orders]);
      pending.current = {};
      setCart([]);
      setCode("");
      setPanel({ name: "confirmed", index: 0 });
    } catch {
      setError(
        "Could not confirm your order. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  const titles = {
    detail: menu[id]?.name,
    build: "Choose a base",
    cart: "Your cart",
    checkout: "Checkout",
    addresses: "My addresses",
    address: index < 0 ? "New address" : "Edit address",
    confirmed: "Order confirmed!",
    track: "Track order",
    review: "Review an order",
  };
  const common = { cart, delivery, setDelivery, pricing };
  return (
    <>
      <Header count={cart.reduce((n, x) => n + x.qty, 0)} open={open} />
      <main>
        <Hero detail={detail} add={add} />
        <Specials
          detail={detail}
          code={code}
          deal={() => {
            setCode("ZOO15");
            browse();
          }}
        />
        <Menu key={reset} detail={detail} />
        <Kitchen detail={detail} build={() => open("build")} />
        <Personal
          recent={recent}
          orders={orders}
          reviews={reviews}
          detail={detail}
          review={() => open("review")}
          browse={browse}
        />
      </main>
      <footer>
        Pizza-Zoo{" "}
        <button data-act="addresses" onClick={() => open("addresses")}>
          My addresses
        </button>
        <button data-act="track" onClick={() => open("track")}>
          Track order
        </button>
        <a href="#home">Back to top ↑</a>
      </footer>
      {name && (
        <Drawer title={titles[name]} busy={busy} close={() => open(null)}>
          {name === "detail" && (
            <Customise
              item={index >= 0 ? cart[index] : plain(id)}
              editing={index >= 0}
              put={(item) => {
                put(item, index);
                open("cart");
              }}
            />
          )}
          {name === "build" && <Builder detail={detail} />}
          {name === "cart" && (
            <Cart
              {...common}
              setCart={setCart}
              detail={detail}
              browse={browse}
              code={code}
              setCode={setCode}
              checkout={() => open("checkout")}
            />
          )}
          {(name === "checkout" || name === "addresses") && (
            <Checkout
              {...common}
              checking={name === "checkout"}
              selected={selected}
              select={select}
              addresses={addresses}
              edit={(i) => open("address", { index: i, back: name })}
              remove={(i) => {
                setAddresses(addresses.filter((_, j) => j !== i));
                select(0);
              }}
              order={order}
              busy={busy}
              error={error}
              back={() => open("cart")}
            />
          )}
          {name === "address" && (
            <AddressForm
              address={addresses[index]}
              back={() => open(back)}
              save={(a) => {
                const next = addresses.slice(),
                  i = index < 0 ? next.length : index;
                next[i] = a;
                select(i);
                setAddresses(next);
                open(back);
              }}
            />
          )}
          {(name === "track" || name === "confirmed") && (
            <Tracking
              orders={orders}
              index={Math.max(0, index)}
              track={(i) => open("track", { index: i })}
              browse={browse}
            />
          )}
          {name === "review" && (
            <Review
              orders={orders}
              save={(r) => {
                setReviews([r, ...reviews]);
                open(null);
              }}
            />
          )}
        </Drawer>
      )}
    </>
  );
}
