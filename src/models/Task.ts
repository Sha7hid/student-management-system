import mongoose, { Schema, Document } from 'mongoose';

export interface ITask extends Document {
    title: string;
    description: string;
    studentId: mongoose.Types.ObjectId;
    dueDate: Date;
    status: 'pending' | 'completed' | 'overdue';
}

const taskSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'completed', 'overdue'], default: 'pending' }
}, { timestamps: true });

export default mongoose.model<ITask>('Task', taskSchema);
