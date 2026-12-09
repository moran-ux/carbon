import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';
import orig from '../../.storybook/main';

const here = fileURLToPath(new URL('.', import.meta.url));
const origDir = path.resolve(here, '../../.storybook');
const reactSrc = path.resolve(here, '../../src');
const iconsReact = path.resolve(here, '../../../icons-react/es/index.js');

const config: any = {
  ...orig,
  stories: (orig.stories as string[]).map((s) => path.resolve(origDir, s)),
  // Spring preview: Storybook's iframe is served by the preview proxy
  security: { insecureRemoteIframeEmbed: true },
  async viteFinal(viteConfig: any, options: any) {
    const base = await (orig as any).viteFinal(viteConfig, options);
    return mergeConfig(base, {
      plugins: [
        {
          name: 'spring:same-origin-hmr',
          enforce: 'post',
          // The HMR socket must dial the page's own origin (the preview
          // proxy), not the dev server's port directly.
          configResolved(c: any) {
            const w = c.server && (c.server.ws || c.server.hmr);
            if (w && typeof w === 'object') {
              w.port = undefined;
              w.clientPort = undefined;
              w.path = '/ws';
            }
          },
        },
      ],
      resolve: {
        alias: [
          { find: /^@carbon\/react\/icons$/, replacement: iconsReact },
          { find: /^@carbon\/react$/, replacement: reactSrc + '/index.ts' },
        ],
      },
    });
  },
};
export default config;
