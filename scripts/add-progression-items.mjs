import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const itemsPath = path.join(repoRoot, 'MLW-Unity/Assets/MLW/Resources/VillageItems.json');

const item = (itemId, displayName, group, sellPrice, buyPrice = 0) => ({
  itemId,
  displayName,
  group,
  initial: 0,
  buyPrice,
  sellPrice,
  restoreHp: 0,
  restoreStamina: 0,
  isSeed: group === 'seed',
});

const NEW_ITEMS = [
  // === 1. GỖ, ĐÁ & KHOÁNG THẠCH 7 BẬC (material) ===
  // Bậc 1: Gỗ & Đá cơ bản (wood, stone đã có)
  item('mat_tre_xanh', 'Tre Xanh Làng Giấy', 'material', 5),
  item('mat_dat_set', 'Đất Sét Nung', 'material', 4),
  item('mat_soi_cuoi', 'Sỏi Suối Mịn', 'material', 4),
  // Bậc 2: Than, Đồng, Gỗ Sồi
  item('mat_go_soi_rung', 'Gỗ Sồi Rừng Cổ', 'material', 10),
  item('mat_quang_than', 'Quặng Than Đá', 'material', 8),
  item('mat_quang_dong', 'Quặng Đồng Đỏ', 'material', 12),
  item('mat_thoi_dong', 'Thỏi Đồng Đỏ', 'material', 22),
  // Bậc 3: Sắt, Bạc, Gỗ Thiết Mộc
  item('mat_go_thiet_moc', 'Gỗ Thiết Mộc', 'material', 18),
  item('mat_quang_sat', 'Quặng Sắt Thô', 'material', 18),
  item('mat_thoi_sat', 'Thỏi Sắt Rèn', 'material', 34),
  item('mat_quang_bac', 'Quặng Bạc Rừng', 'material', 24),
  item('mat_thoi_bac', 'Thỏi Bạc Rừng', 'material', 45),
  // Bậc 4: Vàng, Thép, Đá Granite
  item('mat_quang_vang', 'Quặng Vàng Ròng', 'material', 32),
  item('mat_thoi_vang', 'Thỏi Vàng Ròng', 'material', 62),
  item('mat_thoi_thep', 'Thỏi Thép Cứng', 'material', 54),
  item('mat_da_granite_co', 'Đá Granite Cổ', 'material', 22),
  item('mat_go_ho_phach', 'Gỗ Hổ Phách', 'material', 30),
  // Bậc 5: Mithril, Đá Dung Nham
  item('mat_quang_mithril', 'Quặng Mithril Ánh Trăng', 'material', 52),
  item('mat_thoi_mithril', 'Thỏi Mithril Ánh Trăng', 'material', 95),
  item('mat_da_dung_nham', 'Đá Dung Nham Nóng', 'material', 44),
  // Bậc 6: Ma Thạch, Băng Tinh Vĩnh Cửu, Tinh Thể Sét
  item('mat_ma_thach_tho', 'Ma Thạch Tầng Sâu', 'material', 72),
  item('mat_bang_tinh_vinh_cuu', 'Băng Tinh Vĩnh Cửu', 'material', 78),
  item('mat_tinh_the_set', 'Tinh Thể Sét Tầng Mây', 'material', 82),
  item('mat_go_tuyet_bach', 'Gỗ Tuyết Bách', 'material', 60),
  // Bậc 7: Orichalcum & Lõi Ánh Sao
  item('mat_orichalcum', 'Quặng Orichalcum Làng Giấy', 'material', 120),
  item('mat_thoi_orichalcum', 'Thỏi Orichalcum Thánh', 'material', 220),
  item('mat_loi_anh_sao', 'Lõi Ánh Sao Nguyên Sơ', 'material', 260),

  // === 2. ĐẶC SẢN THEO 12 VÙNG ĐẤT (region_drop) ===
  item('mat_nhua_ho_phach', 'Nhựa Hổ Phách Rừng Cổ', 'region_drop', 18),
  item('mat_pha_le_dam_suong', 'Pha Lê Đầm Sương', 'region_drop', 28),
  item('mat_bun_khoang_co', 'Bùn Khoáng Đầm Lầy', 'region_drop', 14),
  item('mat_cat_vang_co', 'Cát Vàng Hẻm Núi', 'region_drop', 24),
  item('mat_da_bot_suoi_nong', 'Đá Bọt Suối Nước Nóng', 'region_drop', 34),
  item('mat_luu_huynh_lua', 'Lưu Huỳnh Lửa Xanh', 'region_drop', 38),
  item('mat_tinh_the_nhiet', 'Tinh Thể Địa Nhiệt', 'region_drop', 48),
  item('mat_muoi_bien_bac', 'Muối Biển Bạc', 'region_drop', 26),
  item('mat_san_ho_pha_le', 'San Hô Pha Lê', 'region_drop', 46),
  item('mat_may_ket_tinh', 'Mây Kết Tinh Đỉnh Núi', 'region_drop', 68),
  item('mat_banh_rang_co', 'Bánh Răng Đồng Cổ Đại', 'region_drop', 85),
  item('mat_manh_vang_co', 'Mảnh Vàng Thành Cổ', 'region_drop', 92),
  item('mat_giay_co_ngan_nam', 'Giấy Cổ Ngàn Năm', 'region_drop', 150),

  // === 3. VẬT PHẨM ĐỘC BẢN TỪ BOSS (boss_drop) ===
  item('drop_phan_luc_mien', 'Phấn Sáng Lục Miên', 'boss_drop', 95),
  item('drop_luoi_hac_ne', 'Mảnh Da Bùn Hắc Nê', 'boss_drop', 95),
  item('drop_gai_tien_tri', 'Gai Đỏ Tiên Tri (Tamaugachi)', 'boss_drop', 88),
  item('drop_vo_ruong_mimic', 'Vỏ Gỗ Rương Mimic', 'boss_drop', 80),
  item('drop_manh_guong_tuyet', 'Mảnh Gương Tuyết Lặng', 'boss_drop', 120),
  item('drop_tan_kiem_mo_co', 'Mảnh Tàn Kiếm Mộ Cổ', 'boss_drop', 145),
  item('drop_den_dao_luat', 'Ngọn Đèn Đảo Luật (Ctarnidd)', 'boss_drop', 140),
  item('drop_vay_ngu_long_go', 'Vảy Ngũ Long Gỗ', 'boss_drop', 135),
  item('drop_manh_trang_luoi_liem', 'Mảnh Trăng Lưỡi Liềm', 'boss_drop', 165),
  item('drop_loi_ma_thach_den', 'Lõi Ma Thạch Đen (Goliath)', 'boss_drop', 175),
  item('drop_tuyen_doc_hydra', 'Tuyến Bào Tử Tím (Hydra)', 'boss_drop', 140),
  item('drop_mau_hac_da', 'Tinh Chất Đêm Bất Tận', 'boss_drop', 210),
  item('drop_vay_rong_xanh', 'Vảy Rồng Xanh Cổ Đại', 'boss_drop', 160),
  item('drop_binh_gom_quy', 'Mảnh Bình Gốm Quỷ Ngư', 'boss_drop', 85),
  item('drop_sung_hac_nguu', 'Sừng Hắc Ngưu Vương', 'boss_drop', 98),
  item('drop_la_ban_tuyet', 'Mảnh La Bàn Bông Tuyết', 'boss_drop', 110),
  item('drop_mat_hoa_vu_xa', 'Mắt Lửa Sương (Amphisbaena)', 'boss_drop', 96),
  item('drop_nanh_da_sat', 'Nanh Sói Bóng Đêm', 'boss_drop', 92),
  item('drop_liem_xuong_ret', 'Lưỡi Hái Xương Rết', 'boss_drop', 95),
  item('drop_mat_thach_than', 'Mắt Đá Phán Xét', 'boss_drop', 115),
  item('drop_quat_sen_bang', 'Cánh Quạt Liên Băng', 'boss_drop', 160),
  item('drop_giap_kien_vuong', 'Vỏ Giáp Kiến Vương', 'boss_drop', 170),
  item('drop_long_bach_long', 'Lông Cánh Bạch Long Mây', 'boss_drop', 185),
  item('drop_sung_hoa_quy', 'Sừng Lửa Xanh (Gleam)', 'boss_drop', 150),
  item('drop_manh_thanh_khien', 'Mảnh Thánh Khiên Bất Hoại', 'boss_drop', 155),
  item('drop_chuoi_hac_kiem', 'Chuôi Hắc Đại Kiếm (Udaeus)', 'boss_drop', 165),
  item('drop_loi_loi_long', 'Lõi Sét Kỵ Rồng (Baran)', 'boss_drop', 180),
  item('drop_tinh_the_hoa_vang', 'Tinh Thể Hóa Vàng (Macht)', 'boss_drop', 160),
  item('drop_dia_can_linh_hon', 'Đĩa Cân Linh Hồn (Aura)', 'boss_drop', 150),
  item('drop_tinh_the_zoltraak', 'Lăng Kính Xuyên Giáp (Qual)', 'boss_drop', 148),
  item('drop_tim_linh_quy', 'Mảnh Lõi Tim Sơn Quy', 'boss_drop', 220),
  item('drop_canh_co_khi', 'Cánh Đồng Thiên Sứ Cơ Khí', 'boss_drop', 168),
  item('drop_tu_va_yeu_tinh', 'Tù Và Đế Vương Yêu Tinh', 'boss_drop', 130),
  item('drop_vay_xich_long', 'Vảy Xích Long Hầm Ngục', 'boss_drop', 195),
  item('drop_tam_hon_chimera', 'Hạch Tam Thể Chimera', 'boss_drop', 200),
  item('drop_ngoc_hai_vuong', 'Ngọc Sóng Thần Hải Vương', 'boss_drop', 210),
  item('drop_an_giay_than', 'Ấn Ký Giấy Thần Ngàn Năm', 'boss_drop', 350),

  // === 4. CÔNG CỤ & VŨ KHÍ THEO BẬC (tool) ===
  item('tool_cuoc_dong', 'Cuốc Đồng Đỏ (Bậc 2)', 'tool', 40, 80),
  item('tool_riu_dong', 'Rìu Đồng Đỏ (Bậc 2)', 'tool', 40, 80),
  item('tool_kiem_dong', 'Kiếm Đồng Đỏ (Bậc 2)', 'tool', 45, 90),
  item('tool_cuoc_sat', 'Cuốc Sắt Rèn (Bậc 3)', 'tool', 75, 150),
  item('tool_riu_sat', 'Rìu Sắt Rèn (Bậc 3)', 'tool', 75, 150),
  item('tool_kiem_sat', 'Kiếm Sắt Rèn (Bậc 3)', 'tool', 85, 170),
  item('tool_cung_thiet_moc', 'Cung Thiết Mộc (Bậc 3)', 'tool', 80, 160),
  item('tool_cuoc_vang', 'Cuốc Vàng Thép (Bậc 4)', 'tool', 130, 260),
  item('tool_kiem_thep', 'Kiếm Thép Rừng (Bậc 4)', 'tool', 140, 280),
  item('tool_cuoc_mithril', 'Cuốc Mithril Ánh Trăng (Bậc 5)', 'tool', 220, 440),
  item('tool_kiem_mithril', 'Kiếm Mithril Ánh Trăng (Bậc 5)', 'tool', 240, 480),
  item('tool_cung_mithril', 'Cung Mithril Ánh Trăng (Bậc 5)', 'tool', 235, 470),
  item('tool_kiem_ma_thach', 'Kiếm Ma Thạch Băng Lôi (Bậc 6)', 'tool', 360, 720),
  item('tool_cuoc_orichalcum', 'Cuốc Orichalcum Tối Thượng (Bậc 7)', 'tool', 550, 1100),
  item('tool_kiem_giay_than', 'Thánh Kiếm Giấy Thần (Bậc 7)', 'tool', 650, 1300),
];

async function main() {
  const data = JSON.parse(await fs.readFile(itemsPath, 'utf-8'));
  const existing = new Set(data.items.map((x) => x.itemId));
  let added = 0;
  for (const it of NEW_ITEMS) {
    if (!existing.has(it.itemId)) {
      data.items.push(it);
      existing.add(it.itemId);
      added++;
    }
  }
  await fs.writeFile(itemsPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  console.log(`ADDED ${added} progression/boss/region items -> TOTAL=${data.items.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
