# Pizza-Zoo

React 19 storefront with a Vite frontend and a local Node.js + SQLite order API. Use Node.js 24 and npm.

## Development

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. The same process runs the API and Vite. Set PORT to change the local port.

## Production build

```sh
npm run build
npm start
```

The server serves dist/ and handles POST /orders. The checkout is a demo with cash on delivery and simulated delivery status. No real payments or deliveries occur. Use test addresses. Orders are saved locally in orders.sqlite. Set PIZZA_DB to choose another file. Cart, addresses, history and reviews use browser storage.

## Vercel

Use the repository root. The Vite preset in vercel.json builds dist/ and routes POST /orders to api/orders.js. The function validates the order with the same pricing rules as the local server and returns a demo receipt. Hosted order history and simulated tracking stay in the browser. The hosted demo does not store orders or delivery details in a server database.

## Project structure

- src/components/ contains the hero, navigation, menu and ordering screens.
- src/hooks/ handles gestures, animation and browser storage.
- src/styles/ contains responsive CSS.
- public/ holds food imagery, fonts, licences and SVGs.
- shared/menu.js defines the menu, options and pricing used by both client and server.
- server/index.js runs the HTTP server and SQLite API.
- tests/ contains browser checks.

## Food images

Pre-generated WebP variants in public/images/v1 are served directly. To change the originals, use a new version directory in scripts/optimize_images.py and run `python scripts/optimize_images.py` with Pillow. Update the version in index.html, src/components/Food.jsx and vercel.json before publishing. Versioned URLs are cached for a year.

## Checks

Install Google Chrome, Python 3, Playwright and Pillow. Run from the repository root.

```sh
python -m pip install playwright pillow
npm test
```

Tests build the app, run Chrome against in-memory databases on ports 3128 and 3136 and save screenshots to qa/.
