import { test } from "node:test";
import assert from "node:assert/strict";
import orders from "../api/orders.js";
import { bill, plain } from "../shared/menu.js";
const cart = [plain(6)];
const data = {
  cart,
  id: crypto.randomUUID(),
  address: {
    name: "Test",
    phone: "9000000000",
    street: "Demo",
    city: "Test",
    pin: "700001",
  },
  code: "ZOO15",
  delivery: 1,
  total: bill(cart, "ZOO15", 1).total,
};
const url = "https://example.test/orders";
function post(payload) {
  return orders.fetch(
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
}
test("demo checkout checks totals and returns only receipt fields", async () => {
  const res = await post(data);
  assert.equal(res.status, 200);
  const receipt = await res.json();
  assert.deepEqual(receipt, {
    id: data.id,
    total: data.total,
    created: receipt.created,
  });
  assert.equal(typeof receipt.created, "number");
  assert.equal((await post({ ...data, total: 1 })).status, 400);
  assert.equal((await post({ ...data, address: {} })).status, 400);
  assert.equal((await orders.fetch(new Request(url))).status, 405);
});
