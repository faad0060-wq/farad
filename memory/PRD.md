# PRD — ساد العقارية (Sad Real Estate)

## Original Problem Statement
User wanted a real estate website for their company **ساد العقارية** (Sad Real Estate). Originally shared a basic React template (Aqar Plus) and asked it to be rebranded and built out for their company.

## Architecture
- **Backend:** FastAPI (Python) + MongoDB (motor async driver)
- **Frontend:** React 19 + React Router v7 + Tailwind CSS
- **Auth:** JWT (HS256) via httpOnly cookies + Bearer fallback, bcrypt for password hashing
- **Theme:** Luxury (Jewel & Light) — Ivory/Bone background `#FDFBF7`, Onyx `#1A1A1A`, Muted Gold `#C6A87C`. Tajawal + Playfair Display fonts. Full RTL.

## User Personas
1. **Public visitor** — browses properties, filters, views details, submits contact form.
2. **Admin** — logs in to dashboard, manages properties (CRUD), reads contact messages.

## Core Requirements (Static)
- Arabic RTL layout throughout
- Public marketing site (Hero, Properties, Services, About, Contact)
- Property listings with search/filter (city, type, purpose, free-text)
- Property detail page
- Contact form persisted to DB
- Admin login with JWT cookie auth
- Admin dashboard for property CRUD and contact message review
- Seeded sample properties on first launch

## Implemented (Date: 2026-01)
- ✅ Backend: Auth endpoints (login/logout/me), Properties CRUD, Contact CRUD, Stats, seed admin + 6 sample properties
- ✅ Frontend Public site: Navbar (scroll-aware, RTL), Hero with parallax/zoom, PropertiesSection with filters, ServicesSection (bento grid), AboutSection, ContactSection (form submit), Footer
- ✅ Property detail page with image and full spec
- ✅ Admin Login page (luxury card with backdrop)
- ✅ Admin Dashboard with tabs (Properties / Contacts), stats cards, CRUD modal
- ✅ Protected routes via AuthContext
- ✅ Toast notifications via Sonner

## Prioritized Backlog
- P1: Multi-image gallery per property (currently single image)
- P1: Image upload (currently URL-only). Could use Cloudinary or local storage.
- P2: Property favoriting for visitors (requires user accounts)
- P2: WhatsApp click-to-chat button (KSA market standard)
- P2: Map view for properties (Mapbox / Google Maps)
- P2: SEO meta tags + sitemap
- P3: Multi-language toggle (English version)
- P3: Mortgage calculator widget

## Test Credentials
See `/app/memory/test_credentials.md`
