const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const directories = ['src', 'test', 'scripts'].map((directory) => path.join(root, directory));
const files = [];

function walk(directory) {
  if (!fs.existsSync(directory)) {
    return;
  }

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.isFile() && fullPath.endsWith('.js')) {
      files.push(fullPath);
    }
  }
}

for (const directory of directories) {
  walk(directory);
}

let failed = false;

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    failed = true;
    console.error(`Syntax error: ${path.relative(root, file)}`);
    console.error(result.stderr.trim());
  }
}

if (failed) {
  process.exit(1);
}

console.log(`OK: ${files.length} file JavaScript lolos pemeriksaan sintaks.`);
