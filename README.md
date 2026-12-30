# Birthday Wish Template

A small, cinematic fairytale experience for Jannatul Raisa Tanha. The scenes and content are reusable through the typed configuration in `src/config/birthday.ts`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verify and build

```bash
npm run typecheck
npm run lint
npm run build
```

## Customize

Edit `src/config/birthday.ts` to change the recipient, palette, garden wishes, letter, final message, or audio path. The included original instrumental loop is `public/audio/dreamy-instrumental.wav`; replace it with a royalty-free or original asset and update the config path if desired. If the configured audio is unavailable, the toggle reports that music is unavailable and the rest of the experience works normally.

## Deploy

Push the repository to GitHub and import it into Vercel, or deploy it to any Node.js host that supports Next.js. Use Node.js 20.9 or newer. Run `npm run build` before deployment; the platform can use `npm run start` to serve the production build.
