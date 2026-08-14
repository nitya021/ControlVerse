import express from 'express';
import { handleSearch } from '../controllers/searchController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authMiddleware, handleSearch);

export default router;
