import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const appSource = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');

function loadActualCallAI(invokeImpl) {
  const match = appSource.match(
    /async function callAI\(branch, action, payload\) \{\n[\s\S]*?\n\}/
  );
  assert.ok(match, 'callAI must remain present in src/App.jsx');

  const calls = [];
  const supabase = {
    functions: {
      invoke: async (...args) => {
        calls.push(args);
        return invokeImpl(...args);
      },
    },
  };

  const factory = new Function(
    'supabase',
    'AI_FUNCTION_NAME',
    `return (${match[0]});`
  );

  return { callAI: factory(supabase, 'ai-router'), calls };
}

test('callAI forwards the exact branch/action/payload contract', async () => {
  const payload = { incident_id: 'inc-1', evidence: ['timeout'] };
  const { callAI, calls } = loadActualCallAI(async () => ({
    data: { ok: true, provider: 'test-provider', result: { accepted: true } },
    error: null,
  }));

  const response = await callAI('first60', 'first_diagnostic_branch', payload);

  assert.equal(response.ok, true);
  assert.deepEqual(calls, [[
    'ai-router',
    { body: { branch: 'first60', action: 'first_diagnostic_branch', payload } },
  ]]);
});

test('transport/runtime failures remain terminal and preserve error identity', async () => {
  const transportError = new Error('function timeout');
  const { callAI } = loadActualCallAI(async () => ({ data: undefined, error: transportError }));

  await assert.rejects(
    callAI('first60', 'first_diagnostic_branch', {}),
    error => error === transportError
  );
});

test('application failures cannot cross into successful application state', async () => {
  const { callAI } = loadActualCallAI(async () => ({
    data: { ok: false, error: 'provider rejected request' },
    error: null,
  }));

  await assert.rejects(
    callAI('first60', 'first_diagnostic_branch', {}),
    /provider rejected request/
  );
});

test('application failure without text gets a stable explicit failure', async () => {
  const { callAI } = loadActualCallAI(async () => ({ data: { ok: false }, error: null }));

  await assert.rejects(
    callAI('first60', 'first_diagnostic_branch', {}),
    /AI function failed/
  );
});

test('only explicit ok=true responses are returned downstream', async () => {
  const expected = {
    ok: true,
    provider: 'test-provider',
    result: { suggested_branch: 'inspect dependency' },
  };
  const { callAI } = loadActualCallAI(async () => ({ data: expected, error: null }));

  assert.equal(
    await callAI('first60', 'first_diagnostic_branch', {}),
    expected
  );
});
