import { validateOrder } from "../shared/order.js";

// Stateless demo checkout. The browser keeps order history and tracking details.
export default {
  async fetch(request) {
    const headers = { "Cache-Control": "no-store" };
    if (request.method !== "POST")
      return new Response(null, {
        status: 405,
        headers: { ...headers, Allow: "POST" },
      });
    if (
      request.headers.get("content-type")?.split(";")[0] !== "application/json"
    )
      return new Response(null, { status: 415, headers });
    if (Number(request.headers.get("content-length")) > 128000)
      return new Response(null, { status: 413, headers });
    try {
      const order = validateOrder(await request.text());
      return Response.json(order, { headers });
    } catch {
      return Response.json(
        { error: "Invalid order" },
        { status: 400, headers },
      );
    }
  },
};
