import express from 'express';
import * as accessoryController from '../controllers/accessory.controller.js';
import { reorderAccessoryImages } from '../controllers/reorderImages.controller.js';
import { requireAdminApiKeyForWrites } from '../middleware/requireAdminApiKey.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(requireAdminApiKeyForWrites);

router.get('/getAccessories', accessoryController.getAllAccessories);
router.get('/getAccessory/:id', accessoryController.getAccessoryById);
router.post('/postAccessory', upload.array('images', 5), accessoryController.postAccessory);
router.put('/updateAccessory/:id', accessoryController.updateAccessory);
router.delete('/deleteAccessory/:id', accessoryController.deleteAccessory);
// Reorder stored photos. Header x-admin-api-key (required on every non-GET route). Body: { "index": 2 } or { "order": [2, 0, 1] }. See README.
router.patch('/reorderAccessoryImages/:id', reorderAccessoryImages);

export default router;
