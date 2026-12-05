/* global process */
import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';

process.env.VERCEL = '1';
delete process.env.MONGODB_URI;

const { default: app } = await import('../index.js');

const DUMMY_KEY = 'dummy-admin-key';

const writeRoutes = [
  ['POST', '/api/postWatch'],
  ['PUT', '/api/updateWatch/000000000000000000000000'],
  ['DELETE', '/api/deleteWatch/000000000000000000000000'],
  ['PATCH', '/api/reorderWatchImages/casio-vintage'],
  ['POST', '/api/postAccessory'],
  ['PUT', '/api/updateAccessory/000000000000000000000000'],
  ['DELETE', '/api/deleteAccessory/000000000000000000000000'],
  ['PATCH', '/api/reorderAccessoryImages/pulso-malla']
];

let server;
let baseUrl;

const send = async (method, path, { key, body, headers = {} } = {}) => {
  const requestHeaders = { ...headers };

  if (key !== undefined) {
    requestHeaders['x-admin-api-key'] = key;
  }

  if (body !== undefined) {
    requestHeaders['content-type'] = 'application/json';
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const raw = await response.text();
  let parsed = raw;

  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = raw;
    }
  }

  return { status: response.status, body: parsed, headers: response.headers };
};

before(async () => {
  delete process.env.MONGODB_URI;
  process.env.ADMIN_API_KEY = DUMMY_KEY;

  server = http.createServer(app);
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!server) {
    return;
  }

  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

describe('mounted write API', () => {
  it('allows the admin header on preflight and keeps reads off the auth check', async () => {
    const preflight = await send('OPTIONS', '/api/updateWatch/000000000000000000000000', {
      headers: {
        origin: 'https://catalog.example',
        'access-control-request-method': 'PUT',
        'access-control-request-headers': 'content-type,x-admin-api-key'
      }
    });
    const health = await send('GET', '/api/health');
    const list = await send('GET', '/api/getWatches');
    const home = await send('GET', '/');

    assert.equal(preflight.status, 204);
    assert.match(preflight.headers.get('access-control-allow-headers'), /x-admin-api-key/i);
    assert.match(preflight.headers.get('access-control-allow-headers'), /content-type/i);
    assert.match(preflight.headers.get('access-control-allow-methods'), /PUT/);
    assert.equal(health.status, 503);
    assert.equal(health.body.status, 'error');
    assert.equal(health.body.database, 'disconnected');
    assert.equal(list.status, 503);
    assert.equal(list.body.error, 'La base de datos no está disponible. Intenta de nuevo en unos segundos.');
    assert.equal(home.status, 503);
    assert.notEqual(health.body.error, 'Unauthorized');
  });

  it('rejects every write without a matching key and lets a dummy key through to the database check', async () => {
    delete process.env.MONGODB_URI;

    for (const [method, path] of writeRoutes) {
      const missing = await send(method, path, { body: { price: 1 } });
      const wrong = await send(method, path, { key: 'wrong-key', body: { price: 1 } });

      assert.equal(missing.status, 401, `${method} ${path} missing key`);
      assert.deepEqual(missing.body, { error: 'Unauthorized' });
      assert.equal(wrong.status, 401, `${method} ${path} wrong key`);
      assert.deepEqual(wrong.body, { error: 'Unauthorized' });
    }

    delete process.env.ADMIN_API_KEY;
    const unconfigured = await send('PUT', '/api/updateWatch/000000000000000000000000', {
      key: DUMMY_KEY,
      body: { price: 1 }
    });

    process.env.ADMIN_API_KEY = DUMMY_KEY;
    const accepted = await send('PUT', '/api/updateAccessory/000000000000000000000000', {
      key: DUMMY_KEY,
      body: { name: 'Strap', price: 900 }
    });

    assert.equal(unconfigured.status, 503);
    assert.deepEqual(unconfigured.body, { error: 'ADMIN_API_KEY is not configured' });
    assert.equal(accepted.status, 503);
    assert.equal(accepted.body.error, 'La base de datos no está disponible. Intenta de nuevo en unos segundos.');
  });
});
