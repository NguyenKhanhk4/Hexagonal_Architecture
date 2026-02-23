# Hexagonal Architecture - Hệ Thống Chấm Điểm

## Kiến Trúc Hexagonal

- là mẫu thiết kế phần mềm nhằm tách biệt hoàn toàn phần logic nghiệp vụ(core) ra khỏi các yếu tố bên ngoài (DB, API,...)
  ==> giúp dễ bảo trì, dễ kiểm thử, dễ thay đổi công nghệ mà không cần viết lại logic.

1. Kiến trúc chia ứng dụng thành 3 lớp:

- **Core**: Logic nghiệp vụ (không phụ thuộc framework/database)
- **Ports**: Interface giao tiếp giữa Core và bên ngoài
- **Adapters**: Triển khai cụ thể các Ports

2. Các core components chính

**Entities (Core Business Logic)**: (Submission.ts)

- Là các đối tượng obj đại diện cho các khái niệm trong nghiệp vụ thực tế(user, order,...)chứa các dữ liệu (attributies) và quy tắc nghiệp vụ cốt lõi(business rules) mà không phụ thuộc vào bất kỳ công nghệ nào.
- Tại sao cần:
  (+)Sự ổn định: nghiệp vụ là thứ ít thay đổi nhất so với công nghệ nên khi tách biệt code nghiệp vụ ra cho dù chúng ta có thay đổi bất kỳ công nghệ gì nó cũng không ảnh hưởng đến code nghiệp vụ.
  (+)Dễ kiểm thử: Có thể viết unit test cho logic này mà không cần khởi động DB or Server.

**Application Services(Interactors/uscase)**: (GradingService.ts)

- Là lớp bao bọc ngay bên ngoài Entities, nơi điều phối các công việc. Nó trả lời cho câu hỏi "Hệ thống này làm được chức năng gì?".
- Nó không tự xử lý logic tính toán phức tạp mà đóng vai trò như 1 nhạc trưởng:
  Nhận yêu cầu từ bên ngoài ---> Lấy dữ liệu cần thiết từ Repository(qua port) ---> gọi Entity để thực hiện logic nghiệp vụ ---> lưu kết quả lại (port).
- Tại sao cần:
  (+) Tách biệt quy trình và logic: Entity chỉ biết tính toán còn service biết khi nào tính toán và tính xong làm gì.
  (+) Tránh béo phì Controller: giúp controller ở ngoài cùng rất mỏng không phải xử lý nhiều service, controller chỉ cần nhận request HTTP còn logic luồng đi nằm ở phí service.

**Port (Interface/Cổng giao tiếp)**:

- Là các interface (bản hợp đồng) quy định cách giao tiếp giữa lõi và thế giới bên ngoài.
- Có 2 loại port:
  (+)**inbound port(Primary/Driving Ports)**: (IGradingUseCase.ts)
- Là cổng để bên ngoài sai khiến ứng dụng làm việc nằm ở ranh giới giữa lớp giao tiếp(Controller/API) và lớp ứng dụng(Service).
- Nhiệm vụ là liệt kê tất cả các use case tính năng mà ứng dụng cung cấp.
  (+)**outbound port(secondary/Driven Ports)**: (ISubmissionRepository.ts)
- là cổng để ứng dụng nhờ bên ngoài làm việc phụ giúp nằm ở ranh giới giữa lớp ứng dụng(Service) và các lớp hạ tầng(DB/External API)
- Nhiệm vụ là định nghĩa các hành động mà core cần người khác làm hộ (Lưu DB, gửi Mail,...).

**Adapter(Bộ chuyển đổi/Implementations)**

- Là code thực thi implement các interface của port hoặc code gọi đến input port. Nếu port là ổ cắm(Socket) được thiết kế sẵn trên tường thì adapter chính là phích cắm(plug)
- Là cầu nối để biến những thứ lạ lẫm bên ngoài thành những thứ quen thuộc mà core có thể hiểu được.
- Có 2 loại Adapter:
  (+)**Driving Apdapter(Primary/Inbound)**:(driving/web/SubmissionController.ts)
- Là phía người lái nó nhận request từ người dùng(HTTH, CLI) --> chuyển đổi dữ liệu --> gọi driving port của service để xử lý.
  => nhận yêu cầu của ng dùng chuyển thành lệnh gọi vào lõi để xử lý.
  (+)**Driven Adapter(Secondary/Outbound)**:(driven/persistence/MongoSubmissionRepository.ts)
- là những đoạn code thực hiện mệnh lênh của lõi để tác động lên hạ tầng kỹ thuật.
  lõi gọi 1 hàm thông qua driven port interface --> adapter nhận dữ liệu đó từ lõi --> "Dịch" dữ liệu đó thành ngôn ngữ của hạ tầng --> thực thi và trả về kết quả cho lõi.
  (Tóm lại): Adapter như 1 phiên dịch viên dịch JSON từ HTTP --> Object cho service hiểu hoặc dịch Object --> SQL cho DB hiểu

**Repositories(Lớp lưu trữ/Persistence layer)**:

- Là lớp trung gian để tách biệt code nghiệp vụ(Domain) khỏi cơ sở dữ liệu(DB)
- Chịu trách nhiệm lưu và lấy lại các Entities từ nơi lưu trữ(DB).

**Transport Layer(lớp vận chuyển/giao tiếp)**:

- Là lớp chịu trách nhiệm xử lý các cơ chế giao tiếp đầu vào của ứng dụng.
- Nhiệm vụ chính là chuyển đổi dữ liệu(Data trans formation) và điều hướng(Routing)

**External System**:

- Là các công cụ thực tế nằm ngoài phạm vi code, nhưng ứng dụng cần kết nối tới để hoạt động.
- Bao gồm: Server DB(My Sql, Redis,...), các API của bên thứ 3(GG map, FB API,...), hệ thống gửi mail...

**QUY TẮC**:
Dependency Inversion(Đảo ngược sự phụ thuộc):

- Mọi sự phụ thuộc đều phải hướng từ ngoài vào trong.
- Bên ngoài phải phụ thuộc vào bên trong core.
- Bên trong core không được phụ thuộc (Không được import, gọi trực tiếp) từ bên ngoài.

**Luồng Xử Lý Thực Tế (Data Flow)**

**Request Flow (Từ ngoài vào trong)**:

1. HTTP POST Request
2. SubmissionController (Driving Adapter)
   - Nhận JSON từ HTTP request
   - Validate dữ liệu đầu vào
   - Chuyển đổi JSON → Plain Object
3. GradingService (Application Core)
   - Gọi qua IGradingUseCase interface (Inbound Port)
   - Tạo Submission Entity (Domain)
   - Gọi logic chấm điểm trong Entity
4. Submission Entity (Domain)
   - Thực hiện business logic (calculateGrade)
   - Trả kết quả về Service
5. GradingService
   - Gọi Repository.save() qua ISubmissionRepository interface (Outbound Port)
6. MongoSubmissionRepository (Driven Adapter)
   - Nhận Domain Entity
   - Dùng Mapper chuyển Entity → Mongoose Schema
   - Lưu vào MongoDB

**Response Flow (Từ trong ra ngoài)**:

MongoDB --> Repository --> Service --> Controller --> HTTP Response (JSON)
(+)Điểm quan trọng:

- Mọi layer chỉ giao tiếp qua Interface (Port)
- Core không biết gì về MongoDB, Express, HTTP
- Có thể thay đổi DB hoặc Framework mà không động vào Core
