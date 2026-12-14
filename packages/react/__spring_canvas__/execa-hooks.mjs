export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'execa' && context.parentURL && context.parentURL.includes('/packages/cli/')) {
    return { url: new URL('./execa-shim.mjs', import.meta.url).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
