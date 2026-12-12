---
layout: home

hero:
  name: Invitation Docs
  text: Undangan digital untuk acara apa pun
  tagline: Ringkasan arsitektur, fitur, kontrak API, standar dan keputusan arsitektur platform Invitation — bersumber dari knowledge base invitation-mcp.
  image:
    src: /logo.svg
    alt: Invitation
  actions:
    - theme: brand
      text: Mulai membaca
      link: /guide/
    - theme: alt
      text: Arsitektur
      link: /overview/architecture
    - theme: alt
      text: REST API
      link: /contracts/api

features:
  - icon: 🧱
    title: Widget builder
    details: Editor layar penuh — theme preset + overrides + template + daftar widget. Kanvas editor memakai renderer yang sama dengan halaman publik.
    link: /features/template-builder
  - icon: 💌
    title: Halaman publik & RSVP
    details: "/<slug> dirender di server, noindex secara default, link personal ?to=<token>, RSVP lewat Server Action."
    link: /features/public-invitation
  - icon: 👥
    title: Tamu & check-in
    details: Daftar tamu, import CSV, token tamu opaque, QR check-in usher dengan antrean offline.
    link: /features/event-checkin
  - icon: 🏢
    title: Multi-tenant SaaS
    details: Workspace sebagai tenant (x-workspace-id), plan Free/Premium berbasis entitlement, checkout one-off.
    link: /features/workspaces-teams
  - icon: 🔐
    title: Autentikasi & Akun (Keycloak OIDC)
    details: Login OIDC via BFF Next.js, registrasi, verifikasi email, reset & ubah password, serta onboarding awal.
    link: /features/auth
  - icon: 📜
    title: ADR
    details: Delapan keputusan arsitektur — dari knowledge MCP, desain widget, hingga migrasi Keycloak OIDC & onboarding.
    link: /adr/
---
