import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const f = fileURLToPath(new URL('../../../node_modules/storybook/dist/core-server/index.js', import.meta.url));
let s = fs.readFileSync(f, 'utf8');
const from = 'frame-ancestors ${FRAME_ANCESTORS}';
if (s.includes(from)) {
  s = s.replace(from, 'frame-ancestors *');
  fs.writeFileSync(f, s);
  console.log('patched storybook frame-ancestors');
} else console.log('already patched or not found');
