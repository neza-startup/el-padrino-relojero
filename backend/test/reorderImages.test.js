import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildImageOrder, reorderProductImages } from '../controllers/reorderImages.controller.js';

const query = (result) => {
  const pending = {
    select() { return pending; },
    lean() { return pending; },
    maxTimeMS() { return pending; },
    exec() { return Promise.resolve(result); }
  };

  return pending;
};

const respond = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };

  return res;
};

describe('buildImageOrder', () => {
  it('moves an index to the front without dropping the others', () => {
    assert.deepEqual(buildImageOrder(4, { index: 2 }), { order: [2, 0, 1, 3] });
    assert.deepEqual(buildImageOrder(3, { index: 0 }), { order: [0, 1, 2] });
    assert.deepEqual(buildImageOrder(1, { index: 0 }), { order: [0] });
  });

  it('accepts a permutation and returns a copy', () => {
    const order = [2, 0, 1];
    const result = buildImageOrder(3, { order });

    assert.deepEqual(result, { order: [2, 0, 1] });
    result.order[0] = 9;
    assert.deepEqual(order, [2, 0, 1]);
  });

  it('rejects indexes that would lose or duplicate an image', () => {
    assert.equal(buildImageOrder(0, { index: 0 }).error, 'Product has no images');
    assert.equal(buildImageOrder(3, { index: -1 }).error, 'index is out of range');
    assert.equal(buildImageOrder(3, { index: 3 }).error, 'index is out of range');
    assert.equal(buildImageOrder(3, { index: 1.5 }).error, 'index must be an integer');
    assert.equal(buildImageOrder(3, { index: '1' }).error, 'index must be an integer');
    assert.equal(buildImageOrder(3, { order: [0, 0, 1] }).error, 'order must include each image index exactly once');
    assert.equal(buildImageOrder(3, { order: [0, 1] }).error, 'order must include each image index exactly once');
    assert.equal(buildImageOrder(3, { order: [0, 1, 2, 3] }).error, 'order must include each image index exactly once');
    assert.equal(buildImageOrder(3, { order: [1, 2, -1] }).error, 'order must include each image index exactly once');
    assert.equal(buildImageOrder(3, { order: '1,0,2' }).error, 'order must include each image index exactly once');
  });
});

describe('reorderProductImages', () => {
  it('updates only the image order and does not return image data', async () => {
    const images = ['data:image/jpeg;base64,aaa', 'data:image/jpeg;base64,bbb', 'data:image/jpeg;base64,ccc'];
    let written = null;
    const model = {
      findOne() {
        return query({ id: 'casio-vintage', images: images.slice() });
      },
      findOneAndUpdate(filter, update) {
        written = { filter, update };
        return query({ id: 'casio-vintage', images: update.$set.images.slice() });
      }
    };
    const res = respond();

    await reorderProductImages(model, 'Watch', {
      params: { id: 'casio-vintage' },
      body: { index: 2 }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      id: 'casio-vintage',
      imageCount: 3,
      order: [2, 0, 1]
    });
    assert.deepEqual(written.filter.images, images);
    assert.deepEqual(written.update.$set.images, [images[2], images[0], images[1]]);
    assert.equal(written.update.$set.images[0], images[2]);
    assert.equal(JSON.stringify(res.body).includes('base64'), false);
  });

  it('does not write when the requested order is already in place', async () => {
    let written = false;
    const model = {
      findOne() {
        return query({ id: 'already', images: ['a', 'b'] });
      },
      findOneAndUpdate() {
        written = true;
        return query(null);
      }
    };
    const res = respond();

    await reorderProductImages(model, 'Watch', {
      params: { id: 'already' },
      body: { order: [0, 1] }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(written, false);
    assert.deepEqual(res.body.order, [0, 1]);
  });

  it('rejects a body that includes anything besides index or order', async () => {
    let lookedUp = false;
    const model = {
      findOne() {
        lookedUp = true;
        return query(null);
      }
    };
    const res = respond();

    await reorderProductImages(model, 'Watch', {
      params: { id: 'missing' },
      body: { index: 1, images: ['tampered'] }
    }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(lookedUp, false);
  });

  it('returns 404 when the product does not exist', async () => {
    const res = respond();

    await reorderProductImages({
      findOne() {
        return query(null);
      }
    }, 'Accessory', {
      params: { id: 'missing' },
      body: { index: 0 }
    }, res);

    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { error: 'Accessory not found' });
  });

  it('returns 409 when the images change before the write', async () => {
    const res = respond();

    await reorderProductImages({
      findOne() {
        return query({ id: 'slug', images: ['a', 'b'] });
      },
      findOneAndUpdate() {
        return query(null);
      },
      exists() {
        return query({ _id: 'still-there' });
      }
    }, 'Watch', {
      params: { id: 'slug' },
      body: { index: 1 }
    }, res);

    assert.equal(res.statusCode, 409);
  });

  it('restores the previous images when the saved values differ', async () => {
    let restored = null;
    const images = ['a', 'b', 'c'];
    const res = respond();

    await reorderProductImages({
      findOne() {
        return query({ id: 'slug', images: images.slice() });
      },
      findOneAndUpdate() {
        return query({ id: 'slug', images: ['changed', 'b', 'c'] });
      },
      updateOne(filter, update) {
        restored = { filter, update };
        return query({ acknowledged: true });
      }
    }, 'Watch', {
      params: { id: 'slug' },
      body: { index: 2 }
    }, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { error: 'Images were not saved intact' });
    assert.deepEqual(restored.filter.images, ['changed', 'b', 'c']);
    assert.deepEqual(restored.update.$set.images, images);
  });
});
