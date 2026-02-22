import express from 'express';
import { addStudent, assignTask } from '../controllers/adminController';
import { protect, admin } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/students', protect, admin, addStudent);
router.post('/tasks', protect, admin, assignTask);

export default router;
