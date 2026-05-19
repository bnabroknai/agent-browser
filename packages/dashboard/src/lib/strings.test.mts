import assert from 'node:assert';
import { test } from 'node:test';
import { truncate } from './strings.ts';

test('truncate function', async (t) => {
  await t.test('should not truncate if string is shorter than max', () => {
    assert.strictEqual(truncate('hello', 10), 'hello');
  });

  await t.test('should not truncate if string is equal to max', () => {
    assert.strictEqual(truncate('hello', 5), 'hello');
  });

  await t.test('should truncate if string is longer than max', () => {
    assert.strictEqual(truncate('hello world', 5), 'hello...');
  });

  await t.test('should handle empty string', () => {
    assert.strictEqual(truncate('', 5), '');
  });

  await t.test('should handle max of 0', () => {
    assert.strictEqual(truncate('hello', 0), '...');
  });

  await t.test('should handle max being negative', () => {
    // Current implementation: s.length > max ? s.slice(0, max) + "..." : s
    // If max is -1, s.length (e.g. 5) > -1 is true.
    // s.slice(0, -1) + "..." will return "hell..."
    assert.strictEqual(truncate('hello', -1), 'hell...');
  });
});
