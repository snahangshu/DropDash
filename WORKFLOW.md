# DropDash — Digital Delivery Workflow & Team Playbook

This document is the single source of truth for **DropDash's** end-to-end digital delivery architecture, page rules, order lifecycle, and QA checklist.

---

## 1. End-to-End Flow

```text
Browse Products (/products, /product/[id])
        │
        ▼
Add to Cart (CartContext + Slide-over Drawer)
        │
        ▼
Checkout (/checkout) ── Requires Login + Verified Email
        │  (Unauthenticated users redirect to /login?redirect=/checkout)
        ▼
Order Created (POST /api/orders)
        │  Status: PENDING
        │  deliveryEmail locked to user.email
        │  Prices calculated strictly from DB (never trusted from client)
        ▼
Admin Panel (/admin → Orders)
        │
        ├──► Step A: Admin clicks "Accept Order"
        │    PUT /api/orders/:id/accept
        │    Status: PENDING → ACCEPTED (records acceptedAt)
        │
        └──► Step B: Admin delivers product to user's email & clicks "Mark Delivered"
             PUT /api/orders/:id/deliver
             Status: ACCEPTED → DELIVERED (records deliveredAt, emailSent, deliveryNote)
        │
        ▼
User Order Status (/orders & /track-order)
        │  Visual 3-step digital fulfillment timeline:
        │  1. Order Placed (PENDING)
        │  2. Accepted by Admin (ACCEPTED)
        │  3. Delivered to Email (DELIVERED)
```

---

## 2. Order Status State Machine

| Status | Meaning | Triggered By | Allowed Next Status |
| :--- | :--- | :--- | :--- |
| `PENDING` | Customer placed the order; awaiting admin review | `POST /api/orders` (Customer) | `ACCEPTED`, `CANCELLED` |
| `ACCEPTED` | Admin confirmed the order & is preparing email delivery | `PUT /api/orders/:id/accept` (Admin) | `DELIVERED`, `CANCELLED` |
| `DELIVERED` | Digital product delivered to `deliveryEmail` | `PUT /api/orders/:id/deliver` (Admin) | *(Terminal)* |
| `CANCELLED` | Order declined/cancelled by admin | `PUT /api/orders/:id/cancel` (Admin) | *(Terminal)* |

No illegal jumps (e.g., `DELIVERED → PENDING` or unaccepted direct-to-delivered unless explicitly allowed? Here we enforce `PENDING → ACCEPTED → DELIVERED` strictly!).

---

## 3. Page-by-Page Rules

| Route | Purpose | Key Rules |
| :--- | :--- | :--- |
| `/` | Storefront home | Live products from `GET /api/products`, digital-delivery trust bar, no physical shipping claims. |
| `/products` | Catalog | Real API data, working search, category filter, price sort, empty & error states. Links to `/product/[id]`. |
| `/product/[id]` | Product detail | Never receives `digitalContent` publicly. Quantity selector, **Add to Cart** opens Cart Drawer with toast feedback. |
| Cart Drawer | Quick cart | Persistent in `localStorage`. Qty +/-, remove, live subtotal, "Proceed to Checkout". |
| `/checkout` | Place order | Requires `userInfo` **with `email`**. Shows locked `deliveryEmail`, multi-item summary, prevents double submit, clears cart only on HTTP `201`. |
| `/orders` | Customer orders | Protected route. Lists logged-in user's orders (`GET /api/orders/myorders`) with 3-step digital timeline and delivery email. |
| `/track-order` | Order lookup | Real API lookup (`POST /api/orders/track` with `orderId` + `email`) — digital status timeline, **no physical route/map tracking**. |
| `/login`, `/register` | Auth | Email + password required. Honors `?redirect=/checkout`. Shows clear inline errors & loading state. |
| `/admin` | Admin console | Role guard (`ADMIN`) on frontend **and** backend. Tabs: Overview, Products, Orders (`Accept Order` → `Mark Delivered` with optional note & email status indicator). |

---

## 4. Security & Data Rules

1. **Never leak `digitalContent` publicly:** `GET /api/products` and `GET /api/products/:id` exclude `digitalContent` unless requester is a verified `ADMIN`.
2. **Email is mandatory for orders:** `POST /api/orders` rejects requests if the authenticated user has no valid email.
3. **Server-calculated totals:** Backend snapshots `title`, `price`, `imageUrl`, and `quantity` inside `Order.items` and computes `totalAmount` from MongoDB.
4. **HTML escaping in emails:** `sendEmail.ts` escapes all dynamic fields before interpolating into HTML templates.
5. **Auth hydration:** `AuthContext` exposes `isHydrated` so protected pages wait before redirecting on refresh.

---

## 5. Worker-Role Division (Team Execution)

- **Backend Worker:** Mongoose models (`User`, `Product`, `Order`), `sendEmail.ts` HTML escaping + status emails, controllers (`productController`, `orderController`, `authController`), strict admin guards, `tsc` build.
- **Storefront Worker:** `AuthContext` hydration, `CartContext` + Cart Drawer, `Navbar`/`Footer` consistent DropDash branding, real `/products` catalog, clean `/product/[id]` with Add to Cart.
- **Fulfillment Worker:** Login-gated `/checkout`, customer `/orders` history page, real digital `/track-order` lookup.
- **Admin Worker:** `/admin` order acceptance (`PENDING → ACCEPTED → DELIVERED`), delivery note modal, email delivery status feedback, clean product management modal.
- **QA & UI Polish Worker:** Consistent neutral palette, remove fake/AI boilerplate UI, `npm run lint`, `npm run build` on both apps, end-to-end verification.

---

## 6. QA Verification Checklist

- [ ] `Backend`: `npm run build` passes with zero TypeScript errors
- [ ] `Frontend`: `npm run lint` and `npm run build` pass
- [ ] Public `GET /api/products` does **not** expose `digitalContent`
- [ ] Guest clicking "Proceed to Checkout" is redirected to `/login?redirect=/checkout`
- [ ] Logged-in user with email can place a multi-item order and cart clears
- [ ] New order appears in `/admin` Orders tab as `PENDING`
- [ ] Admin can click **Accept Order** → status becomes `ACCEPTED`
- [ ] Admin can click **Mark Delivered** (with optional delivery note) → status becomes `DELIVERED` and email status is stored
- [ ] Customer sees live `PENDING → ACCEPTED → DELIVERED` timeline in `/orders`
- [ ] `/track-order` looks up real order using Order ID + Email (no mocked shipping dates or route maps)
