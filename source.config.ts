import { defineConfig } from 'fumadocs-mdx/config'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import styles from './scripts/remark-math-styles.mjs'
export default defineConfig({
  mdxOptions: {
    remarkImageOptions: { external: false },
    remarkPlugins: [remarkMath, styles],
    rehypePlugins: (defaults) => [
      [rehypeKatex, { strict: false }],
      ...defaults,
    ],
  },
})
