import { Submission, type AnswerSheet } from "../../domain/Submission.js";
import type { ISubmissionRepository } from "../ports/out/ISubmissionRepository.js";
import type { IGradingUseCase } from "../ports/in/IGradingUseCase.js";

// SỬA TÊN CLASS: GardingService -> GradingService
export class GradingService implements IGradingUseCase {
  
  private repo: ISubmissionRepository;

  constructor(repo: ISubmissionRepository) {
    this.repo = repo;
  }

  public async gradeSubmission(
    studentId: string,
    answers: AnswerSheet,
    answerKey: AnswerSheet, // Sửa tên biến cho khớp Interface (bỏ chữ 's' thừa)
  ): Promise<Submission> {
    
    console.log(`[Service] Dang xu ly bai thi cua sinh vien: ${studentId}...`);

    // 1. Goi qua cong Repo (Driven Port) de tim
    let submission = await this.repo.findByStudentId(studentId);

    // 2. Logic Tao moi hoac Update
    if (!submission) {
      // Case 1: Chua co bai --> Tao bai moi
      const newProps: any = {
        studentId: studentId,
        answers: answers,
        processedAt: new Date(),
        // status, score se duoc Entity tu dong xu ly
      };
      submission = new Submission(newProps);
    } else {
      // Case 2: Co bai roi --> Reset va Update dap an moi
      console.log(`[Service] Sinh vien nop lai bai. Dang cap nhat...`);
      submission.updateAnswers(answers);
    }

    // 3. Goi Entity tinh diem (Core Domain Logic)
    // Buoc nay quan trong: Dù la case 1 hay case 2 thi cung phai cham diem
    submission.grade(answerKey);

    // 4. Luu ket qua xuong Database
    await this.repo.save(submission);

    console.log(`[Service] Da cham xong. Ket qua: ${submission.score} diem`);

    return submission;
  }
}