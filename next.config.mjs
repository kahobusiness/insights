import { createMDX } from 'fumadocs-mdx/next'
export default createMDX()({
  async redirects() {
    return [
      {
        source: '/:lang(zh|en)/japan-gallery',
        destination: '/:lang/gallery#japan',
        permanent: true,
      },
    ]
  },
  experimental: { inlineCss: true },
  turbopack: { root: process.cwd() },
})
