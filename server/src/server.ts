import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import { MongoSubmissionRepository } from "./adapters/driven/persistence/MongoSubmissionRepository.js";
import { GradingService } from "./core/application/services/GradingService.js";
import { SubmissionController } from "./adapters/driving/web/SubmissionController.js";
import { log } from "console";

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

async function bootstrap() {
  try {
    const MONGO_URI = process.env.MONGO_URI;

    if (!MONGO_URI) {
      console.error("Loi cau hinh: khong tim thay bien 'MONGO_URI'");
      console.error("Vui long tao env va them MONGO_URI");
      process.exit(1);
    }

    await mongoose.connect(MONGO_URI);
    console.log("Da ket noi MongoDB thanh cong");

    // lap rap cac tang lai voi nhau

    // tang 1: Repository(Driven Adapter - co so du lieu)
    const submissionRepo = new MongoSubmissionRepository();

    // tang 2: service (application core - logic nghiep vu)
    // service can Repository de lam viec
    const gradingService = new GradingService(submissionRepo);

    //tang 3: Controller(Driving Adapter - API web)
    // controller can service de xu ly yeu cau
    const submissionController = new SubmissionController(gradingService);

    // khi user goi POST /api/submission --> chay ham submit cua controller
    app.post("/api/submissions", submissionController.submit);

    // mo cong lang nghe
    app.listen(PORT, () => {
      console.log(
        `--------------------------------------------------------------------------`,
      );
      console.log(`Server dang chay tai: http://localhost:${PORT}`);
      console.log(`API endpoint: PORT http://localhost:${PORT}/api/submission`);
      console.log(
        `--------------------------------------------------------------------------`,
      );
    });
  } catch (error) {
    console.error("khong the khoi dong server:", error);
    process.exit(1);
  }
}
bootstrap();
