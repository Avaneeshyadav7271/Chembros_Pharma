import express from 'express';
import { getPublicContent } from '../controllers/contentController.js';

const router = express.Router();

router.get('/', getPublicContent);

export default router;
