# Share video

`record.js` drives the live site with Playwright and records it. `index.jsx` is a Remotion composition that cuts the recording into scenes with captions.

```bash
npm i remotion @remotion/cli react react-dom playwright
```

```bash
node record.js
```

```bash
npx remotion render index.jsx megacook megacook.mp4
```

Put `site.webm` and the two font files from the site build in `public/` next to `index.jsx` before rendering.
