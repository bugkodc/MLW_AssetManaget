import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const bossesPath = path.join(repoRoot, 'MLW-Unity/Assets/MLW/Resources/VillageBosses.json');

const sk = (id, name, minPhase, shape, telegraph, active, recovery, cooldown, radius, baseDamage, effectNote, extra = {}) => ({
  id,
  name,
  minPhase,
  shape,
  minRange: extra.minRange ?? 0,
  maxRange: extra.maxRange ?? Math.max(85, radius + 30),
  telegraph,
  active,
  recovery,
  cooldown,
  radius,
  width: extra.width ?? (shape === 'line' || shape === 'cross' ? 24 : shape === 'ring' ? 32 : 0),
  length: extra.length ?? (shape === 'line' || shape === 'cross' ? 145 : 0),
  baseDamage,
  effectNote,
});

const TWENTY_MAIN_BOSSES = [
  {
    id: 'boss_ice_lotus_saint',
    name: 'Liên Băng Giáo Chủ (Thụy Liên Băng)',
    title: 'Nụ Cười Vô Cảm',
    region: 'Điện Sen Băng',
    tier: 'main_boss',
    maxHp: 1650,
    moveSpeed: 2.0,
    lore: 'Lấy cảm hứng từ Doma (Kimetsu no Yaiba). Kẻ ẩn sau nụ cười hiền hòa với đôi quạt sắt — thả sương băng đóng lạnh phổi và triệu hồi búp bê băng sao chép đòn đánh.',
    dropItemIds: ['ing_bang_tinh', 'ing_la_bac_ha_bang', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Quạt Sắt Sương Băng', formDescription: 'Vung quạt thả sương lạnh bào mòn Stamina.', specialRule: 'Ăn đồ nóng (Trà Gừng / Khoai Lửa) để kháng sương băng.' },
      { phaseNumber: 2, hpThresholdPercent: 55, formName: 'Kết Tinh Ngự Tử', formDescription: 'Tạo 2 búp bê băng tí hon dùng cùng bộ chiêu.', specialRule: 'Hạ búp bê băng nhanh để tránh bị kẹp sương từ 3 phía.' },
      { phaseNumber: 3, hpThresholdPercent: 25, formName: 'Tượng Bồ Tát Băng', formDescription: 'Triệu hồi tượng băng khổng lồ quét bão tuyết nửa sân.', specialRule: 'Chạy sát ra sau lưng tượng băng để đánh vào chân tượng.' },
    ],
    skills: [
      sk('ICE_01_lotus_mist', 'Liên Diệp Băng Sương', 1, 'cone', 0.7, 0.35, 0.85, 4.0, 105, 28, 'Phun sương băng làm chậm 35% và rút Stamina.'),
      sk('ICE_02_dolls', 'Kết Tinh Ngự Tử', 2, 'summon', 1.0, 0.3, 1.0, 14.0, 110, 0, 'Tạo 2 phân thân băng bắn tia lạnh.'),
      sk('ICE_03_bodhisattva', 'Vụ Băng Thụy Liên', 3, 'arc', 1.3, 0.45, 1.5, 10.0, 155, 58, 'Tượng băng quét bão tuyết cực rộng phía trước.'),
    ],
  },
  {
    id: 'boss_ant_king_beru',
    name: 'Kiến Vương Đột Biến (Hắc Giáp Vương)',
    title: 'Đỉnh Cao Tiến Hóa',
    region: 'Hang Kiến Cổ Đại',
    tier: 'main_boss',
    maxHp: 1750,
    moveSpeed: 2.7,
    lore: 'Lấy cảm hứng từ Ant King Beru (Solo Leveling). Sinh vật tiến hóa hoàn mỹ từ tổ kiến sâu trong lòng đất — biết tự hồi máu và thích nghi nếu bạn lặp đi lặp lại cùng 1 kiểu tấn công.',
    dropItemIds: ['ing_bo_cuon_chieu_khong_lo', 'ing_thit_ngoc', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tốc Độ Biến Ảnh', formDescription: 'Lướt cực nhanh và hét sóng âm gây hoảng loạn.', specialRule: 'Luân phiên Kiếm và Cung để tránh Boss thích nghi giảm sát thương.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Huyết Giáp Tái Sinh', formDescription: 'Mọc cánh dài hơn, tự hồi máu mỗi khi kéo dài khoảng cách.', specialRule: 'Giữ áp lực cận chiến và ngắt chiêu hồi máu bằng đòn nặng.' },
    ],
    skills: [
      sk('ANT_01_shriek', 'Tiếng Hét Kiến Vương', 1, 'circle', 0.65, 0.25, 0.8, 5.5, 85, 24, 'Sóng âm gây choáng nhẹ 1s quanh thân.'),
      sk('ANT_02_blink_slash', 'Biến Ảnh Xé Giáp', 1, 'line', 0.42, 0.18, 0.85, 3.0, 18, 36, 'Lướt xuyên siêu nhanh sau lưng người chơi.', { width: 20, length: 135 }),
      sk('ANT_03_royal_frenzy', 'Loạn Trảo Hắc Giáp', 2, 'arc', 0.45, 0.35, 0.9, 3.8, 68, 42, 'Combo 4 nhịp tốc độ cao + hút máu nhẹ.'),
    ],
  },
  {
    id: 'boss_siegwurm_sky',
    name: 'Bạch Long Đỉnh Mây (Thiên Không Vương)',
    title: 'Chúa Tể Tầng Mây',
    region: 'Đỉnh Núi Mây Trắng',
    tier: 'main_boss',
    maxHp: 1900,
    moveSpeed: 2.1,
    lore: 'Lấy cảm hứng từ Siegwurm (Shangri-La Frontier). Con rồng trắng khổng lồ cai trị tầng mây — phải bắn vỡ lớp vảy cánh để kéo nó xuống mặt đất.',
    dropItemIds: ['ing_thao_moc_tang_may', 'ing_thit_ngoc', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tuần Tra Tầng Mây', formDescription: 'Bay thấp xả gió lốc và tia sét trắng.', specialRule: 'Bắn Cung vào 2 cánh phát sáng để làm rồng rơi xuống đất 4 giây!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Áp Lực Bầu Trời', formDescription: 'Đáp xuống đất gầm vang tạo cột gió đẩy lùi toàn sân.', specialRule: 'Lăn xuyên qua vòng gió để áp sát đánh đầu rồng.' },
    ],
    skills: [
      sk('SKY_01_wind_line', 'Cuồng Phong Cắt Mây', 1, 'line', 0.7, 0.25, 0.9, 3.8, 28, 36, 'Luồng gió trắng xé dọc mặt sân.', { width: 32, length: 165 }),
      sk('SKY_02_sky_thunder', 'Thiên Lôi Rải Thảm', 1, 'circle', 0.75, 0.35, 0.8, 5.2, 42, 34, 'Gọi 4 vùng sét nối đuôi nhau.'),
      sk('SKY_03_pressure_ring', 'Áp Suất Tầng Mây', 2, 'ring', 1.0, 0.35, 1.2, 8.0, 145, 50, 'Vòng áp suất cực đại; lăn vào tâm để tránh bị thổi bay.'),
    ],
  },
  {
    id: 'boss_gleam_demon',
    name: 'Ma Thú Lục Nhãn (Hỏa Quỷ Đại Kiếm)',
    title: 'Bạo Chúa Tầng 74',
    region: 'Phế Tích Lửa Xanh',
    tier: 'main_boss',
    maxHp: 1550,
    moveSpeed: 1.9,
    lore: 'Lấy cảm hứng từ The Gleam Eyes (SAO). Quái thú đầu dê khổng lồ cầm thanh đại kiếm rực lửa xanh — nổi tiếng với chuỗi combo 6 nhịp liên hoàn không khoan nhượng.',
    dropItemIds: ['ing_khoai_lua', 'ing_thit_bo_sung_do', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Đại Kiếm Cuồng Bạo', formDescription: 'Chém nặng kết hợp hơi thở lửa xanh hình nón.', specialRule: 'Giữ nhịp né 3 đòn liên tiếp rồi đánh lúc Boss chống kiếm nghỉ.' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Liên Hoàn Lục Trảm', formDescription: 'Tốc độ chém tăng 35%, để lại vệt lửa xanh cháy 4s.', specialRule: 'Đừng góc tường — luôn giữ khoảng trống sau lưng để lăn.' },
    ],
    skills: [
      sk('GLM_01_heavy_combo', 'Đại Kiếm Tam Liên Trảm', 1, 'arc', 0.55, 0.35, 1.1, 3.6, 78, 38, '3 nhát chém đại kiếm liên hoàn góc rộng.'),
      sk('GLM_02_blue_breath', 'Hơi Thở Lửa Xanh', 1, 'cone', 0.85, 0.4, 1.1, 5.8, 120, 42, 'Phun lửa xanh cực nóng hình nón.'),
      sk('GLM_03_inferno_slam', 'Bổ Kiếm Bùng Cháy', 2, 'cross', 1.0, 0.3, 1.3, 8.5, 145, 52, 'Cắm đại kiếm xuống đất nổ lửa chữ thập.'),
    ],
  },
  {
    id: 'boss_paladin_shield',
    name: 'Thánh Kỵ Sĩ Bất Hoại (Thiết Giáp Vương)',
    title: 'Bức Tường Thánh Quang',
    region: 'Thành Cổ Bạch Kim',
    tier: 'main_boss',
    maxHp: 1600,
    moveSpeed: 1.8,
    lore: 'Lấy cảm hứng từ Heathcliff (SAO). Kỵ sĩ mang chiếc khiên chữ thập bất khả xâm phạm — phản công tức thì mọi đòn đánh thiếu kiên nhẫn.',
    dropItemIds: ['stone', 'ing_bui_sao_da_mai', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Thế Thủ Thánh Khiên', formDescription: 'Giơ khiên chặn đòn rồi đâm kiếm xuyên thẳng.', specialRule: 'Tuyệt đối không đánh khi khiên phát sáng vàng (counter stance)!' },
      { phaseNumber: 2, hpThresholdPercent: 40, formName: 'Thập Tự Phán Quyết', formDescription: 'Ghép kiếm vào khiên tạo đại kiếm ánh sáng quét sân.', specialRule: 'Phản công mạnh nhất trong 1.2s ngay sau khi nó kết thúc cú lao.' },
    ],
    skills: [
      sk('PLD_01_holy_guard', 'Thánh Khiên Phản Công', 1, 'counter', 0.35, 1.8, 0.9, 6.5, 52, 40, 'Khiên phát sáng vàng 1.8s; đánh vào sẽ bị phản đòn choáng.'),
      sk('PLD_02_shield_bash', 'Xung Kích Khiên Chữ Thập', 1, 'line', 0.6, 0.22, 1.0, 3.8, 24, 34, 'Lao thẳng đẩy lùi mạnh.', { width: 26, length: 125 }),
      sk('PLD_03_holy_cross', 'Thập Tự Thánh Quang', 2, 'cross', 1.1, 0.35, 1.3, 8.5, 155, 52, 'Quét 2 vệt ánh sáng khổng lồ hình chữ thập.'),
    ],
  },
  {
    id: 'boss_udaeus_blade',
    name: 'Xương Vương Vạn Kiếm (Udaeus Hang Sâu)',
    title: 'Chủ Nhân Mộ Kiếm',
    region: 'Hầm Mộ Kiếm Cổ',
    tier: 'main_boss',
    maxHp: 1700,
    moveSpeed: 1.4,
    lore: 'Lấy cảm hứng từ Udaeus (DanMachi). Bộ xương khổng lồ chôn nửa thân dưới lòng đất, triệu hồi hàng chục thanh kiếm trồi lên trước khi rút Đại Kiếm Đen khổng lồ.',
    dropItemIds: ['stone', 'essence', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Mưa Kiếm Dưới Đất', formDescription: 'Gọi kiếm trồi khắp mặt sân và gọi bộ xương nhỏ.', specialRule: 'Di chuyển liên tục khi thấy các vòng tròn sáng dưới chân.' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Rút Hắc Đại Kiếm', formDescription: 'Rút thanh kiếm đen khổng lồ dài bằng nửa đấu trường.', specialRule: 'Chém ngang siêu rộng — lăn qua gầm kiếm hoặc ra rìa xa.' },
    ],
    skills: [
      sk('UDA_01_sword_field', 'Vạn Kiếm Trồi Đất', 1, 'circle', 0.7, 0.3, 0.8, 4.2, 34, 28, '6 thanh kiếm trồi lên liên tiếp dưới chân người chơi.'),
      sk('UDA_02_skeleton_call', 'Triệu Hồi Cận Vệ Xương', 1, 'summon', 1.1, 0.3, 1.0, 15.0, 110, 0, 'Gọi 3 chiến binh xương nhỏ.'),
      sk('UDA_03_black_greatsword', 'Hắc Đại Kiếm Hoành Trảm', 2, 'arc', 1.15, 0.3, 1.6, 7.5, 145, 58, 'Nhát chém ngang khổng lồ; sau chiêu kiếm cắm đất 1.6s để phản công!'),
    ],
  },
  {
    id: 'boss_baran_thunder',
    name: 'Lôi Ma Kỵ Rồng (Hắc Lôi Đế)',
    title: 'Quân Chủ Sấm Sét',
    region: 'Đỉnh Bão Đen',
    tier: 'main_boss',
    maxHp: 1850,
    moveSpeed: 2.3,
    lore: 'Lấy cảm hứng từ Baran (Solo Leveling). Chiến binh ma tộc cưỡi rồng sét đen tung hoành giữa mây giông, phóng hơi thở sét trắng và gọi quân đoàn sấm sét.',
    dropItemIds: ['ing_luon_set', 'ing_bui_sao_da_mai', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Kỵ Rồng Sét Đen', formDescription: 'Rồng lao lướt kèm mưa sét trắng diện rộng.', specialRule: 'Bắn cung khi rồng lượn ngang để ép Boss xuống đất.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Hắc Lôi Chiến Giáp', formDescription: 'Xuống đất cầm song chủy thủ sét đánh cận chiến siêu nhanh.', specialRule: 'Chuỗi chém sét để lại cầu điện nổ trễ sau 1.5s.' },
    ],
    skills: [
      sk('BAR_01_white_lightning', 'Hơi Thở Sét Trắng', 1, 'cone', 0.85, 0.4, 1.0, 5.5, 130, 42, 'Rồng phun chùm sét trắng hình nón.'),
      sk('BAR_02_demon_legion', 'Gọi Quân Đoàn Sét', 1, 'summon', 1.1, 0.3, 1.0, 16.0, 120, 0, 'Triệu hồi 3 lính sét tốc độ cao.'),
      sk('BAR_03_hell_thunder', 'Lưới Sét Hủy Diệt', 2, 'cross', 1.0, 0.35, 1.2, 7.8, 160, 52, 'Tạo lưới sét chữ thập nổ 2 nhịp liên tiếp.'),
    ],
  },
  {
    id: 'boss_golden_alchemist',
    name: 'Hoàng Kim Ma Sư (Kẻ Hóa Vàng)',
    title: 'Lời Nguyền Kim Sắc',
    region: 'Thành Phố Vàng Cổ',
    tier: 'main_boss',
    maxHp: 1500,
    moveSpeed: 1.7,
    lore: 'Lấy cảm hứng từ Macht (Frieren). Pháp sư quý tộc với lời nguyền biến mọi thứ thành vàng ròng bất hoại — dính đủ 3 tầng Hóa Vàng bạn sẽ bị đông cứng 2.5 giây!',
    dropItemIds: ['ing_bo_dong_xu', 'ing_bui_sao_da_mai', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Lưỡi Kiếm Hoàng Kim', formDescription: 'Tạo kiếm vàng bay và các vòng tròn hóa vàng trên sàn.', specialRule: 'Mỗi đòn dính cộng 1 stack Hóa Vàng (tối đa 3 → đóng cứng 2.5s).' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Biển Vàng Bất Hoại', formDescription: 'Biến nửa đấu trường thành sàn vàng phản xạ tia phép.', specialRule: 'Di chuyển sang phần đất thường để tránh stack Hóa Vàng tăng tự động.' },
    ],
    skills: [
      sk('GLD_01_gold_wave', 'Sóng Hóa Vàng', 1, 'cone', 0.75, 0.3, 0.9, 4.5, 100, 26, 'Gây +1 stack Hóa Vàng cho mục tiêu trúng đòn.'),
      sk('GLD_02_gold_blades', 'Loạt Kiếm Vàng Bay', 1, 'line', 0.55, 0.22, 0.8, 3.4, 16, 28, 'Phóng 3 đường kiếm vàng liên tiếp.', { width: 18, length: 145 }),
      sk('GLD_03_di_agoldze', 'Vùng Đóng Vàng Toàn Sân', 2, 'ring', 1.2, 0.45, 1.3, 10.5, 150, 44, 'Tạo vòng vàng lan rộng — đứng vào tâm hoặc né đúng nhịp.'),
    ],
  },
  {
    id: 'boss_soul_scale_queen',
    name: 'Nữ Hoàng Thiên Bình (Kẻ Cân Linh Hồn)',
    title: 'Chủ Nhân Quân Rối',
    region: 'Cung Điện Cân Bằng',
    tier: 'main_boss',
    maxHp: 1480,
    moveSpeed: 1.6,
    lore: 'Lấy cảm hứng từ Aura (Frieren). Ma nữ cầm chiếc cân cổ đại điều khiển đội quân rối giấy không biết đau — phải phá 2 đĩa cân đang lơ lửng để vô hiệu hóa phép khống chế.',
    dropItemIds: ['essence', 'ing_lua_anh_trang'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Đội Quân Rối Giấy', formDescription: 'Đứng sau gọi lính rối và bắn tia tinh thần.', specialRule: 'Hạ lính rối cầm cờ để giảm giáp của Nữ Hoàng.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Thiên Bình Phán Xét', formDescription: 'Thả 2 đĩa cân sáng đối xứng — kéo máu nếu không phá kịp trong 10s.', specialRule: 'Tập trung phá đĩa cân màu đỏ trước!' },
    ],
    skills: [
      sk('SCL_01_puppet_march', 'Hành Quân Rối Giấy', 1, 'summon', 1.0, 0.3, 1.0, 12.0, 110, 0, 'Triệu hồi 4 chiến binh rối giấy tiến về phía người chơi.'),
      sk('SCL_02_soul_beam', 'Tia Cân Linh Hồn', 1, 'line', 0.7, 0.25, 0.9, 4.0, 20, 30, 'Tia phép tím rút cả HP lẫn Stamina.', { width: 22, length: 145 }),
      sk('SCL_03_balance_judgment', 'Nghi Thức Thiên Bình', 2, 'circle', 1.4, 0.4, 1.4, 14.0, 130, 50, 'Tạo 2 đĩa cân; phá đĩa đỏ để ngắt sát thương toàn sân.'),
    ],
  },
  {
    id: 'boss_zoltraak_sage',
    name: 'Cổ Ma Xuyên Giáp (Lão Ma Tàn Tích)',
    title: 'Người Sáng Tạo Tia Xuyên',
    region: 'Tháp Ma Pháp Vỡ',
    tier: 'main_boss',
    maxHp: 1420,
    moveSpeed: 1.3,
    lore: 'Lấy cảm hứng từ Qual (Frieren). Lão ma pháp cổ đại vừa thoát khỏi phong ấn trăm năm — chuyên bắn chùm tia xuyên giáp tốc độ cao kèm khiên đa giác xoay quanh thân.',
    dropItemIds: ['ing_bui_sao_da_mai', 'essence', 'stone'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Chùm Tia Cổ Đại', formDescription: 'Bắn chùm tia xuyên giáp đa làn từ xa.', specialRule: 'Chạy ngang vuông góc với hướng tia sáng ngay khi thấy vạch trắng!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Mưa Tia Liên Xạ', formDescription: 'Tạo 6 cổng phép lơ lửng bắn tia từ nhiều góc độ.', specialRule: 'Lăn liên tục theo vòng tròn và bắn cung ngắt cổng phép.' },
    ],
    skills: [
      sk('ZOL_01_pierce_beam', 'Tia Xuyên Giáp (Zoltraak)', 1, 'line', 0.65, 0.2, 0.85, 3.2, 16, 38, 'Tia trắng siêu nhanh xuyên qua giáp thường.', { width: 18, length: 170 }),
      sk('ZOL_02_hex_shield', 'Khiên Đa Giác Xoay', 1, 'counter', 0.4, 1.5, 0.8, 7.5, 48, 28, 'Chặn đạn từ phía trước trong 1.5s.'),
      sk('ZOL_03_barrage_cross', 'Lục Cổng Liên Xạ', 2, 'cross', 1.1, 0.35, 1.2, 8.5, 165, 50, '6 tia phép cắt chéo cùng lúc khắp đấu trường.'),
    ],
  },
  {
    id: 'boss_spirit_tortoise',
    name: 'Linh Quy Cổ Đảo (Sơn Quy Thần Thú)',
    title: 'Ngọn Núi Biết Đi',
    region: 'Cao Nguyên Rùa Đá',
    tier: 'main_boss',
    maxHp: 2400,
    moveSpeed: 0.7,
    lore: 'Lấy cảm hứng từ Spirit Tortoise (Shield Hero). Con rùa khổng lồ cõng cả một khu rừng trên mai — đánh vào mai gần như vô ích, phải đập vỡ 4 chân trụ để làm nó hạ đầu lộ Lõi Tim!',
    dropItemIds: ['hollowroot_core', 'stone', 'ing_thit_ngoc'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Pháo Đài Mai Đá', formDescription: 'Bước chậm gây địa chấn và phóng tia sét từ mai.', specialRule: 'Tập trung đánh vào chân trước để làm Linh Quy khuỵu xuống!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Hồi Sinh Lõi Tim', formDescription: 'Khi đầu bị chặt vẫn mọc lại nếu chưa đánh vỡ Lõi Tim phát sáng.', specialRule: 'Chạy vào vùng sáng trước cổ khi nó khuỵu xuống để chém thẳng vào Lõi!' },
    ],
    skills: [
      sk('TRT_01_mountain_stomp', 'Bước Chân Sơn Quy', 1, 'circle', 1.0, 0.3, 1.2, 4.5, 90, 44, 'Tạo sóng địa chấn rộng mỗi khi dậm chân.'),
      sk('TRT_02_shell_lightning', 'Lôi Pháo Trên Mai', 1, 'line', 1.1, 0.4, 1.2, 6.5, 30, 50, 'Phóng tia sét khổng lồ thẳng về phía trước.', { width: 36, length: 180 }),
      sk('TRT_03_core_quake', 'Bùng Nổ Lõi Cổ Đảo', 2, 'ring', 1.3, 0.45, 1.5, 11.0, 160, 58, 'Vòng chấn động kép lan từ trong ra ngoài.'),
    ],
  },
  {
    id: 'boss_machine_seraph',
    name: 'Thiên Sứ Cơ Khí (Cổ Máy Thần Điện)',
    title: 'Vệ Thần Bánh Răng',
    region: 'Thần Điện Cơ Giới Cổ',
    tier: 'main_boss',
    maxHp: 1680,
    moveSpeed: 1.9,
    lore: 'Lấy cảm hứng từ Machine God (BOFURI) & Interference Unit (Made in Abyss). Thiên sứ sáu cánh ghép từ gỗ quý và bánh răng đồng cổ, chuyển đổi mượt mà giữa cận chiến kiếm ánh sáng và pháo kích tia X.',
    dropItemIds: ['ing_bui_sao_da_mai', 'stone', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Chế Độ Cận Chiến', formDescription: 'Vung 2 lưỡi kiếm cơ khí và đẩy sóng nhiệt.', specialRule: 'Né vào khoảng trống giữa các nhát chém theo nhịp đều.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Chế Độ Pháo Đài Lục Dực', formDescription: 'Mở 6 cánh bay lơ lửng, bắn tia laser chữ `+` rồi xoay thành `×`.', specialRule: 'Chạy theo chiều xoay của tia chữ thập để không bao giờ bị cắt trúng!' },
    ],
    skills: [
      sk('SER_01_gear_slash', 'Song Kiếm Bánh Răng', 1, 'arc', 0.55, 0.25, 0.9, 3.2, 70, 32, 'Chém 2 nhịp gọn sắc.'),
      sk('SER_02_cross_laser', 'Pháo Kích Chữ Thập Xoay', 2, 'cross', 1.15, 0.6, 1.3, 8.5, 170, 48, 'Tia chữ `+` xoay 45° thành `×` cực đẹp mắt.'),
      sk('SER_03_orbital_ring', 'Vòng Nổ Thiên Thần', 2, 'ring', 0.95, 0.3, 1.1, 7.0, 125, 42, 'Nổ vòng ngoài — áp sát trung tâm để đánh.'),
    ],
  },
  {
    id: 'boss_goblin_emperor',
    name: 'Đế Vương Yêu Tinh (Cổ Tộc Chiến Tướng)',
    title: 'Chỉ Huy Vạn Binh',
    region: 'Pháo Đài Gỗ Rừng Đông',
    tier: 'main_boss',
    maxHp: 1400,
    moveSpeed: 1.8,
    lore: 'Lấy cảm hứng từ Goblin King (Log Horizon). Không mạnh nhất về thể chất nhưng cực kỳ thông minh — thổi tù và điều khiển đội hình cung thủ, khiên binh và pháp sư bọc lót cho mình.',
    dropItemIds: ['wood', 'ing_thit_heo_rung_co', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tù Và Trận Pháp', formDescription: 'Gọi lính khiên che trước mặt và cung thủ bắn yểm trợ.', specialRule: 'Ưu tiên hạ cung thủ/pháp sư phía sau trước khi dồn Boss.' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Thân Chinh Xung Trận', formDescription: 'Cầm đại kỳ lao thẳng vào chiến trận, buff cuồng nộ cho toàn bộ lính.', specialRule: 'Ngắt tiếng tù và của Boss bằng đòn đánh mạnh để chặn đợt viện binh!' },
    ],
    skills: [
      sk('GOB_01_war_horn', 'Tù Và Gọi Quân', 1, 'summon', 1.2, 0.3, 1.0, 14.0, 120, 0, 'Triệu hồi 3 lính rừng và tăng tốc cho chúng.'),
      sk('GOB_02_banner_slam', 'Cắm Cờ Chấn Địa', 1, 'circle', 0.75, 0.25, 0.95, 4.2, 65, 30, 'Đập cán cờ tạo vòng buff giáp cho đồng minh.'),
      sk('GOB_03_royal_charge', 'Xung Phong Đại Kỳ', 2, 'line', 0.65, 0.28, 1.0, 4.5, 26, 40, 'Lao thẳng xuyên đội hình đẩy lùi mọi vật cản.', { width: 30, length: 140 }),
    ],
  },
  {
    id: 'boss_abyss_madokajack',
    name: 'Ngư Vương Vực Bùn (Cự Miệng Đầm Sâu)',
    title: 'Cơn Đói Đáy Đầm',
    region: 'Hố Bùn Đầm Sâu',
    tier: 'main_boss',
    maxHp: 1520,
    moveSpeed: 1.3,
    lore: 'Lấy cảm hứng từ Madokajack (Made in Abyss). Quái vật lưỡng cư khổng lồ ẩn dưới lớp bùn đặc, mở chiếc miệng to bằng căn nhà để hút trọn nước, cá và cả nhà thám hiểm vào bụng.',
    dropItemIds: ['fish_tre', 'fish_chep', 'ing_oc_buou_ngoc'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Hố Bùn Phục Kích', formDescription: 'Phun bùn làm chậm và hút người chơi về phía miệng.', specialRule: 'Khi thấy xoáy hút, chạy ngược hướng hoặc nấp sau mô đất cứng.' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Cơn Đói Đầm Lầy', formDescription: 'Trồi toàn thân lên bờ nhảy đập bùn liên hoàn.', specialRule: 'Sau cú nuốt hụt, miệng nó mở rộng 2s — điểm yếu x2 sát thương!' },
    ],
    skills: [
      sk('MAD_01_mud_pull', 'Hút Nước Nuốt Chửng', 1, 'pull', 0.85, 0.6, 1.3, 6.5, 115, 38, 'Hút mạnh về phía miệng rồi ngoạm; né được sẽ lộ điểm yếu 1.3s!'),
      sk('MAD_02_mud_spit', 'Phun Bùn Đặc', 1, 'circle', 0.65, 0.3, 0.8, 3.8, 45, 24, 'Để lại vũng bùn dính làm chậm 50% trong 5s.'),
      sk('MAD_03_belly_flop', 'Nhảy Đập Toàn Thân', 2, 'circle', 0.95, 0.3, 1.3, 6.0, 88, 48, 'Nhảy lên cao rồi rơi xuống tạo sóng bùn lớn.'),
    ],
  },
  {
    id: 'boss_hammerbeak_matriarch',
    name: 'Chúa Điểu Mỏ Búa (Chấn Địa Ưng)',
    title: 'Nhịp Đập Vách Đá',
    region: 'Vách Đá Gió Lớn',
    tier: 'main_boss',
    maxHp: 1380,
    moveSpeed: 2.0,
    lore: 'Lấy cảm hứng từ Hammerbeak (Made in Abyss). Chim chúa khổng lồ với chiếc mỏ nặng như búa tạ — gõ xuống đất theo nhịp 1–2–3 tạo ra 3 vòng sóng chấn động liên hoàn!',
    dropItemIds: ['ing_canh_chim_da', 'ing_trung_chim_da', 'stone'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tam Nhịp Mỏ Búa', formDescription: 'Gõ mỏ tạo sóng rung vòng nhẫn liên tiếp.', specialRule: 'Học thuộc nhịp 3 tiếng gõ để lăn xuyên từng vòng sóng!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Bão Cánh Vách Đá', formDescription: 'Đập cánh thổi đá vụn rồi bổ mỏ từ trên cao.', specialRule: 'Lúc mỏ cắm kẹt xuống đất 1.5s là cơ hội vàng để đánh đầu.' },
    ],
    skills: [
      sk('HMB_01_triple_ring', 'Tam Nhịp Chấn Địa', 1, 'ring', 0.7, 0.25, 0.9, 5.2, 120, 32, 'Gõ mỏ 3 lần liên tiếp tạo 3 vòng sóng lan rộng.'),
      sk('HMB_02_beak_smash', 'Bổ Mỏ Nứt Đá', 1, 'line', 0.65, 0.22, 1.2, 3.8, 22, 38, 'Bổ mạnh dọc đường thẳng; mỏ kẹt đất 1.2s.', { width: 24, length: 110 }),
      sk('HMB_03_wing_gust', 'Cánh Bão Đá Vụn', 2, 'cone', 0.8, 0.35, 0.9, 5.8, 115, 34, 'Quạt gió thổi đá vụn đẩy lùi mạnh.'),
    ],
  },
  {
    id: 'boss_silkfang_empress',
    name: 'Nữ Hoàng Tơ Rừng (Bạch Tơ Ma Nhện)',
    title: 'Kẻ Dệt Lối Đi',
    region: 'Rừng Tơ Trắng',
    tier: 'main_boss',
    maxHp: 1460,
    moveSpeed: 2.2,
    lore: 'Lấy cảm hứng từ Silkfang (Made in Abyss). Nhện chúa khổng lồ dệt mạng tơ trong suốt giăng kín lối đi — chỉ cần chạm phải 1 sợi tơ là bị báo động và kéo thẳng về giữa ổ.',
    dropItemIds: ['ing_to_nhen_duong', 'ing_nhen', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Mạng Tơ Ẩn Mình', formDescription: 'Rải bẫy tơ làm chậm và lao cắn từ trên cây.', specialRule: 'Chém đứt các bẫy tơ trên sân trước khi chúng phủ kín lối chạy!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Tơ Đường Bọc Kén', formDescription: 'Kéo giật người chơi bằng tơ dính và gọi đàn nhện con.', specialRule: 'Dùng đòn quét rộng để vừa cắt tơ vừa dọn nhện con.' },
    ],
    skills: [
      sk('SLK_01_web_trap', 'Bẫy Tơ Trong Suốt', 1, 'circle', 0.6, 0.3, 0.8, 4.5, 42, 16, 'Tạo bẫy tơ tồn tại 8s; dẫm vào bị trói 1.5s.'),
      sk('SLK_02_silk_pull', 'Tơ Kéo Về Tổ', 1, 'pull', 0.65, 0.25, 0.9, 5.5, 115, 28, 'Bắn dây tơ kéo mục tiêu lại gần rồi ngoạm độc.'),
      sk('SLK_03_brood_call', 'Nở Kén Nhện Rừng', 2, 'summon', 1.0, 0.3, 1.0, 13.0, 100, 0, 'Gọi 4 nhện con lao về phía người chơi.'),
    ],
  },
  {
    id: 'boss_crimson_dragon',
    name: 'Xích Long Hầm Ngục (Hỏa Long Cổ Đại)',
    title: 'Đỉnh Cao Ẩm Thực Hầm Ngục',
    region: 'Lò Lửa Tầng Sâu',
    tier: 'main_boss',
    maxHp: 2000,
    moveSpeed: 1.7,
    lore: 'Lấy cảm hứng từ Red Dragon (Dungeon Meshi). Con rồng đỏ hung dữ ngủ sâu dưới lòng đất — cực kỳ nguy hiểm nhưng thịt của nó lại là nguyên liệu cho Đại Tiệc Rồng Đỏ huyền thoại!',
    dropItemIds: ['ing_thit_rong_do', 'ing_khoai_lua', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Hỏa Long Thức Giấc', formDescription: 'Phun lửa đốt sân và quật đuôi nặng nề.', specialRule: 'Đánh vào vảy ngược dưới cổ họng để ngắt hơi thở lửa!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Biển Lửa Hầm Ngục', formDescription: 'Nung đỏ cả đấu trường, mỗi bước chân để lại vệt lửa.', specialRule: 'Hạ được rớt Thịt Rồng Đỏ nấu Bít Tết, Súp Đuôi & Giăm Bông Rồng!' },
    ],
    skills: [
      sk('RED_01_dragon_breath', 'Hơi Thở Xích Long', 1, 'cone', 0.95, 0.5, 1.2, 5.8, 140, 48, 'Phun luồng lửa đỏ rực đốt cháy mặt đất 4s.'),
      sk('RED_02_tail_crush', 'Quật Đuôi Nứt Sàn', 1, 'arc', 0.65, 0.25, 1.0, 3.6, 88, 40, 'Quét đuôi tầm rộng gây đẩy lùi.'),
      sk('RED_03_magma_ring', 'Vòng Lửa Hầm Ngục', 2, 'ring', 1.1, 0.4, 1.3, 9.0, 150, 56, 'Nổ vòng lửa lớn; lăn sát vào bụng rồng để né.'),
    ],
  },
  {
    id: 'boss_chimera_sovereign',
    name: 'Hợp Thể Chimera (Vua Đổi Dạng)',
    title: 'Ba Linh Hồn Một Thể',
    region: 'Bàn Thờ Cổ Đại',
    tier: 'main_boss',
    maxHp: 1950,
    moveSpeed: 2.1,
    lore: 'Lấy cảm hứng từ Faligon / Chimera (Dungeon Meshi). Sinh vật hợp thể giữa Sư Tử, Rắn Độc và Rồng Giấy — mỗi Phase lại đổi hoàn toàn loài chủ đạo và phong cách chiến đấu!',
    dropItemIds: ['ing_thit_ngoc', 'ing_thit_rong_xanh', 'hollowroot_core'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Dạng Sư Tử Cận Chiến', formDescription: 'Vồ nhanh và gầm vang liên tục.', specialRule: 'Né sang hông mỗi khi nó hạ thấp vai.' },
      { phaseNumber: 2, hpThresholdPercent: 65, formName: 'Dạng Rắn Độc Tầm Xa', formDescription: 'Đuôi rắn dài ra phun độc và quất xa.', specialRule: 'Cẩn thận các vũng độc cắt lối di chuyển.' },
      { phaseNumber: 3, hpThresholdPercent: 30, formName: 'Dạng Rồng Hợp Nhất', formDescription: 'Bung cánh bay thấp kết hợp cả 3 bộ chiêu!', specialRule: 'Dùng toàn bộ kinh nghiệm 2 Phase đầu để kết liễu.' },
    ],
    skills: [
      sk('CHM_01_lion_pounce', 'Sư Tử Vồ Mồi', 1, 'arc', 0.5, 0.22, 0.85, 3.0, 68, 34, 'Lao vồ nhanh 2 nhịp liên tiếp.'),
      sk('CHM_02_viper_spit', 'Đuôi Rắn Phun Độc', 2, 'cone', 0.7, 0.3, 0.85, 4.2, 105, 32, 'Phun độc hình nón làm chậm và rút máu.'),
      sk('CHM_03_chimera_nova', 'Tam Thể Hợp Nhất', 3, 'cross', 1.2, 0.4, 1.4, 9.5, 165, 58, 'Vừa phun lửa vừa quật đuôi độc tạo chữ thập toàn sân.'),
    ],
  },
  {
    id: 'boss_four_beast_leviathan',
    name: 'Tứ Thú Hải Vương (Cự Thú Biển Sương)',
    title: 'Cơn Sóng Thần Sương Mù',
    region: 'Vịnh Biển Sương',
    tier: 'main_boss',
    maxHp: 2100,
    moveSpeed: 1.5,
    lore: 'Lấy cảm hứng từ Four Beast (Toriko) & Interdimensional Whale (Shield Hero). Quái thú biển khổng lồ tạo sóng thần quét ngang bờ vịnh và mưa tinh thể muối bạc.',
    dropItemIds: ['ing_tom_hum_ngoc', 'ing_ca_anh_sang', 'ing_muoi_bien_bac'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Sóng Thần Bờ Vịnh', formDescription: 'Quật vây tạo sóng thẳng cực rộng dọc bãi biển.', specialRule: 'Nấp sau các tảng đá chắn sóng mỗi khi nước biển rút xuống!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Mưa Pha Lê Biển Sâu', formDescription: 'Phun cột nước lên trời rơi xuống thành mưa gai băng muối.', specialRule: 'Hạ xong rớt nguyên liệu hải sản cấp Huyền Thoại!' },
    ],
    skills: [
      sk('LEV_01_tidal_wave', 'Sóng Thần Quét Bờ', 1, 'line', 1.1, 0.45, 1.3, 7.0, 45, 48, 'Con sóng siêu rộng; nấp sau tảng đá hoặc lăn xuyên mép sóng.', { width: 56, length: 185 }),
      sk('LEV_02_crystal_rain', 'Mưa Tinh Thể Muối', 2, 'circle', 0.7, 0.4, 0.9, 5.5, 40, 34, '5 cột tinh thể rơi liên tiếp khắp bãi.'),
      sk('LEV_03_maelstrom', 'Đại Xoáy Biển Sương', 2, 'pull', 1.0, 0.55, 1.2, 10.0, 130, 46, 'Hút toàn sân về tâm xoáy rồi nổ bọt nước.'),
    ],
  },
  {
    id: 'boss_eternal_paper_kami',
    name: 'Giấy Thần Ngàn Năm (Linh Hồn Làng Giấy)',
    title: 'True Boss · Ký Ức Bốn Mùa',
    region: 'Đền Giấy Trung Tâm (True Ending)',
    tier: 'main_boss',
    maxHp: 2500,
    moveSpeed: 2.2,
    lore: 'Boss ẩn tối thượng riêng của My Little World. Linh hồn tạo nên cả thế giới papercraft — gấp giấy tạo hạc bay, sóng giấy và tái hiện thử thách của cả 4 mùa Xuân · Hạ · Thu · Đông để kiểm chứng người xứng đáng bảo hộ Làng Giấy.',
    dropItemIds: ['hollowroot_core', 'ing_thit_ngoc', 'ing_lua_anh_trang', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Hạc Giấy Xuân – Hạ', formDescription: 'Gấp đàn hạc giấy bay lao và tỏa nắng hạ thiêu đốt.', specialRule: 'Cẩn thận đàn hạc giấy bay đổi hướng theo nhịp.' },
      { phaseNumber: 2, hpThresholdPercent: 60, formName: 'Phong Tuyết Thu – Đông', formDescription: 'Gió thu cuốn lá sắc kèm sương băng mùa đông.', specialRule: 'Kết hợp né vòng + đồ ăn 4 mùa để giữ đầy Stamina.' },
      { phaseNumber: 3, hpThresholdPercent: 25, formName: 'Vạn Diệp Đồng Tâm (True Form)', formDescription: 'Toàn bộ đấu trường gấp mở như sách pop-up khổng lồ, tung hợp chiêu 4 mùa!', specialRule: 'Vượt qua thử thách tối thượng để mở khóa danh hiệu Hộ Vệ Làng Giấy!' },
    ],
    skills: [
      sk('KMI_01_crane_flock', 'Đàn Hạc Giấy Xuyên Gió', 1, 'cone', 0.65, 0.3, 0.85, 3.8, 115, 34, 'Phóng 7 con hạc giấy bay tỏa hình quạt.'),
      sk('KMI_02_origami_blades', 'Lá Giấy Sắc Mùa Thu', 2, 'ring', 0.85, 0.3, 1.0, 6.0, 130, 42, 'Vòng lá giấy xoay quanh sân rồi thu hẹp vào tâm.'),
      sk('KMI_03_popup_cross', 'Sách Gấp Bốn Mùa', 3, 'cross', 1.2, 0.45, 1.4, 9.0, 175, 58, 'Đấu trường gấp sáng 4 màu Xuân–Hạ–Thu–Đông cắt chéo.'),
      sk('KMI_04_paper_blessing', 'Thử Thách Ngàn Năm', 3, 'circle', 1.8, 0.5, 2.0, 18.0, 160, 72, 'Tuyệt kỹ tối thượng; né chuẩn vào các ô hoa sen sáng để sống sót!'),
    ],
  },
];

async function main() {
  const data = JSON.parse(await fs.readFile(bossesPath, 'utf-8'));
  const existingIds = new Set(data.bosses.map((b) => b.id));
  let added = 0;
  for (const b of TWENTY_MAIN_BOSSES) {
    if (!existingIds.has(b.id)) {
      data.bosses.push(b);
      existingIds.add(b.id);
      added++;
    }
  }
  await fs.writeFile(bossesPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  const counts = {};
  for (const b of data.bosses) counts[b.tier] = (counts[b.tier] ?? 0) + 1;
  console.log(`ADDED ${added} main bosses -> TOTAL=${data.bosses.length}`, JSON.stringify(counts));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
