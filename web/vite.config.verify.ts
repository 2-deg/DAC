import { mergeConfig } from 'vite'
import baseConfig from './vite.config'

/**
 * Verification-only Vite config: inlines every lazy chunk into a single bundle
 * so the jsdom harness (which cannot fetch ES modules) can execute the real
 * production build. Output goes to dist-verify; never deployed.
 */
export default mergeConfig(baseConfig, {
  build: {
    outDir: 'dist-verify',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
