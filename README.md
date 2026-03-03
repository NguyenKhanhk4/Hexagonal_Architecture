# Hexagonal Architecture - Hệ Thống Đặt Phòng Khách Sạn

## Tổng Quan

Kiến trúc Hexagonal tách biệt logic nghiệp vụ (Core) ra khỏi các yếu tố bên ngoài (DB, API,...) để dễ bảo trì, kiểm thử và thay đổi công nghệ.

### 3 Lớp Chính

- **Core**: Logic nghiệp vụ (không phụ thuộc framework/database)
- **Ports**: Interface giao tiếp giữa Core và bên ngoài
- **Adapters**: Triển khai cụ thể các Ports

## Các Thành Phần Chính

 ### 1. Entities (Domain)

Files: `Room.ts`, `Booking.ts`

Đối tượng đại diện cho nghiệp vụ thực tế, chứa dữ liệu và quy tắc nghiệp vụ cốt lõi:

- **Room**: Quản lý trạng thái phòng (AVAILABLE/OCCUPIED/MAINTENANCE)
- **Booking**: Tính tiền, validate ngày, chuyển trạng thái (PENDING -> CONFIRMED -> CHECKED_IN -> CHECKED_OUT)

=> Lợi ích: Không phụ thuộc công nghệ, dễ test, nghiệp vụ ổn định

 ### 2. Application Services (Use Cases)

Files: `BookingService.ts`, `RoomService.ts`

Điều phối quy trình nghiệp vụ, hoạt động như "nhạc trưởng":

- Nhận yêu cầu -> Lấy dữ liệu (qua Repository) -> Gọi Entity xử lý logic -> Lưu kết quả

=> Lợi ích: Tách quy trình và logic, tránh Controller béo phì

 ### 3. Ports (Interfaces)

**Inbound Ports** (Driving): `IBookingUseCase.ts`, `IRoomUseCase.ts`

- Cổng để bên ngoài gọi vào Core
- Liệt kê các use case của ứng dụng

**Outbound Ports** (Driven): `IBookingRepository.ts`, `IRoomRepository.ts`

- Cổng để Core nhờ bên ngoài làm việc (lưu DB, gửi mail...)
- Định nghĩa hành động Core cần

 ### 4. Adapters (Implementations)

**Driving Adapters** (Inbound): `BookingController.ts`, `RoomController.ts`

- Nhận request từ người dùng -> Chuyển đổi -> Gọi Service xử lý

**Driven Adapters** (Outbound): `MongoBookingRepository.ts`, `MongoRoomRepository.ts`

- Nhận lệnh từ Core -> Dịch sang ngôn ngữ hạ tầng (DB) -> Thực thi

=> Adapter như phiên dịch viên giữa Core và thế giới bên ngoài.

### 5. Repositories(Lớp lưu trữ/Persistence layer):

- Là lớp trung gian để tách biệt code nghiệp vụ(Domain) khỏi cơ sở dữ liệu(DB)
- Chịu trách nhiệm lưu và lấy lại các Entities từ nơi lưu trữ(DB).

### 6. Transport Layer(lớp vận chuyển/giao tiếp):

- Là lớp chịu trách nhiệm xử lý các cơ chế giao tiếp đầu vào của ứng dụng.
- Nhiệm vụ chính là chuyển đổi dữ liệu(Data transformation) và điều hướng(Routing)

### 7. External System:

- Là các công cụ thực tế nằm ngoài phạm vi code, nhưng ứng dụng cần kết nối tới để hoạt động.

## Quy Tắc: Dependency Inversion

- Sự phụ thuộc hướng từ ngoài vào trong
- Bên ngoài phụ thuộc vào Core
- Core không được phụ thuộc vào bên ngoài (không import trực tiếp)

## Luồng Xử Lý - Ví Dụ Đặt Phòng

1. HTTP Request -> 2. Controller (validate, chuyển JSON -> Object) -> 3. Service (kiểm tra phòng, tạo Booking Entity, tính tiền) -> 4. Entity (business logic) -> 5. Service (gọi Repository.save()) -> 6. Repository (dùng Mapper chuyển Entity -> DB Schema, lưu MongoDB)

## Unit Testing

### Định Nghĩa

Kiểm tra từng đơn vị nhỏ nhất (function/method) một cách độc lập, không phụ thuộc DB hay Network.

### Chiến Lược

- **Logic checks**: Hàm tính toán đúng với đầu vào hợp lệ
- **Boundary checks**: Test giá trị biên (edge cases)
- **Error handling**: Kiểm tra phản hồi khi có lỗi
- **Object-oriented checks**: Trạng thái object cập nhật chính xác

### Sử Dụng

- **TDD**: Viết test trước viết code sau
- **Sau khi code**: Viết test để verify logic
- **CI/CD**: Chạy tự động khi push code

### Trong Dự Án

**Công cụ**: Jest + ts-jest

**Cấu trúc**: Mỗi file `.ts` có file `.test.ts` tương ứng

**2 Loại Test**:

1. **Domain Tests**: Test business logic thuần (tính tiền, validate...)
2. **Service Tests**: Test quy trình điều phối với Mock Repository

**Lệnh**:

```bash
npm test                
npm test -- --coverage  
npm test -- --watch    
```

**Best Practices**:

- AAA Pattern: Arrange -> Act -> Assert
- Test edge cases (null, undefined, giá trị biên)
- Mock dependencies
- Tên test rõ ràng
- Không test framework code
- Không kết nối DB thật

**Tại sao quan trọng?**

- Core tách biệt -> test dễ dàng không cần DB/Server
- Đổi công nghệ -> tests vẫn pass
- Phát hiện lỗi sớm, deploy tự tin
