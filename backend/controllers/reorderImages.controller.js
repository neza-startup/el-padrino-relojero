import Accessory from '../models/accessory.model.js';
import Watch from '../models/watch.model.js';

const INVALID_ORDER = 'order must include each image index exactly once';

const sameImages = (left, right) => left.length === right.length
  && left.every((image, index) => image === right[index]);

export const buildImageOrder = (imageCount, input) => {
  if (!Number.isInteger(imageCount) || imageCount < 1) {
    return { error: 'Product has no images' };
  }

  if (Object.hasOwn(input, 'index')) {
    const { index } = input;

    if (!Number.isInteger(index)) {
      return { error: 'index must be an integer' };
    }

    if (index < 0 || index >= imageCount) {
      return { error: 'index is out of range' };
    }

    const order = [...Array(imageCount).keys()];
    const [selected] = order.splice(index, 1);
    order.unshift(selected);

    return { order };
  }

  const { order } = input;

  if (!Array.isArray(order) || order.length !== imageCount) {
    return { error: INVALID_ORDER };
  }

  const seen = new Set();

  for (const index of order) {
    if (!Number.isInteger(index) || index < 0 || index >= imageCount || seen.has(index)) {
      return { error: INVALID_ORDER };
    }

    seen.add(index);
  }

  return { order: order.slice() };
};

const readBody = (body) => {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Provide exactly one of index or order' };
  }

  const keys = Object.keys(body);

  if (keys.length !== 1 || (keys[0] !== 'index' && keys[0] !== 'order')) {
    return { error: 'Provide exactly one of index or order' };
  }

  return keys[0] === 'index' ? { index: body.index } : { order: body.order };
};

export const reorderProductImages = async (Model, label, req, res) => {
  try {
    const requested = readBody(req.body);

    if (requested.error) {
      return res.status(400).json({ error: requested.error });
    }

    const { id } = req.params;
    const product = await Model.findOne({ id })
      .select('id images')
      .maxTimeMS(8_000)
      .lean()
      .exec();

    if (!product) {
      return res.status(404).json({ error: `${label} not found` });
    }

    const currentImages = Array.isArray(product.images) ? product.images.slice() : [];
    const reordered = buildImageOrder(currentImages.length, requested);

    if (reordered.error) {
      return res.status(400).json({ error: reordered.error });
    }

    // Same string values, new positions. Nothing is rewritten, dropped, or duplicated.
    const nextImages = reordered.order.map((index) => currentImages[index]);
    const alreadyInOrder = reordered.order.every((index, position) => index === position);

    if (alreadyInOrder) {
      return res.status(200).json({
        id: product.id,
        imageCount: currentImages.length,
        order: reordered.order
      });
    }

    const updated = await Model.findOneAndUpdate(
      { id, images: currentImages },
      { $set: { images: nextImages } },
      { returnDocument: 'after' }
    )
      .maxTimeMS(8_000)
      .exec();

    if (!updated) {
      const stillThere = await Model.exists({ id }).maxTimeMS(8_000).exec();

      if (!stillThere) {
        return res.status(404).json({ error: `${label} not found` });
      }

      return res.status(409).json({ error: 'Images changed while reordering. Try again.' });
    }

    const savedImages = Array.isArray(updated.images) ? [...updated.images] : [];

    if (!sameImages(savedImages, nextImages)) {
      await Model.updateOne(
        { id, images: savedImages },
        { $set: { images: currentImages } }
      )
        .maxTimeMS(8_000)
        .exec();

      return res.status(500).json({ error: 'Images were not saved intact' });
    }

    return res.status(200).json({
      id: product.id,
      imageCount: savedImages.length,
      order: reordered.order
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const reorderWatchImages = (req, res) => reorderProductImages(Watch, 'Watch', req, res);

export const reorderAccessoryImages = (req, res) => reorderProductImages(Accessory, 'Accessory', req, res);
