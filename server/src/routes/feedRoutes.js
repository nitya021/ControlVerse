import express from 'express';
import { getPersonalizedFeed } from '../controllers/feedController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, getPersonalizedFeed);

export default router;
