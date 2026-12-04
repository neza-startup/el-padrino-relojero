# React + Vite

## MongoDB and Vercel

The frontend and backend are deployed separately. The backend requires `MONGODB_URI` as
an environment variable in the Vercel project:

1. Add the MongoDB Atlas connection string as `MONGODB_URI`.
2. Redeploy the backend.
3. Allow Vercel connections in MongoDB Atlas Network Access (`0.0.0.0/0` only if
   the database is intentionally public to serverless clients).
4. Verify `https://el-padrino-relojero-backend.vercel.app/api/health`.

## Reorder product photos

The product card shows `images[0]` first. These routes change that order without uploading photo data. `:id` is the product slug from the page link: `#watch-casio-vintage` uses `casio-vintage`, and `#accessory-...` uses the same slug as `GET /api/getAccessory/:id`.

Add `ADMIN_API_KEY` to the Vercel project `el-padrino-relojero-backend`, then redeploy. Until that variable is set, both routes respond with `503`.

```bash
curl -X PATCH \
  "https://el-padrino-relojero-backend.vercel.app/api/reorderWatchImages/casio-vintage" \
  -H "Content-Type: application/json" \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{"index": 2}'
```

`{"index": 2}` moves that existing image to the front. `{"order": [2, 0, 1]}` sets a full permutation, and every current index must appear once. Accessories use `/api/reorderAccessoryImages/:id`. The body must contain only `index` or only `order`. A bad index returns `400` and does not write. A missing or wrong key returns `401`. Success returns `{ "id", "imageCount", "order" }`.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
