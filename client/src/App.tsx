// client/src/App.tsx

import { useState } from 'react';
import axios from 'axios';

// Định nghĩa kiểu dữ liệu trả về từ Backend (để code gợi ý cho sướng)
interface GradingResult {
  studentId: string;
  score: number;
  status: string;
  rank: string;
}

function App() {
  const [studentId, setStudentId] = useState("SV001");
  const [result, setResult] = useState<GradingResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Dữ liệu giả lập (Sau này sẽ làm form nhập)
  const myAnswers = { "1": "A", "2": "B", "3": "C", "4": "D" };
  const answerKey = { "1": "A", "2": "A", "3": "C", "4": "D" };

  const submitExam = async () => {
    setLoading(true);
    try {
      // GỌI API BACKEND TẠI ĐÂY
      const response = await axios.post('http://localhost:3000/api/submissions', {
        studentId: studentId,
        answers: myAnswers,
        answerKey: answerKey
      });

      // Lưu kết quả vào state để hiển thị
      setResult(response.data.data);
      
    } catch (error) {
      console.error("Lỗi:", error);
      alert("❌ Không kết nối được với Server! (Check xem Backend bật chưa?)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '50px', fontFamily: 'Arial' }}>
      <h1>🎓 Hệ Thống Chấm Điểm Hexagonal</h1>
      
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', maxWidth: '400px' }}>
        <h3>Thông tin bài thi</h3>
        
        <label>Mã Sinh Viên:</label><br/>
        <input 
          type="text" 
          value={studentId} 
          onChange={(e) => setStudentId(e.target.value)}
          style={{ width: '100%', padding: '8px', marginTop: '5px' }}
        />
        
        <div style={{ marginTop: '15px', background: '#f5f5f5', padding: '10px' }}>
          <p>📝 <b>Bài làm:</b> {JSON.stringify(myAnswers)}</p>
          <p>🔑 <b>Đáp án đúng:</b> {JSON.stringify(answerKey)}</p>
        </div>

        <button 
          onClick={submitExam}
          disabled={loading}
          style={{ 
            marginTop: '20px', 
            padding: '10px 20px', 
            background: '#007bff', 
            color: 'white', 
            border: 'none', 
            cursor: 'pointer',
            width: '100%'
          }}
        >
          {loading ? "Đang chấm..." : "NỘP BÀI NGAY 🚀"}
        </button>
      </div>

      {/* HIỂN THỊ KẾT QUẢ SAU KHI CHẤM */}
      {result && (
        <div style={{ marginTop: '30px', border: '2px solid #28a745', padding: '20px', borderRadius: '8px', background: '#d4edda' }}>
          <h2 style={{ color: '#155724', margin: 0 }}>🎉 KẾT QUẢ: {result.score} ĐIỂM</h2>
          <p>Sinh viên: <b>{result.studentId}</b></p>
          <p>Xếp loại: <b>{result.rank}</b></p>
          <p>Trạng thái: <b>{result.status}</b></p>
        </div>
      )}
    </div>
  );
}

export default App;