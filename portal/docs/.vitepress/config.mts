import { defineConfig } from 'vitepress'

const base = process.env.DOCS_BASE ?? '/'

export default defineConfig({
  lang: 'id-ID',
  title: 'YIDTech Portal',
  description: 'Portal dokumentasi dan knowledge base resmi organisasi Yuyuid Technologies (YIDTech)',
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
      { text: 'Beranda', link: '/' },
      { text: 'Daftar Portal', link: '/portals' },
      {
        text: 'Portal Produk',
        items: [
          {
            text: 'Invitation Docs',
            link: '/invitation-portal/',
            target: '_self',
          },
          {
            text: 'Invitation API',
            link: '/invitation-api/',
            target: '_self',
          },
        ],
      },
      { text: 'Tambah Portal', link: '/guide/add-portal' },
    ],

    sidebar: [
      {
        text: 'YIDTech Portal',
        items: [
          { text: 'Daftar Portal', link: '/portals' },
          { text: 'Cara Menambah Portal Baru', link: '/guide/add-portal' },
        ],
      },
      {
        text: 'Portal Aktif',
        items: [
          {
            text: 'Invitation Docs',
            link: '/invitation-portal/',
            target: '_self',
          },
          {
            text: 'Invitation API',
            link: '/invitation-api/',
            target: '_self',
          },
        ],
      },
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/YIDTech' },
    ],

    footer: {
      message: 'Portal dokumentasi & knowledge base organisasi Yuyuid Technologies (YIDTech).',
      copyright: '© YIDTech',
    },
  },
})
