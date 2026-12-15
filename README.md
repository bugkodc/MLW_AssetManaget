# MLW Asset Manager

Công cụ quản lý tập trung toàn bộ dữ liệu game **My Little World** (Items, Nấu ăn, Craft, Trang phục, NPC, Động vật) kèm **Concept Art** và theo dõi tiến độ dựng model 3D.

## 1. Chạy Local (đồng bộ trực tiếp với MLW-Unity)

```powershell
cd "D:\Luan\Project\My game\MLW-managerAsset"
npm install
npm run dev
```

Mở `http://localhost:5178`. Khi chạy local, mọi thao tác **Thêm / Sửa / Xóa** sẽ ghi thẳng vào:
- `MLW-Unity/Assets/MLW/Resources/VillageItems.json`
- `MLW-Unity/Assets/MLW/Resources/VillageRecipes.json`
- `MLW-Unity/Assets/MLW/Resources/VillageOutfits.json`
- `MLW-Unity/Assets/MLW/Resources/VillageNpcs.json`
- `MLW-Unity/Assets/MLW/Resources/VillageAnimals.json`
- `MLW-managerAsset/data/studio-meta.json` & `MLW-managerAsset/concept-art/` (tách khỏi bản build Unity).

## 2. Deploy GitHub Actions & Bảo mật dữ liệu

Bản build `dist/` **không đóng gói bất kỳ dữ liệu game hay ảnh Concept Art nào**.
- Workflow đã tạo sẵn tại `.github/workflows/deploy-manager-asset.yml`.
- **Cách bảo mật khuyến nghị (miễn phí):**
  1. Giữ repo game chứa `MLW-Unity/` và `MLW-managerAsset/concept-art/` ở chế độ **Private**.
  2. Deploy phần giao diện lên **Cloudflare Pages** (hỗ trợ repo Private + có thể bật Cloudflare Access khóa thêm lớp OTP email) hoặc deploy riêng thư mục giao diện `MLW-managerAsset` (không gồm `concept-art/` và `data/`) lên **GitHub Pages**.
  3. Tạo **Fine-grained Personal Access Token** trên GitHub:
     - *Repository access:* Only select repositories → chọn đúng repo Private của game.
     - *Permissions:* `Contents: Read and write`.
  4. Mở web đã deploy → bấm **Kết nối GitHub Private** → nhập `Owner`, `Repo`, `Branch` và Token. Token chỉ lưu cục bộ trong `localStorage` của trình duyệt, không gửi qua server trung gian.
  5. Khi chỉnh sửa / thêm Concept Art online, công cụ sẽ commit thẳng vào repo Private. Về máy chỉ cần `git pull` là Unity nhận ngay dữ liệu mới.
