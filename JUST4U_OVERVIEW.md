# Just4U - Application Overview

> AI-powered fashion commerce app with virtual try-on technology

---

## What is Just4U?

Just4U is a mobile-first fashion e-commerce platform that lets users preview how clothes look on them using AI face swap before buying. It combines social commerce, influencer marketing, vendor marketplaces, and virtual try-on into one app.

### Core Value Proposition
- **Virtual Try-On** – Users upload a profile photo and see themselves in product images via AI face swap
- **Personalized Shopping** – Recommendations based on body type, size, skin tone, and style
- **Social Commerce** – Share collections, follow influencers/vendors, referral rewards
- **Multi-Role** – Customers, vendors, influencers, resellers, and admins in one platform

---

## Tech Stack

### Mobile App (Frontend)
| Technology | Version | Purpose |
|------------|---------|---------|
| **React Native** | 0.79.5 | Cross-platform mobile UI |
| **Expo** | 53.0.20 | Build, dev tools, OTA updates |
| **TypeScript** | 5.8.3 | Type safety |
| **React** | 19.0.0 | UI framework |
| **React Navigation** | v7 | Stack, tabs, drawer navigation |
| **React Native Reanimated** | 3.17.4 | Animations |
| **@gorhom/bottom-sheet** | 4.6.4 | Bottom sheets |
| **i18next** | 25.3.1 | i18n (English, Telugu) |

### Backend & Data
| Technology | Purpose |
|------------|---------|
| **Supabase** | Auth, PostgreSQL, real-time, storage, edge functions |
| **PostgreSQL** | Primary database (via Supabase) |
| **Firebase** | Push notifications |

### APIs & Services
| Service | Stack | Purpose |
|---------|-------|---------|
| **E-Commerce API** | Express, TypeScript, pg | Customers, products, invoices, payments, cancellations, refunds |
| **Auth API** | Express, TypeScript | WhatsApp OTP authentication |
| **Supabase Edge Functions** | Deno | Razorpay payment verification, password reset, user management |

### AI & Media
| Service | Purpose |
|---------|---------|
| **Akool API** | Face swap / virtual try-on |
| **PiAPI** | Virtual try-on |
| **Cloudinary** | Image/video CDN and optimization |
| **Bunny Stream** | Video streaming |

### Payments & Integrations
| Service | Purpose |
|---------|---------|
| **Razorpay** | Payment processing (India) |
| **WhatsApp (Meta Graph API)** | OTP delivery |

### State & Storage
| Technology | Purpose |
|------------|---------|
| **React Context** | Global state (cart, user, wishlist, etc.) |
| **AsyncStorage** | Local persistence |
| **Expo Secure Store** | Sensitive data (tokens) |

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Just4U Mobile App                            │
│  (React Native + Expo - iOS, Android, Web)                       │
└───────────────────────────┬─────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│   Supabase    │   │  E-Commerce   │   │   Auth API    │
│   (BaaS)     │   │     API       │   │ (WhatsApp OTP)│
│               │   │  (Express)    │   │   (Express)   │
│ • Auth        │   │               │   │               │
│ • PostgreSQL  │   │ • Products    │   │ • Send OTP    │
│ • Realtime    │   │ • Orders      │   │ • Verify OTP  │
│ • Storage     │   │ • Payments    │   │ • Sessions    │
│ • Edge Fns    │   │ • Invoices    │   │               │
└───────┬───────┘   └───────┬───────┘   └───────────────┘
        │                   │
        ▼                   ▼
┌───────────────┐   ┌───────────────┐
│   Razorpay    │   │   Akool API   │
│   (Payments)  │   │ (Face Swap)   │
└───────────────┘   └───────────────┘
```

### App Structure

```
Just4U/
├── App.tsx                 # Entry, providers, splash
├── navigation/             # Stack + Tab navigators
├── screens/                # 60+ screens
├── components/             # Reusable UI
├── contexts/               # Cart, User, Wishlist, Auth, etc.
├── services/               # API clients, business logic
├── utils/                  # Supabase, i18n, media cache
├── api/                    # E-Commerce REST API
├── auth-api/               # WhatsApp OTP API
├── supabase/functions/     # Edge functions
└── sql/                    # Migrations
```

### Key Contexts (State)

| Context | Role |
|---------|------|
| `UserContext` | User profile, auth state |
| `CartContext` | Shopping cart |
| `WishlistContext` | Wishlist / collections |
| `VendorContext` | Vendor profiles |
| `InfluencerContext` | Influencer data |
| `PreviewContext` | Face swap / try-on state |
| `NotificationsContext` | Push notifications |
| `ChatContext` | Messaging |
| `LoginSheetContext` | Login modal |

### Main Tabs

1. **Dashboard** – Home, personalized feed, referral
2. **Trending** – Short-form video feed, social content
3. **Products** – Catalog, search, filters
4. **Cart** – Cart, checkout
5. **Profile** – Account, orders, settings, influencer/reseller flows

---

## Features

### For Customers
- Browse products with filters (category, price, size)
- Virtual try-on with AI face swap
- Cart, checkout, Razorpay payments
- Orders, tracking, cancellations
- Wishlist and collections
- Referral codes and rewards
- Multi-language (English, Telugu)

### For Vendors
- Vendor dashboard
- Product and order management
- Catalog sharing
- Analytics

### For Influencers
- Influencer profiles
- Content sharing
- Commission tracking
- Join influencer program

### For Resellers
- Reseller registration
- Reseller dashboard
- Commission tracking

### For Admins
- User, product, order management
- Category, color management
- Feedback, support tickets
- Settings

---

## Deployment

| Target | Method |
|--------|--------|
| **Mobile** | EAS Build (Expo Application Services) |
| **Web** | `expo start --web` |
| **API** | Node.js on Cloud Run / similar |
| **Auth API** | Node.js server |
| **Database** | Supabase (hosted) |

### Build Commands

```bash
# Development
npm start          # Expo dev server
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run web        # Web

# Production build
eas build --platform ios
eas build --platform android
```

---

## Environment

- **Bundle ID (iOS):** `com.just4u.just4u`
- **Package (Android):** `com.just4u.just4u`
- **Deep link scheme:** `just4u://`
- **App links:** `just4u.app`, `*.just4u.app`

---

## Dependencies Summary

- **UI:** React Native, Expo, React Navigation, Reanimated, Bottom Sheet
- **Data:** Supabase, AsyncStorage, Firebase
- **Media:** Cloudinary, Akool, PiAPI, Bunny Stream
- **Payments:** Razorpay
- **Auth:** Supabase Auth, WhatsApp OTP
- **i18n:** i18next, react-i18next

---

*Last updated: March 2025*
