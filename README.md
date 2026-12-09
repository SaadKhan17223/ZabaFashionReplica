# Zaba Fashions — revamp (phase 1 demo)

Single-page fashion store with 3 storefront designs, live 3D products, AI try-on, a 3D basket, checkout with map pin, branded invoices, order tracking, a WhatsApp assistant and a full admin panel (dynamic categories, bulk upload, photos → 3D).

## Branches
| Branch | Storefront |
|---|---|
| `main` | All three designs with a switcher (client demo) |
| `variant/atelier` | Editorial luxury, dark-first, Zaba gold |
| `variant/runway` | White 3D stage, kinetic type |
| `variant/bazaar` | Warm, ajrak pattern, bento layout |

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build in dist/ (works on Vercel, Netlify, Cloudflare Pages)
```
Admin: open `#admin` — demo login `admin@zabafashions.com` / `zaba-admin`.

## Demo mode
With no keys set, data lives in the browser (catalogue, orders, accounts, emails in a demo inbox). Phase 2 adds keys from `.env.example`; schema in `supabase/schema.sql`, server functions in `api/`.

## Credits
Product photos: [clothing-dataset-small](https://github.com/alexeygrigorev/clothing-dataset-small) (free for any use), background removed. 3D models: Khronos glTF Sample Assets — ChronographWatch, SunglassesKhronos (CC-BY 4.0), MaterialsVariantsShoe © Shopify (CC-BY 4.0). Body tracking: MediaPipe Pose (Apache-2.0). Cut-out model: U²-Netp (Apache-2.0).
