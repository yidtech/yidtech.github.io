# Konvensi frontend (`invitation-web`)

<Badge type="tip" text="verified" /> · sumber: `standard.frontend-conventions` v10 (2026-12-12)

Ringkasan aturan yang ditegakkan di kode. Versi lengkap dan otoritatif: skill repo
`.claude/skills/invitation-frontend-architecture/SKILL.md` (plus `feature-development`, `testing-strategy`,
`git-workflow`, `api-contract`, `ui-ux-standards`). Bila berbeda, skill yang menang.

## Runtime & tooling

- Node **≥ 22.12** (`.nvmrc` = 24), **pnpm** saja. Dev server: `next dev -p 4001`.
- Next.js 16 punya breaking changes: baca `node_modules/next/dist/docs/` sebelum memakai API Next.
- Cek: `npx tsc --noEmit`, `npx eslint <paths>`, `pnpm test` (Vitest), `npx next build`.
- Alias `@/*` → root repo, jadi import berbentuk `@/src/...`.

## State: satu folder per domain Redux

`src/stores/reducers/<domain>/` = `types`, `actions` (`createRequestActions`), `reducer`, `selectors`, `saga`
(`takeLatest` untuk baca, `takeEvery` untuk tulis), hook `use<Domain>`, `index`.

- Komponen hanya memakai hook domain (tanpa `useDispatch`/`useSelector`).
- State serializable; error = `ApiError { status, code, message }`.
- redux-persist hanya me-whitelist `app`.
- Reaksi terhadap hasil request lewat `useOperationFeedback`.
- Aturan bisnis murni di `<domain>.rules.ts`, dipakai bersama UI **dan** mock.
- **Tenancy:** model owner baru wajib `workspaceId`, reducer reset saat `workspaceActions.select`, handler mock
  memakai `resolveWorkspace` / `findOwnedInvitation`.
- **Plan:** cek entitlement (`useEntitlement`), jangan id/nama plan atau harga/limit hard-coded.
- **Hari H / offline:** QR hanya token opaque; tulis = optimistis + antrean + idempotency key; jangan
  `autoFocus` tombol aksi di layar usher.
- **Halaman personal:** data per tamu lewat `RenderInvitation.recipient`; kegagalan apa pun = halaman tanpa personalisasi.

## Service & API

- Turunkan dari `Service` (`src/services/service.ts`): `super(http, "<prefix>")`, URL dari `this.url()`,
  setiap method mengembalikan `this.unwrap(...)`.
- List pagination & `meta`: setiap endpoint list wajib mengimplementasikan pagination (`?page&limit`; response `pagination: { page, limit, max_page, total }`) dan `meta: AnyObject` (termasuk `meta.tab` untuk tab counting).
- Kode client memakai `interceptor-client`; rute Next.js BFF memakai `InterceptorApp`; Server Components / Server Actions memakai `InterceptorServer`.

## MSW

- Handler di `src/__mocks__/handlers/<domain>/index.ts`, path via `api("/path")`, response via
  `ok()`/`fail()`/`notFound()`; state in-memory `Map`.
- Jangan import `msw/browser` dari graph SSR; worker dimulai sekali lewat promise level modul.

## UI

- antd 6 + utilitas Tailwind 4 pada wrapper biasa.
- Teks dashboard lewat react-intl (`id_ID.json`) melalui **`useTranslation()`**, bukan `useIntl()` langsung.
  Teks **untuk tamu** dari `LABELS` (`src/utils/templates/labels.ts`).
- **Tabel:** kolom setiap antd `Table` ada di hook `src/hooks/<domain jamak>/useTable<Domain>.tsx` yang
  mengembalikan `{ columns }`. Jangan deklarasi `columns` inline.
- **Layout halaman:** halaman dengan header/form memakai `PageHeaderAlt` (`mode="basic"` atau `mode="tabs"`); halaman dashboard full putih tanpa header sama sekali memakai `PageBlank`.
- **Satu form untuk create & edit** per entitas; halaman hanya berbeda di aksi header dan pemanggilan submit.
- **Jenis acara:** jangan baca `invitation.couple`/`details` langsung; pakai `getInvitationProfile`,
  `getInvitationDetails`, `getInvitationHeadline`, `getDefaultSectionHeading`.
- Halaman undangan hanya ditata lewat variabel CSS `--inv-*` dan atribut `data-inv-*`.
- Link memakai `safeLinkSchema`, gambar di CSS memakai `safeUrlSchema` (jangan dilonggarkan).
- Teks dashboard berbobot 500; penekanan pakai `fontWeightStrong` (600).

## Env

Semua env lewat schema zod di `src/configs/env.ts` (`getEnv`). Secret server-only (mis. `YOUTUBE_API_KEY`)
tidak pernah `NEXT_PUBLIC_`.
