import { Request, Response } from 'express';
import User from '../models/User';
import Task from '../models/Task';

// @desc    Add a new student
// @route   POST /api/admin/students
// @access  Private/Admin
export const addStudent = async (req: Request, res: Response): Promise<void> => {
    const { name, email, department, password } = req.body;

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            res.status(400).json({ message: 'Student already exists' });
            return;
        }

        const student = await User.create({
            name,
            email,
            department,
            password,
            role: 'student',
        });

        if (student) {
            res.status(201).json({
                _id: student._id,
                name: student.name,
                email: student.email,
                department: student.department,
                role: student.role,
            });
        } else {
            res.status(400).json({ message: 'Invalid student data' });
        }
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};

// @desc    Assign a task to a student
// @route   POST /api/admin/tasks
// @access  Private/Admin
export const assignTask = async (req: Request, res: Response): Promise<void> => {
    const { title, description, studentId, dueDate } = req.body;

    try {
        const student = await User.findById(studentId);
        if (!student || student.role !== 'student') {
            res.status(404).json({ message: 'Student not found' });
            return;
        }

        const task = await Task.create({
            title,
            description,
            studentId,
            dueDate,
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: (error as Error).message });
    }
};
