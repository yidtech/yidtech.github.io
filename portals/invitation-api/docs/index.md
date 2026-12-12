---
layout: home

hero:
  name: Invitation API
  text: REST API platform undangan digital
  tagline: Referensi endpoint invitation-service-go (Go + PostgreSQL) — undangan, tamu & RSVP, billing, check-in, dan media. Kontrak sama dengan yang dipakai invitation-web.
  image:
    src: /logo.svg
    alt: Invitation API
  actions:
    - theme: brand
      text: Mulai
      link: /guide/
    - theme: alt
      text: Referensi endpoint
      link: /reference/
    - theme: alt
      text: Kode error
      link: /guide/errors

features:
  - icon: 🔐
    title: Auth & tenancy (Keycloak OIDC)
    details: Bearer JWT RS256 diverifikasi via Keycloak JWKS (atau mode dev lokal). Workspace dipilih lewat x-workspace-id; record tenant lain selalu 404.
    link: /guide/auth-tenancy
  - icon: 💌
    title: Undangan
    details: 11 jenis acara, lifecycle draft → published → archived, slug global, halaman publik, widget builder.
    link: /reference/invitations
  - icon: 👥
    title: Tamu & RSVP
    details: Bulk add (all-or-nothing), link personal per tamu, RSVP publik dengan deadline per zona waktu.
    link: /reference/guests
  - icon: 💳
    title: Billing
    details: Plan Free/Premium berbasis entitlement, kuota yang ditegakkan backend, voucher, order dengan Idempotency-Key.
    link: /reference/billing
  - icon: ✅
    title: Check-in hari H
    details: Snapshot offline, scan QR, replay idempoten via clientId, walk-in, souvenir.
    link: /reference/checkin
  - icon: 🧾
    title: Envelope seragam
    details: "Setiap response { success, code, message?, data } dengan kode INV-DD-NNN yang stabil."
    link: /guide/conventions
---
