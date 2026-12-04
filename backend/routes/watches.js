import express from 'express';
import { reorderWatchImages } from '../controllers/reorderImages.controller.js';
import * as watchController from '../controllers/watch.controller.js';
import { requireAdminApiKey } from '../middleware/requireAdminApiKey.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/getWatches', watchController.getAllWatches);
router.get('/getWatch/:id', watchController.getWatchById);
router.post('/postWatch', upload.array('images', 5), watchController.postWatch);
router.put('/updateWatch/:id', watchController.updateWatch);
router.delete('/deleteWatch/:id', watchController.deleteWatch);
// Reorder stored photos. Header x-admin-api-key. Body: { "index": 2 } or { "order": [2, 0, 1] }. See README.
router.patch('/reorderWatchImages/:id', requireAdminApiKey, reorderWatchImages);

export default router;
