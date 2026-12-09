import express from 'express';
import {
  getPublicProducts,
  getPublicProductById,
  getPublicProductBySlug
} from '../controllers/productController.js';

const router = express.Router();

router.get('/', getPublicProducts);
router.get('/slug/:slug', getPublicProductBySlug);
router.get('/:id', getPublicProductById);

export default router;
