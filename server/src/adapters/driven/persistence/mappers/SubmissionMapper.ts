import { Submission } from "../../../../core/domain/Submission.js";
import { SubmissionStatus, SubmissionRank } from "../../../../core/domain/Submission.js";
import type { ISubmissionDoc } from "../schemas/SubmissionSchemas.js";

export class SubmissionMapper{
    // 1. dich tu MongoDB sang Core (de service dung)
    static toDomain(doc: ISubmissionDoc): Submission{
        //MongoDB luu answer dang Map, core dung Object --> phai chuyen doi
        const answersObj = doc.answers instanceof Map 
        ? Object.fromEntries(doc.answers) 
        : doc.answers; // fallback neu mongo tra ve object
        
        return new Submission({
            id: doc._id.toString(),// chuyen ObjectId cua mongo --> String
            studentId: doc.studentId,
            studentName:doc.studentName,
            answers: answersObj as any,
            score: doc.score,
            status: doc.status as SubmissionStatus,
            rank: doc.rank as SubmissionRank,
            processedAt: doc.processedAt
        });
    }

    //2. dich tu core sang MongoDB(de luu xuong DB)
    static toPersistence(entity: Submission): any{
        return{
            studentId: entity.studentId,
            studentName: entity.studentName,
            answers: entity.answers,
            score: entity.score,
            status: entity.status,
            rank: entity.rank,
            processedAt: entity.processedAt
        };
    }
}