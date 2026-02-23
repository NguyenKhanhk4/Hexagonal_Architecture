import type { Submission, AnswerSheet } from "../../../domain/Submission.js";

export interface IGradingUseCase{
    gradeSubmission(
        studentId: string,
        answers: AnswerSheet,
        answerkey: AnswerSheet
    ): Promise<Submission>;
}