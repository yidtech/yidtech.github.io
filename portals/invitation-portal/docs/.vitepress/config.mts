import { defineConfig } from 'vitepress'

// GitHub Pages project site lives at https://<owner>.github.io/<repo>/.
// The deploy workflow sets DOCS_BASE=/<repo>/; locally it defaults to /invitation-portal/.
const base = process.env.DOCS_BASE ?? '/invitation-portal/'

export default defineConfig({
  lang: 'id-ID',
  title: 'Invitation Docs',
  description: 'Portal dokumentasi platform undangan digital (Invitation) — ringkasan knowledge invitation-mcp',
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }]],

  themeConfig: {
    logo: '/logo.svg',
    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'Di halaman ini' },
    docFooter: { prev: 'Sebelumnya', next: 'Berikutnya' },
    lastUpdated: { text: 'Terakhir diperbarui' },
    returnToTopLabel: 'Kembali ke atas',
    sidebarMenuLabel: 'Menu',
    darkModeSwitchLabel: 'Tema',

    nav: [
      { text: '← YIDTech Portal', link: 'https://yidtech.github.io/', target: '_self', noIcon: true },
      { text: 'Panduan', link: '/guide/' },
      { text: 'Arsitektur', link: '/overview/architecture' },
      { text: 'Fitur', link: '/features/' },
      { text: 'Kontrak', link: '/contracts/api' },
      { text: 'ADR', link: '/adr/' },
    ],

    sidebar: [
      {
        text: 'Mulai',
        items: [
          { text: 'Tentang portal ini', link: '/guide/' },
          { text: 'Knowledge MCP', link: '/guide/knowledge-mcp' },
        ],
      },
      {
        text: 'Gambaran Umum',
        items: [
          { text: 'Arsitektur', link: '/overview/architecture' },
          { text: 'Product roadmap', link: '/overview/product-roadmap' },
          { text: 'Katalog fitur SaaS', link: '/overview/saas-features' },
          { text: 'Strategi pasar Indonesia', link: '/overview/indonesian-market-strategy' },
        ],
      },
      {
        text: 'Fitur',
        items: [
          { text: 'Ringkasan status', link: '/features/' },
          { text: 'Autentikasi', link: '/features/auth' },
          { text: 'Widget builder (editor)', link: '/features/template-builder' },
          { text: 'Halaman undangan publik', link: '/features/public-invitation' },
          { text: 'RSVP tamu', link: '/features/guest-rsvp' },
          { text: 'Manajemen tamu', link: '/features/guest-management' },
          { text: 'Share WhatsApp', link: '/features/whatsapp-share' },
          { text: 'Workspace & tim', link: '/features/workspaces-teams' },
          { text: 'Plan & billing', link: '/features/plans-billing' },
          { text: 'Check-in hari H', link: '/features/event-checkin' },
          { text: 'Layout dashboard', link: '/features/dashboard-layout' },
          { text: 'Onboarding & product tour', link: '/features/onboarding-and-tours' },
          { text: 'Referral & Cuan', link: '/features/referral-commission' },
        ],
      },
      {
        text: 'Kontrak',
        items: [
          { text: 'REST API', link: '/contracts/api' },
          { text: 'Domain model', link: '/contracts/domain-model' },
          { text: 'Variabel template', link: '/contracts/template-variables' },
        ],
      },
      {
        text: 'Standar',
        items: [
          { text: 'Kode error (INV-DD-NNN)', link: '/standards/error-codes' },
          { text: 'Konvensi frontend', link: '/standards/frontend-conventions' },
        ],
      },
      {
        text: 'Keputusan Arsitektur (ADR)',
        items: [
          { text: 'Daftar ADR', link: '/adr/' },
          { text: '0001 Knowledge MCP', link: '/adr/0001-knowledge-mcp' },
          { text: '0002 Sintaks variabel template', link: '/adr/0002-template-variable-syntax' },
          { text: '0003 Dokumen builder (superseded)', link: '/adr/0003-builder-document-schema' },
          { text: '0004 Desain berbasis widget', link: '/adr/0004-widget-design-document' },
          { text: '0005 Jenis acara', link: '/adr/0005-event-types' },
          { text: '0006 Review PR otomatis', link: '/adr/0006-automated-pr-review' },
          { text: '0007 Keycloak OIDC', link: '/adr/0007-keycloak-oidc' },
          { text: '0008 Halaman akun & onboarding', link: '/adr/0008-account-flows-and-onboarding' },
        ],
      },
    ],

    footer: {
      message: 'Diringkas dari knowledge base invitation-mcp. Sumber kebenaran tetap di invitation-mcp/knowledge.',
    },
  },
})
