/* global process */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import http from 'node:http';
import { after, before, beforeEach, describe, it } from 'node:test';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Accessory from '../models/accessory.model.js';
import Watch from '../models/watch.model.js';
import accessoryRoutes from '../routes/accessories.js';
import watchRoutes from '../routes/watches.js';

const ADMIN_KEY = 'reorder-test-key';

const digest = (value) => createHash('sha256').update(value).digest('hex');

const assertSameImages = (actual, expected) => {
  assert.equal(actual.length, expected.length, 'image count changed');
  const actualDigests = actual.map(digest);
  const expectedDigests = expected.map(digest);

  assert.deepEqual(actualDigests, expectedDigests, 'image contents changed');
  assert.deepEqual([...actualDigests].sort(), [...expectedDigests].sort());

  for (let index = 0; index < expected.length; index += 1) {
    if (actual[index] !== expected[index]) {
      throw new Error(`image ${index} is not the original string`);
    }
  }
};

const photo = (label, size) => `data:image/${label};base64,${label.repeat(size)}+/=\nend-${label}`;

const product = (id, images) => ({
  id,
  name: `Name ${id}`,
  description: `Description ${id}`,
  images,
  price: 2500,
  brand: 'Casio',
  bestSeller: false,
  inStock: true,
  isForWoman: false
});

const createApp = () => {
  const app = express();

  app.use(express.json());
  app.use('/api', watchRoutes);
  app.use('/api', accessoryRoutes);

  return app;
};

let server;
let baseUrl;
let mongo;

const send = async (method, path, { key = ADMIN_KEY, body, includeKey = true } = {}) => {
  const headers = {};

  if (includeKey) {
    headers['x-admin-api-key'] = key;
  }

  if (body !== undefined) {
    headers['content-type'] = 'application/json';
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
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

  return { status: response.status, body: parsed, raw };
};

before(async () => {
  delete process.env.MONGODB_URI;

  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  const host = new URL(uri).hostname;

  if (host !== '127.0.0.1' && host !== 'localhost') {
    throw new Error(`Refusing to connect to non-local MongoDB host ${host}`);
  }

  await mongoose.connect(uri, { dbName: 'el-padrino' });

  server = http.createServer(createApp());
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}, { timeout: 180_000 });

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }

  await mongoose.disconnect();

  if (mongo) {
    await mongo.stop();
  }
}, { timeout: 60_000 });

beforeEach(() => {
  process.env.ADMIN_API_KEY = ADMIN_KEY;
});

