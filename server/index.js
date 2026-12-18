import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFile } from "node:fs/promises";
import { validateOrder } from "../shared/order.js";
const db = new DatabaseSync(process.env.PIZZA_DB || "orders.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created INTEGER, total INTEGER, details TEXT)",
);
const types = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  webp: "image/webp",
  woff2: "font/woff2",
  svg: "image/svg+xml",
  txt: "text/plain",
};
const dev = process.argv.includes("--dev");
const vite = dev
  ? await (
      await import("vite")
    ).createServer({ server: { middlewareMode: true } })
  : null;
http
  .createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    const json = (o) => {
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(o));
    };
    try {
      if (path === "/orders" && req.method === "POST") {
        if (req.headers["content-type"] !== "application/json") throw Error();
        let raw = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 32000) throw Error();
        }
        const { id, total, created } = validateOrder(raw);
        db.prepare("INSERT OR IGNORE INTO orders VALUES(?,?,?,?)").run(
          id,
          created,
          total,
          raw,
        );
        return json(
          db.prepare("SELECT id,created,total FROM orders WHERE id=?").get(id),
        );
      }
      if (path.startsWith("/orders/")) {
        const order = db
          .prepare("SELECT id,created,total FROM orders WHERE id=?")
          .get(path.slice(8));
        if (order) return json(order);
      }
      if (vite) return vite.middlewares(req, res);
      const file = path === "/" ? "index.html" : path.slice(1);
      if (
        /^(?:assets\/|images\/v\d+\/)?[\w-]+\.\w+$/.test(file) &&
        types[file.split(".")[1]]
      ) {
        const data = await readFile(
          new URL("../dist/" + file, import.meta.url),
        );
        if (file.startsWith("images/"))
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        res.setHeader("Content-Type", types[file.split(".")[1]]);
        res.end(data);
        return;
      }
      res.writeHead(404).end();
    } catch {
      res.writeHead(req.method === "POST" ? 400 : 404).end();
    }
  })
  .listen(Number(process.env.PORT || 3000), "127.0.0.1", function () {
    console.log("Pizza-Zoo ready at http://127.0.0.1:" + this.address().port);
  });
