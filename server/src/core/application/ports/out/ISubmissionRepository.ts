import { Submission } from "../../../domain/Submission.js";

/**
 * PORTS (Cong)
 * day la 1 inteface(ban hop dong)
 * giup core DOC LAP hoan toan voi database
 */

export interface ISubmissionRepository {
  //1.luu bai lam( neu co roi thi update, chua co thi tao moi)
  save(submission: Submission): Promise<void>;

  //2.tim bai lam theo ma sinh vien
  findByStudentId(studentId: string): Promise<Submission | null>;

  //3. lay tat ca bai lam(de xuat bao cao)
  getAll(): Promise<Submission[]>;
}
