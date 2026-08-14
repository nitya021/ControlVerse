import express from 'express';
import { getInterests, deleteInterest } from '../controllers/interestController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, getInterests);
router.delete('/:id', authMiddleware, deleteInterest);

export default router;
