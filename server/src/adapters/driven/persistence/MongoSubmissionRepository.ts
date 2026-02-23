import type { ISubmissionRepository } from "../../../core/application/ports/out/ISubmissionRepository.js";
import { Submission } from "../../../core/domain/Submission.js";
import { SubmissionModel } from "./schemas/SubmissionSchemas.js";
import { SubmissionMapper } from "./mappers/SubmissionMapper.js";

export class MongoSubmissionRepository implements ISubmissionRepository{
    async findByStudentId(studentId: string): Promise<Submission | null> {
        const doc = await SubmissionModel.findOne({studentId});
        if(!doc){
            return null;
        }
        return SubmissionMapper.toDomain(doc);
    }

    async save(submission: Submission): Promise<void> {
        const rawData = SubmissionMapper.toPersistence(submission);
        await SubmissionModel.findOneAndUpdate(
            {studentId: rawData.studentId},
            rawData,
            {upsert:true, new:true}
        );
    }

    async getAll(): Promise<Submission[]> {
        const docs = await SubmissionModel.find().sort({processedAt: -1});
        return docs.map(doc => SubmissionMapper.toDomain(doc));
    }
}