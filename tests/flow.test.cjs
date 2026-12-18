const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const nodes = JSON.parse(fs.readFileSync(path.join(root, 'Node-red.json'), 'utf8'));
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
const run = (id, msg, values = {}) => {
  const errors = [];
  const env = { get: (name) => values[name] };
  const node = { error: (message) => errors.push(message) };
  const result = new Function('msg', 'env', 'node', byId[id].func)(msg, env, node);
  return { result, errors };
};

test('weather request requires an environment key and encodes configuration', () => {
  const missing = run('configure-weather-request', {});
  assert.equal(missing.result, null);
  assert.equal(missing.errors.length, 1);
  const { result } = run('configure-weather-request', {}, {
    OPENWEATHER_API_KEY: 'example key', OPENWEATHER_CITY: 'São Paulo',
  });
  const url = new URL(result.url);
  assert.equal(url.searchParams.get('appid'), 'example key');
  assert.equal(url.searchParams.get('q'), 'São Paulo');
  assert.equal(url.searchParams.get('units'), 'metric');
  assert.equal(byId['51b6569494970ebe'].url, '');
});

test('only successful weather responses reach both gauges', () => {
  assert.equal(run('check-weather-response', { statusCode: 401, payload: {} }).result, null);
  assert.equal(run('check-weather-response', { statusCode: 200, payload: { main: {} } }).result, null);
  const msg = { statusCode: 200, payload: { main: { temp: 21.4, humidity: 65 } } };
  assert.equal(run('check-weather-response', msg).result, msg);
  assert.deepEqual(byId['check-weather-response'].wires[0].sort(), ['575ff98fd1dc9cc7', '8e73b977f3f4b4bf']);
});

test('simulated LED resistor terminates at ground', () => {
  const diagram = JSON.parse(fs.readFileSync(path.join(root, 'Wokwi', 'diagram.json'), 'utf8'));
  assert.ok(diagram.connections.some(([a, b]) => a === 'r2:1' && b === 'bb1:bn.12'));
});

test('Arduino telemetry updates the internal gauges and status', () => {
  const payload = JSON.stringify({ active: true, motion: false, led: true, temperature: 24.1, humidity: 58 });
  const { result, errors } = run('arduino-validate', { payload });
  assert.equal(errors.length, 0);
  assert.equal(result[0].payload, 24.1);
  assert.equal(result[1].payload, 58);
  assert.match(result[2].payload, /LED: ligado/);
  assert.deepEqual(byId['arduino-serial'].wires, [['arduino-validate']]);
});

test('missing sensor readings keep gauges unchanged and flag stale values', () => {
  const payload = JSON.stringify({ active: false, motion: false, led: false, temperature: null, humidity: null });
  const { result } = run('arduino-validate', { payload });
  assert.equal(result[0], null);
  assert.equal(result[1], null);
  assert.match(result[2].payload, /valores anteriores/);
});

test('malformed and incomplete telemetry is rejected', () => {
  for (const payload of ['not json', '{}', JSON.stringify({ active: true, motion: true, led: false, temperature: 22, humidity: 150 })]) {
    const { result, errors } = run('arduino-validate', { payload });
    assert.equal(result, null);
    assert.equal(errors.length, 1);
  }
});
