import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Netlify supplies the production URL. Local builds don't assume a domain.
  const { URL: site } = loadEnv(mode, '.', 'URL')
  return {
    plugins: [react(), tailwind(), {
      name: 'portfolio-social-url',
      apply: 'build',
      transformIndexHtml(html) {
        if (!site?.startsWith('https://')) return html
        const origin = new URL(site).origin
        return {
          html: html.replace('content="/social.jpg"', `content="${origin}/social.jpg"`),
          tags: [
            { tag: 'link', attrs: { rel: 'canonical', href: origin + '/' } },
            { tag: 'meta', attrs: { property: 'og:url', content: origin + '/' } },
          ],
        }
      },
    }],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: 'gsap', test: /node_modules[\\/]gsap[\\/]/ }] },
        },
      },
    },
  }
})
