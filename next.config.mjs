import { createMDX } from 'fumadocs-mdx/next'
export default createMDX()({
  experimental: { inlineCss: true },
  turbopack: { root: process.cwd() },
})
