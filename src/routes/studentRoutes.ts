import express from 'express';
import { getMyTasks, markTaskComplete } from '../controllers/studentController';
import { protect, student } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/tasks', protect, student, getMyTasks);
router.patch('/tasks/:id/complete', protect, student, markTaskComplete);

export default router;
