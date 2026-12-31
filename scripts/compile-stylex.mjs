import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(resolve(root, 'package.json'));
const babel = require('@babel/core');
const stylexBabelPlugin = require('@stylexjs/babel-plugin');
const plugin = stylexBabelPlugin.default || stylexBabelPlugin;

const pluginOpts = {
  dev: false,
  runtimeInjection: false,
  genConditionalClasses: true,
  treeshakeCompensation: true,
  unstable_moduleResolution: {
    type: 'commonJS',
    rootDir: root,
  },
};

const tokensPath = resolve(root, 'src/tokens.stylex.js');
const srcPath = resolve(root, 'src/kallpa-stylex.src.js');

const tokensOut = await babel.transformAsync(readFileSync(tokensPath, 'utf8'), {
  filename: tokensPath,
  plugins: [[plugin, pluginOpts]],
});
const srcOut = await babel.transformAsync(readFileSync(srcPath, 'utf8'), {
  filename: srcPath,
  plugins: [[plugin, pluginOpts]],
});

const allRules = [
  ...(tokensOut?.metadata?.stylex || []),
  ...(srcOut?.metadata?.stylex || []),
];
const css = plugin.processStylexRules(allRules, true);

writeFileSync(
  resolve(root, 'stylex-generated.css'),
  `/* Compiled by Meta StyleX (@stylexjs/babel-plugin). Zero-runtime atomic CSS. */\n${css}\n`,
  'utf8',
);

const extractMap = (code, varName) => {
  const re = new RegExp(`const\\s+${varName}\\s*=\\s*(\\{[\\s\\S]*?\\n\\});`);
  const match = code.match(re);
  if (!match) return {};
  const entries = {};
  const entryRe = /(\w+)\s*:\s*\{([\s\S]*?)\}/g;
  let em;
  while ((em = entryRe.exec(match[1])) !== null) {
    const key = em[1];
    const body = em[2];
    const classes = [];
    const propRe = /:\s*"([^"]+)"/g;
    let pm;
    while ((pm = propRe.exec(body)) !== null) {
      classes.push(pm[1]);
    }
    entries[key] = classes.join(' ');
  }
  return entries;
};

const classMaps = {
  wizard: extractMap(srcOut.code, 'wizardStyles'),
  section: extractMap(srcOut.code, 'sectionStyles'),
};

writeFileSync(
  resolve(root, 'stylex-classes.js'),
  `/* Compiled by Meta StyleX (@stylexjs/babel-plugin) — zero-runtime class map. */\nwindow.STYLEX = ${JSON.stringify(classMaps, null, 2)};\n`,
  'utf8',
);

console.log(`StyleX compiled: ${allRules.length} atomic rules -> stylex-generated.css & stylex-classes.js`);
