import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const craftRoot = fileURLToPath(new URL('../craft/', import.meta.url));
const seedPath = path.join(craftRoot, 'seeds', 'formie-starters.sql.gz');
const projectConfigPath = path.join(craftRoot, 'config', 'project', 'project.yaml');
const composerLockPath = path.join(craftRoot, 'composer.lock');

const sql = gunzipSync(await readFile(seedPath)).toString('utf8');
const projectYaml = await readFile(projectConfigPath, 'utf8');
const composerLock = JSON.parse(await readFile(composerLockPath, 'utf8'));

const problems = [];

function expect(label, actual, expected) {
  if (actual !== expected) {
    problems.push(`${label}: seed has ${actual ?? 'nothing'}, expected ${expected ?? 'nothing'}`);
  }
}

// Split a SQL VALUES list such as `(1,'a',NULL),(2,'b\'c',NULL)` into rows of string or null values.
function parseRows(values) {
  const rows = [];
  let row = null;
  let index = 0;

  while (index < values.length) {
    const char = values[index];

    if (char === '(') {
      row = [];
      index++;
    } else if (char === ')') {
      rows.push(row);
      row = null;
      index++;
    } else if (char === ',' || char === ';' || /\s/.test(char)) {
      index++;
    } else if (char === "'") {
      let value = '';
      index++;

      while (values[index] !== "'") {
        if (values[index] === '\\') {
          index++;
        }

        value += values[index];
        index++;
      }

      row.push(value);
      index++;
    } else {
      const end = values.slice(index).search(/[,)]/);
      const value = values.slice(index, index + end);
      row.push(value === 'NULL' ? null : value);
      index += end;
    }
  }

  return rows;
}

function readTable(table) {
  const createMatch = sql.match(new RegExp(`CREATE TABLE \`${table}\` \\(([\\s\\S]*?)\\n\\)`));
  const insertMatch = sql.match(new RegExp(`INSERT INTO \`${table}\` VALUES (.*);\\n`));

  if (!createMatch || !insertMatch) {
    throw new Error(`The seed has no ${table} table data.`);
  }

  const columns = [...createMatch[1].matchAll(/^\s+`([^`]+)`/gm)].map((match) => match[1]);

  return parseRows(insertMatch[1]).map((row) => Object.fromEntries(columns.map((column, i) => [column, row[i]])));
}

// Read `schemaVersion` values from project.yaml without a YAML dependency, relying on Craft's fixed two-space indent.
function readYamlSchemaVersions() {
  const versions = { plugins: {} };
  let section = null;
  let plugin = null;

  for (const line of projectYaml.split('\n')) {
    const topLevel = line.match(/^([A-Za-z]\w*):/);

    if (topLevel) {
      section = topLevel[1];
      plugin = null;
      continue;
    }

    if (section === 'system') {
      const match = line.match(/^ {2}schemaVersion: (\S+)/);

      if (match) {
        versions.system = match[1];
      }
    } else if (section === 'plugins') {
      const handle = line.match(/^ {2}([\w-]+):\s*$/);
      const match = line.match(/^ {4}schemaVersion: (\S+)/);

      if (handle) {
        plugin = handle[1];
      } else if (match && plugin) {
        versions.plugins[plugin] = match[1];
      }
    }
  }

  return versions;
}

const yamlVersions = readYamlSchemaVersions();
const lockedPackages = new Map(composerLock.packages.map((pkg) => [pkg.name, pkg]));
const lockedPlugins = new Map(
  composerLock.packages
    .filter((pkg) => pkg.type === 'craft-plugin' && pkg.extra?.handle)
    .map((pkg) => [pkg.extra.handle, pkg]),
);

const [info] = readTable('info');
const plugins = readTable('plugins');
const projectConfig = new Map(readTable('projectconfig').map((row) => [row.path, row.value]));
const configValue = (configPath) => (projectConfig.has(configPath) ? JSON.parse(projectConfig.get(configPath)) : undefined);

expect('Craft version', info.version, lockedPackages.get('craftcms/cms')?.version);
expect('Craft schema version', info.schemaVersion, yamlVersions.system);
expect('Craft project config schema version', configValue('system.schemaVersion'), yamlVersions.system);

for (const handle of new Set([...Object.keys(yamlVersions.plugins), ...plugins.map((row) => row.handle)])) {
  const row = plugins.find((plugin) => plugin.handle === handle);
  const name = lockedPlugins.get(handle)?.name ?? handle;

  expect(`${name} version`, row?.version, lockedPlugins.get(handle)?.version);
  expect(`${name} schema version`, row?.schemaVersion, yamlVersions.plugins[handle]);
  expect(`${name} project config schema version`, configValue(`plugins.${handle}.schemaVersion`), yamlVersions.plugins[handle]);
}

if (problems.length) {
  console.error('The Craft seed does not match the committed Composer lock and project config:\n');
  problems.forEach((problem) => console.error(`- ${problem}`));
  console.error('\nRefresh the seed against the locked packages. See "Refreshing the Seed" in craft/README.md.');
  process.exit(1);
}

console.log(`Seed matches composer.lock and project.yaml (Craft ${info.version}, ${plugins.length} plugins).`);
