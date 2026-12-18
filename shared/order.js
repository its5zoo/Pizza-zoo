import { bill } from "./menu.js";

export function validateOrder(raw) {
  if (raw.length > 32000) throw new Error("Order too large");
  const { cart, address, id, total, code, delivery } = JSON.parse(raw);
  if (
    !/^[a-f0-9-]{36}$/.test(id) ||
    !Array.isArray(cart) ||
    !cart.length ||
    bill(cart, code, delivery).total !== total ||
    !["name", "phone", "street", "city", "pin"].every(
      (k) =>
        typeof address[k] === "string" &&
        address[k].trim().length &&
        address[k].length <= 200,
    ) ||
    !/^[6-9]\d{9}$/.test(address.phone) ||
    !/^\d{6}$/.test(address.pin)
  )
    throw Error();

  return { id, total, created: Date.now() };
}
