---
layout: home

hero:
  name: YIDTech Portal
  text: Dokumentasi & Knowledge Hub
  tagline: Pusat dokumentasi arsitektur, spesifikasi fitur, kontrak API, standar engineering, dan ADR untuk seluruh produk Yuyuid Technologies.
  image:
    src: /logo.svg
    alt: YIDTech Portal
  actions:
    - theme: brand
      text: Buka Invitation Docs
      link: /invitation-portal/
      target: _self
    - theme: alt
      text: Invitation API
      link: /invitation-api/
      target: _self
    - theme: alt
      text: Daftar Portal
      link: /portals
    - theme: alt
      text: Tambah Portal Baru
      link: /guide/add-portal

features:
  - icon: 💌
    title: Invitation Docs
    details: Portal dokumentasi platform undangan digital (Invitation) — arsitektur, widget builder, RSVP, tamu, billing, kontrak API, standar, dan ADR dari knowledge base invitation-mcp.
    link: /invitation-portal/
    linkText: Buka Invitation Docs
    target: _self
  - icon: 🔌
    title: Invitation API
    details: Referensi REST API invitation-service-go (Go + PostgreSQL) — endpoint, header, tenancy, model data, dan kode error INV-DD-NNN.
    link: /invitation-api/
    linkText: Buka Invitation API
    target: _self
  - icon: 🗂️
    title: Direktori Multi-Portal
    details: Satu halaman utama di yidtech.github.io yang menaungi berbagai portal produk dan layanan organisasi YIDTech secara terstruktur dan terpisah per domain.
    link: /portals
    linkText: Lihat daftar portal
  - icon: 🚀
    title: Auto-Deploy GitHub Pages
    details: Setiap portal baru di dalam folder portals/<slug>/ otomatis terdeteksi, di-build, dan dipublikasikan ke yidtech.github.io/<slug>/ lewat GitHub Actions.
    link: /guide/add-portal
    linkText: Panduan tambah portal
---
