import { defineConfig } from 'vitepress'

// Deployed at https://yidtech.github.io/invitation-api/ (scripts/build.mjs sets DOCS_BASE=/invitation-api/).
const base = process.env.DOCS_BASE ?? '/invitation-api/'

export default defineConfig({
  lang: 'id-ID',
  title: 'Invitation API',
  description: 'Dokumentasi REST API invitation-service-go — backend Go + PostgreSQL platform undangan digital',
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
      { text: 'Referensi API', link: '/reference/' },
      { text: 'Model data', link: '/reference/models' },
      { text: 'Kode error', link: '/guide/errors' },
      {
        text: 'Terkait',
        items: [
          { text: 'Invitation Docs (produk)', link: 'https://yidtech.github.io/invitation-portal/', target: '_self' },
        ],
      },
    ],

    sidebar: [
      {
        text: 'Panduan',
        items: [
          { text: 'Mulai', link: '/guide/' },
          { text: 'Autentikasi & tenancy', link: '/guide/auth-tenancy' },
          { text: 'Konvensi request/response', link: '/guide/conventions' },
          { text: 'Kode error', link: '/guide/errors' },
          { text: 'Menjalankan lokal', link: '/guide/running' },
          { text: 'Fase pengembangan', link: '/guide/phases' },
        ],
      },
      {
        text: 'Referensi API',
        items: [
          { text: 'Ringkasan endpoint', link: '/reference/' },
          { text: 'Akun & workspace', link: '/reference/account' },
          { text: 'Undangan & tema', link: '/reference/invitations' },
          { text: 'Tamu & RSVP', link: '/reference/guests' },
          { text: 'Billing', link: '/reference/billing' },
          { text: 'Check-in', link: '/reference/checkin' },
          { text: 'Media', link: '/reference/media' },
          { text: 'Model data', link: '/reference/models' },
        ],
      },
    ],

    socialLinks: [{ icon: 'github', link: 'https://github.com/YIDTech' }],

    footer: {
      message: 'Sumber kebenaran: kode & integration test di YIDTech/invitation-service-go.',
      copyright: '© YIDTech',
    },
  },
})
