import { Response } from 'express';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/authMiddleware';

// @desc    Get logged in student tasks
// @route   GET /api/student/tasks
// @access  Private/Student
export const getMyTasks = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tasks = await Task.find({ studentId: req.user?._id });

        const now = new Date();
        const tasksWithDynamicStatus = tasks.map(task => {
            let status = task.status;
            if (status === 'pending' && new Date(task.dueDate) < now) {
                status = 'overdue';
            }
            return {
                ...task.toObject(),
                status
            };
        });

        res.json(tasksWithDynamicStatus);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};

// @desc    Update task status to completed
// @route   PATCH /api/student/tasks/:id/complete
// @access  Private/Student
export const markTaskComplete = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);

        if (task) {
            if (task.studentId.toString() !== req.user?._id?.toString()) {
                res.status(401).json({ message: 'Not authorized to update this task' });
                return;
            }

            task.status = 'completed';
            const updatedTask = await task.save();
            res.json(updatedTask);
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};
