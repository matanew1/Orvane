# Orlavanti

Static site: no build step, no dependencies.

- Run locally: `npm run dev`
- Deploy: `npx vercel --prod` from this folder. Framework preset: Other.
- Products, prices and all Hebrew text: `js/data.js`. English page text: `index.html`.
- Colours and type: the top of `css/site.css`.
- The appointment and newsletter forms only validate. Connect them in the last block of `js/site.js`.
- Checkout is not connected.

The wordmark is live text in Italiana: search for `class="word"` in `index.html`.
