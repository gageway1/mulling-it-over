# Mull

Ask it if your app idea is good. It thinks about it, then answers.

**https://gageway1.github.io/mulling-it-over/**

Plain HTML, CSS and JavaScript. No build step, no backend, no AI. Chats are saved in your browser's local storage and never leave it. Open `index.html` to run it.

Pro is free and the checkout is fake: its card fields are buttons, so there is nowhere to type a card number.

Enterprise sign-in is a real Google redirect. It asks for no name or email, and the page discards whatever comes back without reading it. To turn it on, set the public client ID at the top of `plans.js` and register the site URL as an authorized redirect URI with Google.
