import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const reg = fileURLToPath(new URL('./execa-register.mjs', import.meta.url));
const scopes = ['icons-react','themes','motion','feature-flags','utilities-react','utilities'].map((s) => `--scope=@carbon/${s}`);
const r = spawnSync('yarn', ['run', '-T', 'lerna', 'run', 'build', ...scopes, '--include-dependencies'], {
  stdio: 'inherit',
  env: { ...process.env, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import ${pathToFileURL(reg).href}` },
});
process.exit(r.status ?? 1);
