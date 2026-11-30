import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config';

// Ícones maskable (Android) e do iPhone: fundo na cor do app em vez do branco padrão,
// para não parecer "ícone dentro de ícone" quando o sistema recorta.
const APP_BG = '#24324A';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, padding: 0.3, resizeOptions: { background: APP_BG } },
    apple: { ...preset.apple, padding: 0.3, resizeOptions: { background: APP_BG } },
  },
  images: ['public/favicon.svg'],
});
