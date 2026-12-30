# OpenTelemetry Essentials website

Builds a docs site from the markdown notes in the repo root. To add a topic, add a `.md` file to a numbered folder such as `02_Core_Concepts/`. Put its Hindi version at the same path under `hi/`. Without one, the Hindi site shows the English text. Interface text for both languages is in `src/lib/i18n.ts`.

```bash
npm install
npm run dev
```

- **Checks:** `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build`
- **Vercel:** set Root Directory to `website`, keep "Include files outside the root directory" on, and set `NEXT_PUBLIC_APP_URL`
- **Docker:** `docker compose up --build`
- **Images and diagrams:** installed copies keep them cached. After replacing one, change the `CACHE` name in `public/sw.js`
