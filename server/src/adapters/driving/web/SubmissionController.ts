import type {Request, Response} from 'express';
import type { IGradingUseCase } from '../../../core/application/ports/in/IGradingUseCase.js';

export class SubmissionController{
    
    private service: IGradingUseCase;
    
    constructor(service: IGradingUseCase){
        this.service = service;
    }

    public submit = async(req: Request, res: Response): Promise<void> => {
        try{
            const{ studentId, answers, answerKey} = req.body;
            if(!studentId || !answers || !answerKey){
                res.status(400).json({error:"Thieu thong tin(studentId, answers, answerKey)"})
                return;
            }
            
            const result = await this.service.gradeSubmission(studentId,answers,answerKey);

            res.status(200).json({
                message: "cham diem thanh cong!",
                data:{
                    studentId: result.studentId,
                    score: result.score,
                    status: result.status,
                    rank: result.rank
                }
            });
        }catch(error: any){
            console.error("loi server: ", error);
            res.status(500).json({error: "loi he thong: " + error.message});
        }
    }
}