//Status
export enum SubmissionStatus {
  PENDING = "PENDING",
  PASS = "PASS",
  FAIL = "FAIL",
}

// xep loai hoc luc
export enum SubmissionRank {
  EXCELLENT = "GIOI",
  GOOD = " KHA",
  AVERAGE = "TRUNG_BINH",
  POOR = "YEU",
  NONE = "CHUA_XEP LOAI",
}

//Định nghĩa kiểu giữ liệu cho bảng trả lời : key là số câu , value là đáp án
export type AnswerSheet = Record<string, string>;

// dinh nghia du lieu cua 1 bai lam
export interface SubmissionProps {
  id?: string;
  studentId: string;
  studentName?: string;
  answers: AnswerSheet;
  score?: number;
  status: SubmissionStatus;
  rank: SubmissionRank;
  processedAt: Date;
}

export class Submission {
  //'Props' chua du lieu. ta de private de ben ngoai khong sua lung tung du lieu duoc
  // muon lay du lieu thi phai dung getter
  private props: SubmissionProps;

  constructor(props: SubmissionProps) {
    this.props = props;

    if (!this.props.processedAt) {
      this.props.processedAt = new Date();
    }

    if (!this.props.status) {
      this.props.status = SubmissionStatus.PENDING;
    }
  }

  public updateAnswers(newAnswers: AnswerSheet): void{
    this.props.answers = newAnswers;
    this.props.processedAt = new Date();

    this.props.score = undefined;
    this.props.status = SubmissionStatus.PENDING;
    this.props.rank = SubmissionRank.NONE;

  }
  // ---- Logic nghiep vu----
  // day la noi thong minh nhat no se tu tinh toan dua tren du lieu cua no

  public grade(answerkey: AnswerSheet, maxScore: number = 10): void {
    let correctCount = 0;
    const totalQuestions = Object.keys(answerkey).length;

    Object.keys(answerkey).forEach((qNum) => {
      const correctAnswer = answerkey[qNum];
      const studentAnswer = this.props.answers[qNum];

      // so sanh ( chuyen chu hoa ve chu thuong de tranh loi a != A)
      // chi tinh diem hoc sinh co lam cau do
      if (
        studentAnswer &&
        studentAnswer.toLocaleUpperCase() === correctAnswer?.toLocaleUpperCase()
      ) {
        correctCount++;
      }
    });

    // tinh diem: (So cau dung / tong so cau) * thang diem
    if (totalQuestions > 0) {
      const rawScore = (correctCount / totalQuestions) * maxScore;
      this.props.score = parseFloat(rawScore.toFixed(2));
    } else {
      this.props.score = 0;
    }
    this.updateClassification();
  }

  //ham rieng de xu ly xep loai
  private updateClassification(): void {
    const score = this.props.score || 0;

    if (score >= 5.0) {
      this.props.status = SubmissionStatus.PASS;
    } else {
      this.props.status = SubmissionStatus.FAIL;
    }
    if (score >= 8.5) {
      this.props.rank = SubmissionRank.EXCELLENT;
    } else if (score >= 7.0) {
      this.props.rank = SubmissionRank.GOOD;
    } else if (score >= 5) {
      this.props.rank = SubmissionRank.AVERAGE;
    } else {
      this.props.rank = SubmissionRank.POOR;
    }
  }

  //getters cua so de ben ngoai nhin vao
  // ben ngoai chi duoc xem (get) chu khong duoc sua (set) truc tiep
  // muon sua diem thi phai goi ham grade().Day la tinh dong goi(Encapsulation)

  get id() {
    return this.props.id;
  }
  get studentId() {
    return this.props.studentId;
  }
  get studentName() {
    return this.props.studentName;
  }
  get answers() {
    return this.props.answers;
  }
  get score() {
    return this.props.score;
  }
  get status() {
    return this.props.status;
  }
  get rank() {
    return this.props.rank;
  }
  get processedAt() {
    return this.props.processedAt;
  }
}
