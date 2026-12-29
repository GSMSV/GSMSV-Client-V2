import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import openapiTS from 'openapi-typescript';
import ts from 'typescript';
import { parse } from 'yaml';

const revision = '5c57d8bd6f4e1b025206a0d36540b61c8aee2fdc';
const documents = [
  'app', 'app-cell', 'app-deployment', 'app-environment', 'app-service', 'app-variable',
  'audit', 'auth', 'components/common', 'database', 'monitoring', 'network', 'operation',
  'quota', 'team', 'user', 'vm',
];
const root = `https://raw.githubusercontent.com/GSMSV/GSMSV-Contracts-V2/${revision}/openapi`;
const check = process.argv.includes('--check');
const source = process.env.CONTRACTS_OPENAPI_DIR;

async function load(name) {
  if (source) return readFile(resolve(source, name + '.yaml'), 'utf8');
  const response = await fetch(`${root}/${name}.yaml`, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.text();
}

// Each document has its own components namespace (e.g. several distinct Owner schemas).
function componentName(name, key) {
  return name.replace(/[-/]/g, '_') + '_' + key;
}

function qualifyReferences(name, yaml) {
  const spec = parse(yaml);
  return JSON.parse(JSON.stringify(spec, (key, value) => {
    const pointer = value?.$ref;
    if (pointer?.startsWith('#/') && pointer.includes('/properties/')) {
      return pointer.slice(2).split('/').reduce((node, part) => node[part], spec);
    }
    if (key !== '$ref' && !(typeof value === 'string' && value.startsWith('#/components/'))) return value;
    const ref = /^(?:\.\/(.+)\.yaml)?#\/components\/(\w+)\/(\w+)$/.exec(value);
    if (!ref || (ref[1] && !documents.includes(ref[1]))) throw new Error(`Unknown reference: ${value}`);
    return `#/components/${ref[2]}/${componentName(ref[1] ?? name, ref[3])}`;
  }));
}

const schema = { openapi: '3.1.0', info: { title: 'GSMSV', version: revision }, paths: {}, components: {} };
const endpoints = {};
const specs = await Promise.all(documents.map(load));
for (const [index, name] of documents.entries()) {
  const { paths, components } = qualifyReferences(name, specs[index]);
  for (const [group, entries] of Object.entries(components)) {
    const target = schema.components[group] ??= {};
    for (const [key, definition] of Object.entries(entries)) target[componentName(name, key)] = definition;
  }
  for (const [path, entry] of Object.entries(paths)) {
    if (schema.paths[path]) throw new Error(`Duplicate path: ${path}`);
    schema.paths[path] = entry;
    for (const [method, operation] of Object.entries(entry)) {
      if (method === 'parameters') continue;
      const id = operation.operationId;
      if (!id || endpoints[id]) throw new Error(`Missing or duplicate operationId: ${path}`);
      const [status, response] = Object.entries(operation.responses).find(([code]) => /^[23]/.test(code));
      const resolved = response.$ref ? schema.components.responses[response.$ref.split('/').at(-1)] : response;
      const mime = Object.keys(resolved.content ?? {})[0];
      const kind = status.startsWith('3') ? 'redirect' : status === '204' ? 'empty' : {
        'application/json': 'json', 'application/gzip': 'blob', 'text/plain': 'text', 'text/event-stream': 'stream',
      }[mime];
      if (!kind) throw new Error(`Unknown response: ${id} ${status}`);
      endpoints[id] = { method: method.toUpperCase(), path, kind };
    }
  }
}

const header = `// Generated from GSMSV-Contracts-V2@${revision} by npm run contracts:generate.\n`;
const ast = await openapiTS(schema, { defaultNonNullable: false });
const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed });
const file = ts.createSourceFile('api.ts', '', ts.ScriptTarget.Latest);
const types = ast.filter(node => ['components', 'operations'].includes(node.name?.text))
  .map(node => printer.printNode(ts.EmitHint.Unspecified, node, file)).join('\n');
const routes = Object.entries(endpoints).map(([id, { method, path, kind }]) =>
  `  ${id}: { method: '${method}', path: '${path}', kind: '${kind}' },`).join('\n');

async function emit(name, body) {
  const url = new URL('../../src/shared/api/' + name, import.meta.url);
  const content = header + body + '\n';
  if (!check) return writeFile(url, content);
  if ((await readFile(url, 'utf8')).replaceAll('\r\n', '\n') !== content) throw new Error(`Stale file: ${name}`);
}

await emit('contracts.generated.d.ts', types);
await emit('endpoints.generated.ts', `export const endpoints = {\n${routes}\n} as const;`);
console.log(`${Object.keys(endpoints).length} API operations ${check ? 'verified' : 'generated'} at ${revision}.`);