describe('image reorder routes', () => {
  it('moves a watch image larger than the JSON body limit to the front', async () => {
    const id = 'casio-vintage';
    const images = [photo('jpeg', 150_000), photo('png', 150_000), photo('webp', 8_000)];

    await Watch.create(product(id, images));

    const response = await send('PATCH', `/api/reorderWatchImages/${id}`, {
      body: { index: 2 }
    });
    const saved = await Watch.findOne({ id }).lean();
    const detail = await send('GET', `/api/getWatch/${id}`, { includeKey: false });

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { id, imageCount: 3, order: [2, 0, 1] });
    assert.equal(response.raw.includes('data:image/'), false);
    assertSameImages(saved.images, [images[2], images[0], images[1]]);
    assert.equal(saved.name, `Name ${id}`);
    assert.equal(saved.description, `Description ${id}`);
    assert.equal(saved.price, 2500);
    assert.equal(saved.brand, 'Casio');
    assert.equal(saved.bestSeller, false);
    assert.equal(saved.inStock, true);
    assert.equal(saved.isForWoman, false);
    assert.equal(detail.status, 200);
    assertSameImages(detail.body.images, [images[2], images[0], images[1]]);
  });

  it('applies a full accessory order and keeps duplicate photos', async () => {
    const id = 'pulso-malla';
    const same = 'data:image/png;base64,SAME+/=';
    const other = 'data:image/png;base64,OTHER+/=';
    const images = [same, other, same];

    await Accessory.create(product(id, images));

    const response = await send('PATCH', `/api/reorderAccessoryImages/${id}`, {
      body: { order: [2, 0, 1] }
    });
    const saved = await Accessory.findOne({ id }).lean();

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { id, imageCount: 3, order: [2, 0, 1] });
    assertSameImages(saved.images, [same, same, other]);
    assert.equal(saved.images[0], images[2]);
    assert.equal(saved.images[1], images[0]);
    assert.equal(saved.images[2], images[1]);
  });

  it('reorders a watch without changing an accessory that uses the same slug', async () => {
    const id = 'shared-slug';

    await Watch.create(product(id, ['w0', 'w1', 'w2']));
    await Accessory.create(product(id, ['a0', 'a1', 'a2']));

    const response = await send('PATCH', `/api/reorderWatchImages/${id}`, {
      body: { index: 1 }
    });
    const watch = await Watch.findOne({ id }).lean();
    const accessory = await Accessory.findOne({ id }).lean();

    assert.equal(response.status, 200);
    assertSameImages(watch.images, ['w1', 'w0', 'w2']);
    assertSameImages(accessory.images, ['a0', 'a1', 'a2']);
  });

  it('leaves a watch unchanged when index 0 is already first', async () => {
    const id = 'already-first';
    const images = ['front', 'back'];
    const created = await Watch.create(product(id, images));
    const response = await send('PATCH', `/api/reorderWatchImages/${id}`, {
      body: { index: 0 }
    });
    const saved = await Watch.findOne({ id }).lean();

    assert.equal(response.status, 200);
    assert.deepEqual(response.body.order, [0, 1]);
    assertSameImages(saved.images, images);
    assert.equal(new Date(saved.updatedAt).getTime(), new Date(created.updatedAt).getTime());
  });

  it('rejects bad input without writing', async () => {
    const id = 'bad-input';
    const images = ['one', 'two', 'three'];
    const created = await Watch.create(product(id, images));
    const requests = [
      { index: 3 },
      { index: -1 },
      { index: 1.5 },
      { index: '1' },
      { order: [0, 0, 1] },
      { order: [0, 1] },
      { index: 1, order: [1, 0, 2] },
      { index: 1, images: ['tampered'] },
      {}
    ];

    for (const body of requests) {
      const response = await send('PATCH', `/api/reorderWatchImages/${id}`, { body });
      assert.equal(response.status, 400, JSON.stringify(body));
    }

    const saved = await Watch.findOne({ id }).lean();

    assertSameImages(saved.images, images);
    assert.equal(new Date(saved.updatedAt).getTime(), new Date(created.updatedAt).getTime());
  });

  it('rejects a bad body before treating a missing product as not found', async () => {
    const response = await send('PATCH', '/api/reorderWatchImages/does-not-exist', {
      body: { images: ['tampered'] }
    });

    assert.equal(response.status, 400);
  });

  it('returns 404 for an unknown product and 400 when it has no images', async () => {
    const missing = await send('PATCH', '/api/reorderAccessoryImages/missing-strap', {
      body: { index: 0 }
    });
    const created = await Accessory.create(product('no-photos', []));
    const empty = await send('PATCH', '/api/reorderAccessoryImages/no-photos', {
      body: { index: 0 }
    });
    const saved = await Accessory.findOne({ id: 'no-photos' }).lean();

    assert.equal(missing.status, 404);
    assert.equal(empty.status, 400);
    assert.deepEqual(saved.images, []);
    assert.equal(new Date(saved.updatedAt).getTime(), new Date(created.updatedAt).getTime());
  });

  it('refuses requests unless ADMIN_API_KEY is set and the header matches', async () => {
    const id = 'locked';
    const images = ['one', 'two'];
    const created = await Watch.create(product(id, images));
    const wrong = await send('PATCH', `/api/reorderWatchImages/${id}`, {
      key: 'wrong-key',
      body: { index: 1 }
    });
    const missing = await send('PATCH', `/api/reorderAccessoryImages/${id}`, {
      includeKey: false,
      body: { index: 1 }
    });

    delete process.env.ADMIN_API_KEY;
    const unconfigured = await send('PATCH', `/api/reorderWatchImages/${id}`, {
      key: 'anything',
      body: { index: 1 }
    });

    process.env.ADMIN_API_KEY = '   ';
    const blank = await send('PATCH', `/api/reorderAccessoryImages/no-such`, {
      key: '   ',
      body: { index: 0 }
    });
    const saved = await Watch.findOne({ id }).lean();

    assert.equal(wrong.status, 401);
    assert.equal(missing.status, 401);
    assert.equal(unconfigured.status, 503);
    assert.equal(blank.status, 503);
    assertSameImages(saved.images, images);
    assert.equal(new Date(saved.updatedAt).getTime(), new Date(created.updatedAt).getTime());
  });

  it('does not require the admin key on the existing read and write routes', async () => {
    const missingId = new mongoose.Types.ObjectId().toHexString();
    const list = await send('GET', '/api/getWatches', { includeKey: false });
    const update = await send('PUT', `/api/updateWatch/${missingId}`, {
      includeKey: false,
      body: { name: 'Changed', images: ['should-not-matter'] }
    });
    const remove = await send('DELETE', `/api/deleteAccessory/${missingId}`, {
      includeKey: false
    });

    assert.equal(list.status, 200);
    assert.equal(Array.isArray(list.body), true);
    assert.equal(update.status, 404);
    assert.deepEqual(update.body, { error: 'Watch not found' });
    assert.equal(remove.status, 404);
    assert.deepEqual(remove.body, { error: 'Accessory not found' });
  });
});
