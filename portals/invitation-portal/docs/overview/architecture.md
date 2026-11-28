# Arsitektur

<Badge type="tip" text="verified" /> · sumber: `overview.architecture` v7 (2026-11-27)

Platform undangan digital. Host membuat undangan, mengisi data acara, mendesain halaman di **widget builder**,
mem-publish dan membagikan `/<slug>`. Tamu membuka halaman dan bisa **RSVP**. Arah produk: undangan untuk
**jenis acara apa pun** ([roadmap](/overview/product-roadmap), [ADR-0005](/adr/0005-event-types)).

## Stack `invitation-web`

| Area | Teknologi |
|---|---|
| Framework | Next.js 16.4 (App Router, **Cache Components**, Turbopack), React 19.3 |
| UI | antd 6, styled-components 6, Tailwind 4, dnd-kit, `@rc-component/qrcode` |
| State | Redux Toolkit + redux-saga (redux-persist hanya untuk `app`) |
| Data & validasi | axios, zod 4 |
| i18n | react-intl (`id_ID`) untuk dashboard; `LABELS` untuk teks tamu |
| Mock | msw 2 (browser worker + `msw/node`) |
| Test | Vitest (unit), Playwright (e2e, stack nyata) |
| Auth | Auth.js v5 (next-auth) di atas IAM |

## Route map

```
app/
  layout.tsx                        root ramping: <html lang="id">, font, globals.css — TANPA provider
  (landing-page)/page.tsx           "/" halaman marketing + demo undangan
  (auth-layout)/login               "/login"
  (dashboard)/layout.tsx            DashboardProviders + TheDashboard (sider + header)
    dashboard/                      "/dashboard" (placeholder)
    invitations/                    "/invitations" daftar, "/invitations/new" buat
    (container)/invitations/[id]/   "/invitations/:id" form detail + aksi status + RSVP
    settings/workspace/             "/settings/workspace" profil workspace aktif
    billing/                        "/billing", "/billing/orders/:id"
  (editor)/layout.tsx               DashboardProviders saja (layar penuh)
    editor/[id]/                    "/editor/:id" widget builder
    checkin/[id]/                   "/checkin/:id" check-in usher (antrean offline)
  (invitation-render)/[slug]/       "/<slug>" undangan publik (SSR, streamed), OG image, not-found, error
                                    "/<slug>?to=<token>" = halaman personal
  api/auth/[...nextauth]            route Auth.js (OAuth, CSRF, session)
  api/v1/iam/{login,session,logout} facade auth (BFF)
  api/v1/youtube/search             proxy YouTube Data API (key tetap di server)
  robots.ts, sitemap.ts             hanya "/" yang terdaftar; undangan noindex
```

Route statis menang atas `[slug]`; `RESERVED_SLUGS` (`src/utils/slug.ts`) menjaga keduanya tidak bentrok.

## Model rendering

- **Cache Components** aktif: `params` adalah data runtime, jadi page meneruskan promise `params` ke komponen
  di dalam `<Suspense>`.
- Provider dashboard/editor (MSW worker, Redux + PersistGate, antd, intl, profil) hanya dipakai layout
  `(dashboard)` dan `(editor)`, sehingga halaman publik dirender di server tanpa mereka.
- Data undangan publik: `getPublishedInvitation(slug)` (`"use cache"`, `cacheLife("minutes")`,
  tag `invitation:<slug>`), dipakai bersama oleh page, metadata dan OG image.
- Penulisan dari tamu (RSVP) lewat **Server Action**, bukan Redux.

## Struktur modul

```
src/
  components/
    atoms/ molecules/ organism/ layouts/ providers/   UI bersama (atomic design)
    molecules/invitation-renderer/                    InvitationRenderer + section (bisa di server)
    molecules/public-invitation/                      data undangan publik + Server Action RSVP
    organism/widgets/                                 definisi widget, registry, validasi, renderer
    organism/theme-builder/                           shell editor, panel, DnD
    screens/<area>/                                   screen client per halaman
  stores/reducers/<domain>/   app, auth, user, invitation, theme, design, media, rsvp, guest,
                              workspace, billing, checkin
  services/<domain>/          service axios turunan Service (unwrap envelope)
  __mocks__/                  handler MSW
  utils/                      themes, templates, slug, youtube, api-error, navigation, event-types …
  configs/                    env, site, code-schema, interceptors, template config
  dictionary/                 pesan react-intl (id_ID)
```

## Tenancy

Dashboard dan editor bekerja di satu **workspace** (tenant) sekaligus: `WorkspaceProvider` menentukannya,
interceptor client mengirim `x-workspace-id`, dan setiap record milik owner membawa `workspaceId`. Halaman
publik tidak bergantung pada workspace. Detail: [Workspace & tim](/features/workspaces-teams).

## Mocking (MSW)

Dengan `NEXT_PUBLIC_MOCK_ENABLED=true` di development, browser memakai Service Worker MSW dan kode server
(Server Components, Server Actions) memakai `msw/node` yang dijalankan dari `instrumentation.ts`.

::: warning Dua runtime, dua state
Browser dan Node punya **state in-memory terpisah**. Contoh: RSVP yang dikirim lewat Server Action tidak
terlihat di dashboard (browser) tanpa backend nyata. Handler `msw/node` dimuat sekali saat start — restart
`next dev` setelah mengubahnya.
:::

## End-to-end test

`pnpm test:e2e` (Playwright) menjalankan `next dev` kedua di port 4002 **tanpa mock**:
login IAM → buat undangan pernikahan → editor (preset Nocturne + animasi cover, simpan) → publish → tamu
tanpa login membuka `/<slug>` dan RSVP → host melihat jawabannya. Berjalan di workspace bisnis
"E2E Otomatis" dan membersihkan undangan `e2e-*` setelahnya. API harus mencantumkan
`http://localhost:4002` di `CORS_ORIGINS`.

## Belum diimplementasikan

Galeri template desain, template pesan, share WhatsApp, halaman pengaturan umum, konten dashboard home.
Lihat [Ringkasan status fitur](/features/).
