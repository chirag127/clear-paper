import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { root } from '../../scripts/lib/tokens.ts';

const css = readFileSync(new URL('browser/userstyle/clear-paper.user.css', root), 'utf8');
const header = css.slice(0, css.indexOf('==/UserStyle=='));

test('userstyle header names the author and the support URL', () => {
  assert.match(header, /^@author\s+Chirag Singhal \(https:\/\/github\.com\/chirag127\)$/m);
  assert.match(header, /^@supportURL\s+https:\/\/github\.com\/chirag127\/clear-paper$/m);
});
