import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [reactRouter()],
  build: isSsrBuild
    ? {}
    : {
        rollupOptions: {
          output: {
            // GSAP + Lenis dans un chunk commun, mis en cache une seule fois.
            manualChunks(id: string) {
              if (/node_modules[\\/](gsap|@gsap|lenis)[\\/]/.test(id)) return "motion";
              return undefined;
            },
          },
        },
      },
}));
