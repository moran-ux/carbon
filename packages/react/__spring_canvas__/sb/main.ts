import path from 'node:path';
import { fileURLToPath } from 'node:url';
import orig from '../../.storybook/main';

const origDir = path.resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../../.storybook'
);
const config: any = {
  ...orig,
  stories: (orig.stories as string[]).map((s) => path.resolve(origDir, s)),
  security: { insecureRemoteIframeEmbed: true },
};
export default config;
