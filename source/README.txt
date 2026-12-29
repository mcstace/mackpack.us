MackPack static website

Serve the folder containing index.html over HTTP or HTTPS. No build is required. The viewer uses WebGL 2 and communicates with the main page on the same origin. Opening index.html directly from disk can prevent the gallery from loading.

The bag is a local preview. Checkout, payments, waitlist capture and analytics are not connected.

Edit the page in index.html and style.css, the contents in kit.js and the bag logic in store.js. To rebuild the 3D viewer after changing source/pack-source.js, run these commands from the site root with Node.js and npm installed.

npm install --no-save three@0.180.0 esbuild
npx esbuild source/pack-source.js --bundle --minify --outfile=viewer.js
