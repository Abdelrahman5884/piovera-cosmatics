# Piovera Cosmatics — Hair Care E-Commerce Frontend

A luxury Arabic (RTL), mobile-first hair care cosmetics storefront and Super Admin dashboard for **Piovera Cosmatics**, built with **React (Vite)**, **Tailwind CSS v4**, **Framer Motion**, **React Router**, and **Lucide Icons**.

- **Live Production URL:** https://piovera-cosmatics.vercel.app
- **GitHub Repository:** https://github.com/Abdelrahman5884/piovera-cosmatics (auto-deploys to Vercel on every push to `main`)

---

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Customer Storefront — Hero showcase, category filter, 5 hair care products, product details modal, full-routine bundles, before/after slider, reviews, FAQ, and slide-in RTL cart + manual checkout (`InstaPay` & `Vodafone Cash`). |
| `/track` | Order Tracking — Look up live order status (`Pending` / `Approved` / `Shipped` / `Rejected` + rejection reason) by order code (`PV-1001`, `PV-1002`, `PV-1005`) or Egyptian mobile number. |
| `/admin/login` | Super Admin Login (mock authentication, ready to swap with JWT / Sanctum). |
| `/admin` | Super Admin Dashboard — Analytics overview, orders & receipt verification lightbox, CSV/Excel export (UTF-8 BOM), products CRUD with approval workflow & inline pricing, categories CRUD, governorate shipping & coupons, dynamic payment numbers, and activity log. |

---

## Mock Super Admin Access

> **Note:** Authentication is mocked locally in `StoreContext.jsx` for frontend development and is structured for easy replacement with a real JWT / Sanctum backend endpoint.

- **URL:** `/admin/login`
- **Email:** `admin@piovera.com`
- **Password:** `Piovera@2026`

### Sample Promo Codes
- `PIOVERA10` — 10% off (min order 300 EGP)
- `SILK50` — 50 EGP off (min order 600 EGP)

### Sample Order Codes for `/track`
- `PV-1001` (Shipped)
- `PV-1002` (Pending — InstaPay mock receipt)
- `PV-1003` (Pending — Vodafone Cash mock receipt)
- `PV-1004` (Approved)
- `PV-1005` (Rejected — displays rejection reason)

---

## Swapping the Final Logo & Product Photos

1. **Final Brand Logo:** Open `src/components/common/BrandLogo.jsx`. Drop your final logo file into `src/assets/logo.png` (or `.svg`) and replace the temporary mark in that single component—it updates the Navbar, Footer, Checkout Confirmation, and Admin Sidebar automatically.
2. **Product & Before/After Photos:** Replace the files in `public/images/` (`hero-collection.jpg`, `product-shampoo.jpg`, `product-serum.jpg`, `product-mask.jpg`, `product-tonic.jpg`, `product-leavein.jpg`, `hair-before.jpg`, `hair-after.jpg`) with your real photography, or upload new product photos directly from the Admin Products Manager.

---

## Architecture & API Readiness

All state mutations go through `src/services/` (`productService`, `categoryService`, `orderService`, `settingsService`, `couponService`, `activityLogService`) synced with `localStorage`. When connecting a backend REST API, only the files inside `src/services/` need to be updated.
