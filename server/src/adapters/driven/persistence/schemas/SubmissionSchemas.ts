import mongoose, {Schema, Document} from 'mongoose';

export interface ISubmissionDoc extends Document {
    studentId: string;
    studentName?: string;
    answers: Map<string, string>;
    score?: number;
    status: string;
    rank: string;
    processedAt: Date;
}

const SubmissionSchema = new Schema({
    studentId:{type: String, required: true, index: true},
    studentName:{type: String},
    answers:{
        type: Map,
        of: String
    },

    score:{type: Number},
    status:{type: String},
    rank: {type: String},
    processedAt:{type: Date, default: Date.now}
});

export const SubmissionModel = mongoose.model<ISubmissionDoc>('Submission',SubmissionSchema);