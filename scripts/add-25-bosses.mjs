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
  maxRange: extra.maxRange ?? Math.max(80, radius + 30),
  telegraph,
  active,
  recovery,
  cooldown,
  radius,
  width: extra.width ?? (shape === 'line' || shape === 'cross' ? 24 : shape === 'ring' ? 32 : 0),
  length: extra.length ?? (shape === 'line' || shape === 'cross' ? 140 : 0),
  baseDamage,
  effectNote,
});

const NEW_BOSSES = [
  // === MAIN BOSSES (+8 -> 10 total) ===
  {
    id: 'boss_tombguard_blade',
    name: 'Kiếm Thánh Mộ Cổ (Vệ Thần Tàn Kiếm)',
    title: 'Kẻ Canh Giữ Lời Thề Cổ',
    region: 'Mộ Cổ Đỉnh Đồi',
    tier: 'main_boss',
    maxHp: 1500,
    moveSpeed: 2.2,
    lore: 'Lấy cảm hứng từ Wezaemon (Shangri-La Frontier) & Igris (Solo Leveling). Vị kiếm sĩ cổ đại mãi canh giữ ngôi mộ chủ nhân; chỉ khi người chơi đỡ hoặc né trọn tuyệt kỹ Thanh Thiên mới khiến ông mỉm cười tan biến.',
    dropItemIds: ['essence', 'ing_bui_sao_da_mai', 'ancient_bark'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Kiếm Pháp Cổ Điển', formDescription: 'Rút trường kiếm đấu tay đôi tốc độ cao, ném kiếm 2 chiều.', specialRule: 'Cẩn thận đường kiếm bay ngược về sau lưng (2 nhịp).' },
      { phaseNumber: 2, hpThresholdPercent: 60, formName: 'Thiên Lôi Trợ Chiến', formDescription: 'Gọi cột sét rải rác kết hợp lướt chém liên hoàn.', specialRule: 'Mỗi 15s triệu hồi vòng sét ép di chuyển liên tục.' },
      { phaseNumber: 3, hpThresholdPercent: 25, formName: 'Đếm Ngược · Thanh Thiên', formDescription: 'Thu kiếm vào vỏ nạp khí 20 giây, ánh sáng trắng phủ kín đấu trường.', specialRule: 'Tuyệt kỹ 1-hit Sky Clear: né/parry chuẩn khung hình cuối sẽ làm Boss gục ngay lập tức!' },
    ],
    skills: [
      sk('TMB_01_return_blade', 'Phi Kiếm Hồi Quy', 1, 'line', 0.6, 0.25, 0.85, 3.8, 16, 30, 'Ném kiếm đi thẳng rồi kéo ngược về theo đường cũ (2 lần sát thương).', { width: 20, length: 150 }),
      sk('TMB_02_dash_slash', 'Lướt Chém Liên Hoàn', 1, 'arc', 0.5, 0.22, 0.9, 3.2, 65, 32, 'Chém quạt nhanh 2 nhịp liên tiếp.'),
      sk('TMB_03_thunder_rain', 'Lôi Trụ Mộ Cổ', 2, 'circle', 0.75, 0.3, 0.7, 5.0, 36, 34, 'Gọi 3 cột sét giáng liên tiếp vào vị trí người chơi.'),
      sk('TMB_04_sky_clear', 'Tuyệt Kỹ Thanh Thiên (Sky Clear)', 3, 'arc', 1.8, 0.2, 2.5, 20.0, 170, 95, 'Đòn chém ngang toàn sân — né chuẩn hoặc đỡ đòn để phá giáp Boss!'),
    ],
  },
  {
    id: 'boss_abyss_ctarnidd',
    name: 'Bạch Tuộc Đảo Luật (Ctarnidd Vực Sâu)',
    title: 'Kẻ Bẻ Cong Quy Tắc',
    region: 'Đền Chìm Đáy Hồ',
    tier: 'main_boss',
    maxHp: 1450,
    moveSpeed: 1.3,
    lore: 'Lấy cảm hứng từ Ctarnidd (Shangri-La Frontier) & Kraken (Dungeon Meshi). Sinh vật bạch tuộc cổ đại sống trong thành phố ngập nước, có khả năng đảo ngược mọi quy luật chiến đấu theo màu ngọn đèn trên xúc tu.',
    dropItemIds: ['ing_muc_sau', 'ing_tom_pha_le', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Xúc Tu Vực Thẳm', formDescription: 'Quật xúc tu tầm xa và phun mực che tầm nhìn.', specialRule: 'Chặt đứt xúc tu phát sáng để giảm sát thương Boss.' },
      { phaseNumber: 2, hpThresholdPercent: 55, formName: 'Đảo Ngược Quy Tắc', formDescription: 'Thắp đèn tím/xanh quanh sân: đèn tím khiến chạy nhanh bị rút máu, đứng yên lại hồi lực!', specialRule: 'Quan sát màu đèn trên đầu Boss để đổi cách di chuyển.' },
    ],
    skills: [
      sk('CTA_01_tentacle_slam', 'Quật Xúc Tu Dọc', 1, 'line', 0.7, 0.25, 0.95, 3.4, 20, 32, 'Đập xúc tu dọc tạo sóng nước.', { width: 28, length: 145 }),
      sk('CTA_02_whirlpool', 'Xoáy Nước Đáy Hồ', 1, 'pull', 0.9, 0.4, 1.0, 7.5, 95, 28, 'Hút người chơi vào tâm xoáy rồi quật mạnh.'),
      sk('CTA_03_rule_invert', 'Đèn Tím Đảo Luật', 2, 'ring', 1.1, 0.4, 1.2, 12.0, 140, 40, 'Kích hoạt luật đảo ngược trong 6 giây: đứng yên khi đèn tím chớp sáng!'),
      sk('CTA_04_abyss_cross', 'Thập Tự Đại Dương', 2, 'cross', 1.2, 0.35, 1.3, 9.0, 160, 46, '4 xúc tu đập chéo toàn đấu trường.'),
    ],
  },
  {
    id: 'boss_five_emotions_wood',
    name: 'Huyết Mộc Ngũ Long (Thụ Yêu Ngũ Cảm)',
    title: 'Kẻ Tách Rời Cảm Xúc',
    region: 'Rừng Sâu Chạng Vạng',
    tier: 'main_boss',
    maxHp: 1350,
    moveSpeed: 1.7,
    lore: 'Lấy cảm hứng từ Hantengu & Zohakuten (Kimetsu no Yaiba). Linh hồn hèn nhát trú trong gốc cây cổ, mỗi lần bị đe dọa lại tách ra 4 phân thân cảm xúc (Hỷ, Nộ, Ai, Lạc) trước khi hợp nhất thành 5 Rồng Gỗ bảo vệ bản thể thật tí hon.',
    dropItemIds: ['ancient_bark', 'hollowroot_core', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tứ Phân Thân Cảm Xúc', formDescription: 'Triệu hồi 4 phân thân nhỏ dùng Sét, Gió, Sóng Âm và Thương Gỗ.', specialRule: 'Hạ bớt phân thân để giảm áp lực đạn từ mọi hướng.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Hợp Thể Ngũ Long Gỗ', formDescription: '4 phân thân nhập làm 1, điều khiển 5 đầu rồng gỗ trồi khắp sân.', specialRule: 'Bản thể thật tí hon trốn ở bụi cây phát sáng rìa sân — tìm và chém bản thể thật để gây x3 sát thương!' },
    ],
    skills: [
      sk('EMO_01_sonic_scream', 'Sóng Âm Hoan Lạc', 1, 'cone', 0.65, 0.25, 0.85, 4.2, 95, 26, 'Tiếng hét hình nón gây choáng 1s nếu đứng quá gần.'),
      sk('EMO_02_drum_thunder', 'Trống Lôi Phẫn Nộ', 1, 'circle', 0.7, 0.3, 0.7, 4.5, 42, 30, 'Gõ trống gọi 3 tia sét nổ theo nhịp.'),
      sk('EMO_03_wood_dragons', 'Vô Gian Nghiệp Thụ', 2, 'summon', 1.1, 0.4, 1.2, 10.0, 150, 42, 'Triệu hồi đầu rồng gỗ lao dọc sân từ 3 hướng.'),
      sk('EMO_04_element_cross', 'Ngũ Hành Giao Cắt', 2, 'cross', 1.3, 0.4, 1.4, 11.0, 165, 50, 'Rồng gỗ phun sét + gió cắt chéo đấu trường.'),
    ],
  },
  {
    id: 'boss_moon_phantom',
    name: 'Nguyệt Ảnh Kiếm Quỷ (Vô Minh)',
    title: 'Bóng Trăng Lưỡi Liềm',
    region: 'Đền Trăng Khuyết',
    tier: 'main_boss',
    maxHp: 1600,
    moveSpeed: 2.4,
    lore: 'Lấy cảm hứng từ Kokushibo (Kimetsu no Yaiba). Kiếm sĩ cổ đại đánh đổi thân xác thành giấy bạc để theo đuổi đường kiếm hoàn mỹ — mỗi nhát chém kéo theo hàng loạt lưỡi liềm ánh trăng bay lệch quỹ đạo.',
    dropItemIds: ['ing_lua_anh_trang', 'ing_bui_sao_da_mai', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Hơi Thở Mặt Trăng', formDescription: 'Kiếm pháp rút kiếm nhanh kèm lưỡi liềm phụ.', specialRule: 'Chú ý các lưỡi liềm nhỏ bay chậm sau đường kiếm chính.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Trường Kiếm Phân Nhánh', formDescription: 'Thanh kiếm kéo dài gấp đôi và mọc nhánh, tầm quét cực rộng.', specialRule: 'Tầm chém xa hơn nhiều — phải lăn sát vào trong để đánh.' },
      { phaseNumber: 3, hpThresholdPercent: 20, formName: 'Nguyệt Hồng Bão Kiếm', formDescription: 'Toàn thân tỏa kiếm khí 360°, giáng cột ánh trăng khắp sân.', specialRule: 'Giữ nhịp né vòng tròn đều để tránh cột trăng giáng xuống.' },
    ],
    skills: [
      sk('MON_01_dark_moon', 'Nhất Thức · Ám Nguyệt', 1, 'arc', 0.48, 0.2, 0.8, 2.8, 72, 32, 'Rút kiếm cực nhanh kèm 4 lưỡi liềm bay tỏa.'),
      sk('MON_02_crescent_ring', 'Lục Thức · Cô Nguyệt', 2, 'ring', 0.85, 0.3, 1.0, 6.2, 125, 44, 'Lốc lưỡi liềm quét vòng ngoài — áp sát Boss để tránh.'),
      sk('MON_03_moon_pillars', 'Thập Lục Thức · Nguyệt Hồng', 3, 'line', 1.15, 0.35, 1.3, 9.5, 30, 58, '6 cột ánh trăng giáng thẳng xuống tạo đường cắt dày đặc.', { width: 26, length: 160 }),
    ],
  },
  {
    id: 'boss_black_goliath',
    name: 'Khổng Lồ Ma Thạch (Hắc Thạch Vương)',
    title: 'Hộ Vệ Tầng Sâu',
    region: 'Hang Đá Cổ Đại',
    tier: 'main_boss',
    maxHp: 1800,
    moveSpeed: 1.2,
    lore: 'Lấy cảm hứng từ Black Goliath (DanMachi) & Spirit Tortoise (Shield Hero). Gã khổng lồ kết tinh từ quặng cổ và ma thạch, có khả năng tự hàn gắn thân thể siêu tốc cho tới khi Lõi Ma Thạch trước ngực bị đập vỡ.',
    dropItemIds: ['stone', 'essence', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Giáp Đá Bất Hoại', formDescription: 'Thân đá nặng nề, tự hồi 1.5% HP mỗi 3 giây.', specialRule: 'Đánh vào chân để làm nó quỳ xuống, lộ Lõi Ma Thạch trước ngực!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Gầm Thét Sóng Âm', formDescription: 'Lõi ngực nứt đỏ rực, tung tiếng gầm phá hủy địa hình.', specialRule: 'Khi Boss há miệng nạp sóng âm, chạy ra sau lưng để né hình nón cực rộng.' },
    ],
    skills: [
      sk('GOL_01_quake_slam', 'Đấm Vỡ Địa Tầng', 1, 'circle', 0.9, 0.25, 1.2, 4.0, 75, 40, 'Đập mạnh tạo vệt đá nứt làm chậm di chuyển.'),
      sk('GOL_02_boulder_throw', 'Ném Tảng Ma Thạch', 1, 'line', 0.75, 0.25, 0.95, 4.8, 28, 35, 'Ném tảng đá vỡ thành mảnh nhỏ khi chạm đất.', { width: 32, length: 145 }),
      sk('GOL_03_sonic_roar', 'Tiếng Gầm Phá Hủy', 2, 'cone', 1.2, 0.5, 1.5, 9.0, 140, 55, 'Sóng âm hình nón siêu rộng đẩy lùi mạnh.'),
    ],
  },
  {
    id: 'boss_spore_hydra',
    name: 'Rồng Độc Đầm Cổ (Hydra Bào Tử)',
    title: 'Chúa Tể Mưa Độc',
    region: 'Đầm Lầy Độc Tố',
    tier: 'main_boss',
    maxHp: 1400,
    moveSpeed: 1.4,
    lore: 'Lấy cảm hứng từ Poison Dragon (BOFURI) & Made in Abyss. Rồng 3 đầu mọc đầy nấm bào tử tím — trận chiến khuyến khích người chơi chuẩn bị trước món ăn Kháng Độc (*Gỏi Mầm Cây Phun Gai*, *Cháo Củ Dền Hát*)!',
    dropItemIds: ['ing_mam_cay_phun_gai', 'ing_nam_doi_mau', 'ing_thit_rong_xanh'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tam Đầu Phun Độc', formDescription: '3 đầu luân phiên phun vũng độc tồn tại trên sân.', specialRule: 'Ăn món Kháng Độc trước trận để đi xuyên vũng độc không mất máu!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Mưa Bào Tử Tím', formDescription: 'Ngẩng 3 đầu gọi mưa độc phủ 60% đấu trường.', specialRule: 'Tìm các ô sáng xanh (nơi thảo mộc giải độc mọc) để đứng tránh mưa.' },
    ],
    skills: [
      sk('HYD_01_venom_pool', 'Phun Vũng Bào Tử', 1, 'circle', 0.7, 0.3, 0.8, 3.8, 46, 22, 'Để lại vũng độc 7 giây gây rút máu theo thời gian.'),
      sk('HYD_02_triple_bite', 'Tam Đầu Cắn Quét', 1, 'arc', 0.65, 0.25, 1.0, 3.5, 72, 34, 'Ba đầu táp liên tiếp hình quạt rộng.'),
      sk('HYD_03_acid_rain', 'Mưa Bào Tử Toàn Sân', 2, 'ring', 1.3, 0.6, 1.4, 12.0, 150, 48, 'Phủ mưa độc diện rộng; ăn đồ kháng độc hoặc đứng vào vùng sáng xanh.'),
    ],
  },
  {
    id: 'boss_night_monarch',
    name: 'Quỷ Vương Đếm Ngược (Hắc Dạ Chi Chủ)',
    title: 'Nỗi Sợ Bình Minh',
    region: 'Quảng Trường Bóng Tối (22:00 – 06:00)',
    tier: 'main_boss',
    maxHp: 2200,
    moveSpeed: 2.3,
    lore: 'Lấy cảm hứng từ Muzan (Kimetsu no Yaiba). Thực thể bóng đêm sinh ra từ nỗi sợ ánh sáng — gần như bất tử trong đêm tối, nhưng suy yếu rõ rệt khi đồng hồ `DayNightClock` tiến sát 06:00 sáng!',
    dropItemIds: ['hollowroot_core', 'ing_thit_ngoc', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Bạch Tiên Loạn Vũ', formDescription: 'Quật hàng loạt roi giấy đen tầm xa tốc độ cao.', specialRule: 'Duy trì áp lực để kìm chân Boss không cho chạy trốn vào bóng tối.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Đếm Ngược Bình Minh', formDescription: 'Tung sóng xung kích thần kinh và nổ gai máu toàn sân.', specialRule: 'Sống sót tới khi đồng hồ điểm 06:00 sáng: ánh nắng thiêu đốt giáp Boss, cho phép dứt điểm dễ dàng!' },
    ],
    skills: [
      sk('NIG_01_whip_flurry', 'Bạch Tiên Loạn Vũ', 1, 'arc', 0.5, 0.3, 0.8, 2.9, 90, 34, 'Quật roi tốc độ cao liên tiếp 3 nhịp.'),
      sk('NIG_02_blood_bramble', 'Hắc Huyết Chỉ Cức', 1, 'circle', 0.75, 0.25, 0.9, 5.2, 55, 30, 'Gai đen trồi lên trói chân 1.5s nếu dính đòn.'),
      sk('NIG_03_nerve_shock', 'Xung Kích Thần Kinh', 2, 'ring', 1.1, 0.3, 1.3, 10.5, 145, 45, 'Sóng nổ làm choáng/đảo hướng 1.5s — lăn xuyên sóng đúng lúc để né!'),
    ],
  },
  {
    id: 'boss_green_dragon',
    name: 'Rồng Xanh Cổ Đại (Lục Long Rừng Thiêng)',
    title: 'Vệ Binh Tán Rừng',
    region: 'Đỉnh Rừng Cổ',
    tier: 'main_boss',
    maxHp: 1700,
    moveSpeed: 1.8,
    lore: 'Lấy cảm hứng từ Green Dragon (Dungeon Meshi) & Solar Dragon (Frieren). Con rồng phủ đầy rêu và dương xỉ cổ đại; lớp vảy gần như miễn nhiễm đạn tầm xa, chỉ lộ điểm yếu mềm ở vùng cổ khi nó cúi xuống phun hơi thở.',
    dropItemIds: ['ing_thit_rong_xanh', 'essence', 'ancient_bark'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Vảy Rêu Bất Xuyên', formDescription: 'Quật đuôi nặng nề và phun hơi thở bào tử.', specialRule: 'Vảy giảm 60% sát thương cung; đánh cận chiến vào cổ sau khi nó phun lửa/bào tử!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Cánh Rừng Nổi Giận', formDescription: 'Đập cánh tạo gió lốc đẩy lùi rồi lao bổ nhào.', specialRule: 'Chạy ngược gió vào sát chân trụ đá để không bị thổi ra rìa vực.' },
    ],
    skills: [
      sk('GRD_01_tail_whip', 'Quật Đuôi Rêu', 1, 'arc', 0.65, 0.25, 1.0, 3.4, 85, 36, 'Quét đuôi rộng 180° phía sau và bên hông.'),
      sk('GRD_02_forest_breath', 'Hơi Thở Lục Long', 1, 'cone', 0.95, 0.45, 1.3, 6.0, 130, 44, 'Phun luồng khí xanh cực mạnh; sau chiêu cổ rồng hạ thấp 1.3s.'),
      sk('GRD_03_gale_dive', 'Bổ Nhào Bão Lá', 2, 'line', 1.0, 0.3, 1.2, 8.5, 36, 52, 'Lao thẳng xuyên sân tạo gió lốc hai bên.', { width: 40, length: 170 }),
    ],
  },

  // === MINI-BOSSES (+7 -> 8 total) ===
  {
    id: 'boss_pot_artisan',
    name: 'Thợ Gốm Đầm Sâu (Bình Quỷ Ngư)',
    title: 'Kẻ Sưu Tầm Bình Gốm',
    region: 'Lò Gốm Bỏ Hoang Ven Ao',
    tier: 'mini_boss',
    maxHp: 760,
    moveSpeed: 1.8,
    lore: 'Lấy cảm hứng từ Gyokko (Kimetsu no Yaiba). Yêu quái ám ảnh với bình gốm đất nung; ẩn mình và dịch chuyển tức thời giữa 4 chiếc bình rải khắp sân trước khi lột xác sang dạng vảy kim cương.',
    dropItemIds: ['clay_pot', 'jar', 'fish_chep'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Dịch Chuyển Bình Gốm', formDescription: 'Chui từ bình này sang bình khác, thả lồng nước giam cầm.', specialRule: 'Đập vỡ các bình gốm rải trên sân để khóa khả năng dịch chuyển của Boss!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Lột Vảy Kim Cương', formDescription: 'Bỏ bình, hóa dạng người cá vảy cứng lướt cực nhanh.', specialRule: 'Tốc độ tăng gấp đôi nhưng không còn dịch chuyển.' },
    ],
    skills: [
      sk('POT_01_water_prison', 'Thủy Ngục Bát', 1, 'circle', 0.8, 0.3, 0.9, 6.0, 38, 22, 'Nhốt người chơi trong lồng nước 2.5s; chém nhanh để phá lồng.'),
      sk('POT_02_needle_fish', 'Thiên Bản Châm Ngư', 1, 'cone', 0.65, 0.3, 0.85, 4.2, 95, 24, 'Bắn loạt gai cá gây tê làm chậm.'),
      sk('POT_03_diamond_dash', 'Thần Thủ Lướt Sóng', 2, 'line', 0.45, 0.2, 0.75, 3.2, 18, 36, 'Lướt tia chớp xuyên ngang để lại vệt nước nổ.', { width: 22, length: 130 }),
    ],
  },
  {
    id: 'boss_black_minotaur',
    name: 'Khổng Lồ Rìu Sắt (Hắc Ngưu Vương)',
    title: 'Đấu Sĩ Không Khoan Nhượng',
    region: 'Bãi Đá Rừng Tây',
    tier: 'mini_boss',
    maxHp: 920,
    moveSpeed: 1.9,
    lore: 'Lấy cảm hứng từ Asterius (DanMachi) & Illfang (SAO). Chiến binh đầu trâu tôn thờ sức mạnh thuần túy — khi xuống 30% máu sẽ vứt bỏ rìu nặng để rút song đao tấn công với tốc độ điên cuồng.',
    dropItemIds: ['ing_thit_bo_sung_do', 'stone', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Đại Phủ Hắc Ngưu', formDescription: 'Vung rìu nặng sát thương lớn và húc sừng thẳng.', specialRule: 'Đọc động tác nhấc vai để né cú bổ rìu.' },
      { phaseNumber: 2, hpThresholdPercent: 30, formName: 'Vứt Rìu · Song Đao Cuồng Phong', formDescription: 'Đổi hoàn toàn bộ chiêu sang chém nhanh liên hoàn.', specialRule: 'Khoảng nghỉ ngắn hơn — chờ hết chuỗi 3 chém mới phản công.' },
    ],
    skills: [
      sk('MIN_01_horn_charge', 'Húc Sừng Phá Trận', 1, 'line', 0.7, 0.3, 1.1, 4.5, 24, 38, 'Lao thẳng cực nhanh; nếu húc vào đá sẽ bị choáng 2.5s!', { width: 28, length: 140 }),
      sk('MIN_02_axe_cleave', 'Bổ Rìu Chấn Động', 1, 'arc', 0.75, 0.22, 1.1, 3.8, 72, 42, 'Quét rìu nặng gây đẩy lùi mạnh.'),
      sk('MIN_03_twin_flurry', 'Song Đao Loạn Vũ', 2, 'arc', 0.42, 0.35, 0.85, 3.0, 62, 34, 'Combo 3 nhát chém tốc độ cao.'),
    ],
  },
  {
    id: 'boss_compass_fighter',
    name: 'Võ Sĩ La Bàn (Xích Quyền)',
    title: 'Kẻ Đọc Sát Khí',
    region: 'Võ Đài Đá Cổ',
    tier: 'mini_boss',
    maxHp: 880,
    moveSpeed: 2.3,
    lore: 'Lấy cảm hứng từ Akaza (Kimetsu no Yaiba). Bóng ma võ sĩ mở trận đồ bông tuyết dưới chân để cảm nhận mọi ý định tấn công; đánh trực diện khi La Bàn sáng sẽ bị phản đòn tức thì.',
    dropItemIds: ['essence', 'ing_bang_tinh'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Trận Đồ La Bàn', formDescription: 'Trải vòng sáng bông tuyết dưới chân, phản xạ cực nhạy.', specialRule: 'Không đánh vào lúc vòng La Bàn chớp đỏ (thế phản đòn).' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Không Thức Liên Đả', formDescription: 'Tung sóng đấm không khí tầm xa lẫn áp sát liên tục.', specialRule: 'Giữ nhịp né ngang trước loạt sóng đấm tầm xa.' },
    ],
    skills: [
      sk('CMP_01_compass_counter', 'La Bàn Phản Kích', 1, 'counter', 0.4, 1.6, 0.85, 7.0, 50, 42, 'Vòng tuyết chớp đỏ 1.6s; ai đánh vào sẽ ăn đấm phản cực mạnh.'),
      sk('CMP_02_air_type', 'Không Thức · Quyền Kình', 2, 'line', 0.5, 0.2, 0.75, 3.0, 18, 28, 'Đấm vào không khí bắn 3 sóng xung kích liên tiếp.', { width: 20, length: 135 }),
      sk('CMP_03_annihilation', 'Diệt Thức Bùng Nổ', 2, 'circle', 0.9, 0.25, 1.2, 7.5, 75, 48, 'Dồn khí nổ sóng xung kích quanh thân.'),
    ],
  },
  {
    id: 'boss_twin_head_serpent',
    name: 'Song Đầu Xà Hỏa Vụ (Amphisbaena)',
    title: 'Quái Xà Lửa & Sương',
    region: 'Suối Nước Nóng Rừng Sâu',
    tier: 'mini_boss',
    maxHp: 860,
    moveSpeed: 1.7,
    lore: 'Lấy cảm hứng từ Amphisbaena (DanMachi). Con rắn khổng lồ hai đầu: đầu đỏ phun lửa xanh cháy được cả trên mặt nước, đầu trắng phun màn sương dày che khuất mọi telegraph nếu không phá kịp.',
    dropItemIds: ['ing_thit_ran_bien', 'ing_khoai_lua', 'ing_dua_suong_mu'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Hỏa – Vụ Luân Phiên', formDescription: 'Đầu trắng phun sương mù, đầu đỏ bắn cầu lửa từ trong sương.', specialRule: 'Dùng đòn gió hoặc chạy khỏi vùng sương để nhìn rõ đầu đỏ.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Bão Hơi Nước Sôi', formDescription: 'Cả hai đầu hợp lực tạo vùng hơi nước sôi bỏng rát.', specialRule: 'Chạy vòng ngoài khi 2 đầu chụm lại nạp chiêu.' },
    ],
    skills: [
      sk('AMP_01_mist_veil', 'Màn Sương Dày Đặc', 1, 'circle', 0.7, 0.4, 0.8, 7.0, 85, 14, 'Phủ sương mù giảm tầm nhìn 5 giây.'),
      sk('AMP_02_blue_flame', 'Lửa Xanh Bùng Cháy', 1, 'cone', 0.75, 0.3, 0.9, 4.2, 105, 36, 'Phun lửa xanh hình nón gây bỏng.'),
      sk('AMP_03_steam_nova', 'Nổ Hơi Nước Sôi', 2, 'ring', 1.1, 0.35, 1.2, 8.5, 120, 44, 'Vòng hơi nước sôi lan rộng khắp suối.'),
    ],
  },
  {
    id: 'boss_nightslayer_wolf',
    name: 'Sói Bóng Đêm (Dạ Sát Lang)',
    title: 'Bóng Ma Vết Cắn Nguyền',
    region: 'Rừng Thông Đêm Tối',
    tier: 'mini_boss',
    maxHp: 840,
    moveSpeed: 2.6,
    lore: 'Lấy cảm hứng từ Lycagon (Shangri-La Frontier). Con sói đen khổng lồ tạo ra 2 phân thân bóng tối chạy vòng quanh con mồi — vết cắn của nó để lại Dấu Ấn tăng sát thương bạn nhận vào nhưng cũng tăng 20% sát thương bạn gây ra!',
    dropItemIds: ['essence', 'ing_thit_tho_dien'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Bầy Bóng Sói', formDescription: 'Lao vồ nhanh từ bóng tối và gọi 2 bóng giả.', specialRule: 'Chỉ con sói thật có đôi mắt ánh đỏ — tập trung đánh con thật!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Cuồng Sát Đêm Đen', formDescription: 'Biến mất vào bóng tối 1.5s rồi vồ liên tiếp 3 lần.', specialRule: 'Nghe tiếng gầm nhỏ trước mỗi cú vồ để lăn né.' },
    ],
    skills: [
      sk('WLF_01_shadow_clone', 'Phân Thân Bóng Đêm', 1, 'summon', 0.8, 0.25, 0.8, 10.0, 90, 0, 'Tạo 2 bóng giả tấn công kèm; 1 đòn đánh vào bóng giả sẽ làm nó tan.'),
      sk('WLF_02_curse_bite', 'Vết Cắn Lời Nguyền', 1, 'arc', 0.45, 0.2, 0.85, 3.2, 58, 32, 'Gắn Dấu Ấn 10s: nhận thêm 15% sát thương nhưng đánh mạnh hơn 20%.'),
      sk('WLF_03_eclipse_lunge', 'Tam Liên Phóng Bóng', 2, 'line', 0.55, 0.2, 0.9, 5.5, 20, 36, 'Lao xuyên 3 lần liên tiếp theo hình tam giác.', { width: 22, length: 130 }),
    ],
  },
  {
    id: 'boss_skull_centipede',
    name: 'Rết Xương Hang Sâu (Tử Liêm)',
    title: 'Lưỡi Hái Vách Đá',
    region: 'Hang Động Sâu',
    tier: 'mini_boss',
    maxHp: 900,
    moveSpeed: 1.8,
    lore: 'Lấy cảm hứng từ The Skull Reaper (SAO). Con rết xương khổng lồ bò dọc vách hang với 2 lưỡi hái cực dài quét gần kín mặt trước — chạy lùi sẽ ăn trọn đòn, chỉ có lăn vào sát thân mới sống sót!',
    dropItemIds: ['ing_bo_cuon_chieu_khong_lo', 'stone', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Song Liêm Quét Hang', formDescription: 'Quét 2 lưỡi hái tầm rất xa phía trước.', specialRule: 'Vùng nguy hiểm nằm ở rìa xa — lăn vào gần bụng rết để an toàn.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Cuộn Thân Bão Xương', formDescription: 'Cuộn tròn xoay nhanh rồi phun gai xương.', specialRule: 'Chạy ra xa lúc nó cuộn tròn, áp sát lại ngay khi nó dừng.' },
    ],
    skills: [
      sk('SKL_01_wide_scythe', 'Song Liêm 220°', 1, 'arc', 0.72, 0.22, 1.1, 3.6, 95, 42, 'Tầm quét cực rộng phía trước; né sát vào trong thân.'),
      sk('SKL_02_bone_spin', 'Vòng Xoay Xương Trắng', 2, 'circle', 0.85, 0.45, 1.2, 6.5, 78, 38, 'Cuộn tròn xoay gây sát thương liên tục quanh thân.'),
      sk('SKL_03_acid_line', 'Phun Dịch Hang Động', 2, 'line', 0.65, 0.25, 0.9, 4.8, 18, 30, 'Phun vệt dịch ăn mòn dọc hang.', { width: 22, length: 135 }),
    ],
  },
  {
    id: 'boss_statue_three_laws',
    name: 'Tượng Thần Ba Điều Luật (Thạch Thần Cổ Đền)',
    title: 'Phán Quan Đền Đá',
    region: 'Đại Sảnh Đền Cổ',
    tier: 'mini_boss',
    maxHp: 1050,
    moveSpeed: 0.6,
    lore: 'Lấy cảm hứng từ Statue of God (Solo Leveling). Bức tượng đá khổng lồ bất động giữa đền, chỉ tấn công bằng tia mắt quét thẳng và các tượng cận vệ khi người chơi vi phạm nhịp di chuyển.',
    dropItemIds: ['stone', 'ing_bui_sao_da_mai', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Ánh Nhìn Phán Xét', formDescription: 'Tượng ngồi yên, quét tia mắt đỏ chậm khắp sảnh.', specialRule: 'Nấp sau 4 cột đá cổ mỗi khi mắt tượng rực đỏ!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Thức Tỉnh Thạch Thần', formDescription: 'Đứng dậy đập sảnh và gọi 2 tượng lính đá.', specialRule: 'Phá tượng lính cầm khiên để mở lại khoảng trống di chuyển.' },
    ],
    skills: [
      sk('STA_01_eye_beam', 'Tia Mắt Phán Xét', 1, 'line', 1.1, 0.6, 1.2, 6.0, 22, 55, 'Tia laser quét chậm từ trái sang phải; nấp sau cột đá!', { width: 24, length: 180 }),
      sk('STA_02_summon_guard', 'Gọi Tượng Cận Vệ', 2, 'summon', 1.2, 0.3, 1.0, 14.0, 100, 0, 'Đánh thức 2 tượng đá canh đền.'),
      sk('STA_03_sanctum_slam', 'Nện Đại Sảnh', 2, 'circle', 1.0, 0.25, 1.3, 5.5, 85, 44, 'Đập mạnh làm rơi mảnh đá từ trần đền.'),
    ],
  },

  // === UNIQUE WEATHER BOSSES (+5 -> 6 total) ===
  {
    id: 'boss_storm_eel',
    name: 'Lươn Sét Sông Sương (Lôi Mạn)',
    title: 'Bá Chủ Ngày Bão',
    region: 'Sông Sương (Chỉ xuất hiện khi Trời Bão)',
    tier: 'unique_weather',
    maxHp: 850,
    moveSpeed: 2.4,
    lore: 'Lấy cảm hứng từ Infinite Dendrogram (UBM theo thời tiết) & Baran (Solo Leveling). Chỉ ngoi lên mặt sông khi sấm sét đánh xuống; cơ thể tích điện tạo vòng sét lan trên mặt nước.',
    dropItemIds: ['ing_luon_set', 'ing_trung_ca_anh_sao', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Lướt Sóng Tích Điện', formDescription: 'Lặn xuống nước rồi phóng lao dọc bờ sông.', specialRule: 'Tránh đứng sát mép nước khi vòng điện xanh sáng lên.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Lôi Bão Toàn Sông', formDescription: 'Gọi sét giáng theo lưới chữ thập quanh bờ sông.', specialRule: 'Hạ được sẽ rơi Lươn Sét hiếm để nấu món tăng tốc chạy!' },
    ],
    skills: [
      sk('EEL_01_shock_ring', 'Vòng Điện Mặt Nước', 1, 'ring', 0.8, 0.25, 0.9, 4.5, 105, 32, 'Sóng sét lan tròn từ điểm nó lặn xuống.'),
      sk('EEL_02_volt_dash', 'Lao Sét Dọc Bờ', 1, 'line', 0.55, 0.22, 0.85, 3.6, 20, 34, 'Phóng thẳng dọc bờ để lại vệt điện 2s.', { width: 22, length: 145 }),
      sk('EEL_03_storm_cross', 'Thập Tự Lôi Bão', 2, 'cross', 1.1, 0.35, 1.2, 8.0, 150, 46, 'Sét giáng hình chữ thập rồi xoay 45°.'),
    ],
  },
  {
    id: 'boss_frost_boar_king',
    name: 'Heo Rừng Chúa Băng Giá (Hàn Trư Vương)',
    title: 'Quái Thú Đêm Tuyết',
    region: 'Rừng Cổ (Đêm Tuyết Rơi Mùa Đông)',
    tier: 'unique_weather',
    maxHp: 960,
    moveSpeed: 2.2,
    lore: 'Lấy cảm hứng từ UBM (Infinite Dendrogram) & Silverwing (BOFURI). Phiên bản biến dị mùa đông của Heo Rừng: cặp nanh đóng băng biến mặt đất thành sân trượt mỗi khi nó húc qua.',
    dropItemIds: ['ing_thit_heo_rung_co', 'ing_bang_tinh', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Băng Nanh Xung Kích', formDescription: 'Húc băng để lại vệt trơn trượt dọc đường chạy.', specialRule: 'Ăn Khoai Lửa hoặc Trà Gừng Bão Tố để không bị trượt băng!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Bão Tuyết Nổi Điên', formDescription: 'Dậm chân gọi mưa mảnh băng rơi quanh sân.', specialRule: 'Dụ nó húc vào cây/đá để làm vỡ giáp băng trên lưng.' },
    ],
    skills: [
      sk('FBR_01_ice_charge', 'Húc Băng Trượt Sân', 1, 'line', 0.65, 0.3, 1.0, 3.8, 26, 36, 'Để lại vệt băng trơn 6 giây.', { width: 30, length: 145 }),
      sk('FBR_02_frost_stomp', 'Dậm Băng Nổ Vòng', 1, 'circle', 0.8, 0.25, 1.0, 4.8, 70, 34, 'Đóng băng đất quanh thân gây chậm 40%.'),
      sk('FBR_03_hail_shower', 'Mưa Đá Mùa Đông', 2, 'circle', 0.7, 0.4, 0.9, 6.5, 38, 30, 'Gọi 5 cụm băng rơi ngẫu nhiên kèm telegraph rõ.'),
    ],
  },
  {
    id: 'boss_echo_crow',
    name: 'Quái Điểu Sương Mù (Vụ Ưng Giả Giọng)',
    title: 'Tiếng Gọi Trong Sương',
    region: 'Rừng Sương Mù (Sáng Sớm)',
    tier: 'unique_weather',
    maxHp: 720,
    moveSpeed: 2.5,
    lore: 'Lấy cảm hứng trực tiếp từ Corpse-Weeper (Made in Abyss). Loài chim săn mồi có hộp thanh quản kỳ dị nhại lại giọng Bác Tư hoặc Cô Mai kêu cứu để dụ người chơi vào ổ phục kích.',
    dropItemIds: ['ing_canh_chim_da', 'ing_trung_chim_da', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Phục Kích Giả Giọng', formDescription: 'Bay lượn cao và lao sà xuống theo bầy.', specialRule: 'Khi bay cao né được kiếm — dùng Cung bắn rụng để làm nó choáng!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Đàn Quạ Vây Sương', formDescription: 'Gọi thêm 2 quạ con sà xuống cùng lúc từ 2 hướng.', specialRule: 'Dọn quạ con trước để tránh bị kẹp góc.' },
    ],
    skills: [
      sk('CRW_01_dive_line', 'Lao Sà Cắt Gió', 1, 'line', 0.55, 0.2, 0.85, 3.2, 18, 28, 'Lao thẳng từ trên cao xuống rồi vút lên lại.', { width: 22, length: 135 }),
      sk('CRW_02_feather_cone', 'Mưa Lông Sắc', 1, 'cone', 0.65, 0.25, 0.8, 4.2, 95, 24, 'Đập cánh bắn chùm lông sắc hình nón.'),
      sk('CRW_03_flock_call', 'Tiếng Kêu Dụ Bầy', 2, 'summon', 1.0, 0.3, 1.0, 12.0, 120, 0, 'Gọi 2 quạ nhỏ sà xuống hỗ trợ.'),
    ],
  },
  {
    id: 'boss_splitjaw_serpent',
    name: 'Rắn Hàm Chẻ Nắng Gắt (Xích Nha Xà)',
    title: 'Bóng Đỏ Giữa Trưa',
    region: 'Rừng Đá (Trưa Nắng Gắt Mùa Hè)',
    tier: 'unique_weather',
    maxHp: 890,
    moveSpeed: 2.7,
    lore: 'Lấy cảm hứng từ Crimson Splitjaw (Made in Abyss). Con rắn bay màu đỏ rực với bộ hàm chẻ đôi săn mồi theo đường lao thẳng cực nhanh; chỉ sợ ánh sáng chói hoặc va phải đá cứng.',
    dropItemIds: ['ing_thit_ran_bien', 'ing_khoai_lua', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Lao Xuyên Tốc Độ', formDescription: 'Lượn vòng trên cao rồi lao thẳng tốc độ cực đại.', specialRule: 'Đứng trước tảng đá/cột để dụ nó lao đâm vào → choáng 3 giây!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Hàm Chẻ Điên Cuồng', formDescription: 'Lao 2 lượt liên tiếp và quật đuôi lửa.', specialRule: 'Chuẩn bị đồ ăn chống say nắng giữa trưa hè.' },
    ],
    skills: [
      sk('SPJ_01_crimson_dash', 'Xích Nha Xuyên Phá', 1, 'line', 0.6, 0.22, 1.0, 3.6, 24, 40, 'Đường lao siêu dài; dụ đâm vào cột đá để gây choáng 3s!', { width: 26, length: 165 }),
      sk('SPJ_02_split_bite', 'Hàm Chẻ Ngoạm Rộng', 1, 'arc', 0.55, 0.2, 0.9, 3.4, 68, 34, 'Mở rộng hàm chẻ đôi ngoạm phía trước.'),
      sk('SPJ_03_heat_ring', 'Vòng Nhiệt Nắng Gắt', 2, 'ring', 0.9, 0.3, 1.1, 7.5, 115, 38, 'Quấn vòng tạo sóng nhiệt thiêu đốt.'),
    ],
  },
  {
    id: 'boss_soul_eater_steed',
    name: 'Kỵ Sĩ Hút Hồn Mùa Thu (Thực Hồn Mã)',
    title: 'Bóng Ngựa Không Đầu',
    region: 'Cánh Đồng Gió (Đêm Mùa Thu)',
    tier: 'unique_weather',
    maxHp: 940,
    moveSpeed: 2.4,
    lore: 'Lấy cảm hứng từ Soul Eater (Shield Hero). Con ngựa xương ma quái chỉ xuất hiện vào đêm gió mùa thu — mỗi cú húc của nó không chỉ trừ HP mà còn hút trực tiếp Stamina của người chơi!',
    dropItemIds: ['essence', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Bước Chân Hút Lực', formDescription: 'Chạy vòng và tung đòn hút 25 Stamina mỗi hit.', specialRule: 'Mang sẵn đồ ăn hồi Stamina (*Ngô Luộc*, *Cola Mật Ngọt*)!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Tiếng Hí Rút Hồn', formDescription: 'Tỏa vòng ma khí rút Stamina liên tục khi đứng gần.', specialRule: 'Đánh tỉa bằng Cung hoặc đánh-rút nhanh.' },
    ],
    skills: [
      sk('SOU_01_drain_trample', 'Vó Ngựa Hút Hồn', 1, 'line', 0.6, 0.25, 0.9, 3.8, 22, 26, 'Trúng đòn mất thêm 25 Stamina!', { width: 26, length: 140 }),
      sk('SOU_02_spirit_nova', 'Sóng Ma Khí', 2, 'circle', 0.9, 0.35, 1.1, 6.5, 85, 30, 'Hút 35 Stamina nếu không chạy ra khỏi vòng tím.'),
    ],
  },

  // === ELITES (+5 -> 6 total) ===
  {
    id: 'boss_deceptor_bloom',
    name: 'Hoa Chuông Bẫy (Huyết Hoa Giả)',
    title: 'Đóa Hoa Ngụy Trang',
    region: 'Bìa Rừng Cổ',
    tier: 'elite',
    maxHp: 520,
    moveSpeed: 0.4,
    lore: 'Lấy cảm hứng từ Amaranthine-Deceptor (Made in Abyss). Thực chất là đàn côn trùng ký sinh kết thành hình đóa hoa đỏ tuyệt đẹp — rung nhẹ ngay cả khi không có gió để người tinh mắt nhận ra.',
    dropItemIds: ['ing_mat_hoa_buom_cai', 'ing_mam_cay_phun_gai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Ngụy Trang Bụi Hoa', formDescription: 'Nở bung khi người chơi lại gần, phun phấn ngủ và quất dây leo.', specialRule: 'Bắn cung từ xa để đánh thức nó trước khi bước vào bẫy!' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Bung Đàn Ký Sinh', formDescription: 'Tách cánh hoa thả bầy bọ đỏ bay vòng quanh.', specialRule: 'Giữ khoảng cách vừa phải và chém dọn bọ.' },
    ],
    skills: [
      sk('DEC_01_sleep_pollen', 'Phấn Hoa Ru Ngủ', 1, 'circle', 0.7, 0.3, 0.9, 4.8, 52, 18, 'Gây buồn ngủ/chậm 40% trong 3 giây.'),
      sk('DEC_02_vine_lash', 'Quất Dây Gai', 1, 'line', 0.55, 0.2, 0.8, 3.2, 14, 24, 'Quất thẳng tầm trung.', { width: 16, length: 110 }),
      sk('DEC_03_swarm_burst', 'Bung Đàn Bọ Đỏ', 2, 'ring', 0.85, 0.3, 1.0, 6.5, 95, 28, 'Tỏa vòng bọ ký sinh xung quanh bụi hoa.'),
    ],
  },
  {
    id: 'boss_turbinid_shell',
    name: 'Rồng Vỏ Sò (Giáp Loa Thú)',
    title: 'Bức Tường Di Động',
    region: 'Vách Đá Hang Rễ',
    tier: 'elite',
    maxHp: 680,
    moveSpeed: 1.1,
    lore: 'Lấy cảm hứng từ Turbinid-Dragon (Made in Abyss). Sinh vật mang lớp vỏ sò xoắn cứng như thép ở mặt trước, bật lại mọi đòn đánh trực diện — điểm yếu duy nhất là phần đuôi mềm phía sau.',
    dropItemIds: ['ing_so_ac_mong', 'stone'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Vỏ Sò Phản Đòn', formDescription: 'Chắn 100% sát thương mặt trước, húc nặng nề.', specialRule: 'Né cú húc sang một bên rồi vòng ra sau đánh vào đuôi!' },
      { phaseNumber: 2, hpThresholdPercent: 45, formName: 'Sóng Âm Vỏ Xoắn', formDescription: 'Hút khí vào vỏ sò rồi phát sóng rung cực mạnh.', specialRule: 'Lăn sát ra sau đuôi khi vỏ sò bắt đầu rung.' },
    ],
    skills: [
      sk('TRB_01_shell_guard', 'Phản Đòn Vỏ Sò', 1, 'counter', 0.35, 1.5, 0.9, 6.5, 45, 32, 'Bật ngược mọi đòn đánh từ mặt trước.'),
      sk('TRB_02_heavy_ram', 'Húc Vỏ Đá', 1, 'line', 0.8, 0.3, 1.2, 4.5, 26, 36, 'Húc thẳng chậm nhưng cực đau; sau đó lộ đuôi 1.2s.', { width: 30, length: 115 }),
      sk('TRB_03_shell_wave', 'Sóng Âm Vỏ Xoắn', 2, 'cone', 0.9, 0.35, 1.1, 6.0, 100, 38, 'Phát sóng chấn động hình nón từ miệng vỏ.'),
    ],
  },
  {
    id: 'boss_relic_guardian',
    name: 'Lính Đá Canh Di Tích (Cổ Cơ Thú)',
    title: 'Kẻ Giữ Cân Bằng',
    region: 'Di Tích Đá Cổ',
    tier: 'elite',
    maxHp: 640,
    moveSpeed: 1.5,
    lore: 'Lấy cảm hứng từ Interference Unit (Made in Abyss). Thực thể cổ đại làm từ gỗ đá ghép khớp; bình thường đứng yên quan sát, chỉ kích hoạt chiến đấu khi bạn chạm vào di tích hoặc chặt phá quá nhiều trong khu vực.',
    dropItemIds: ['stone', 'wood', 'ing_bui_sao_da_mai'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Chế Độ Quan Sát', formDescription: 'Đánh chuẩn xác từng nhịp đều như đồng hồ.', specialRule: 'Đọc nhịp telegraph cố định 0.65s để né dễ dàng.' },
      { phaseNumber: 2, hpThresholdPercent: 40, formName: 'Quá Tải Lõi Cổ', formDescription: 'Mắt sáng vàng rực, bắn tia năng lượng chữ thập.', specialRule: 'Tấn công nhanh lúc nó tỏa nhiệt làm mát sau tia chữ thập.' },
    ],
    skills: [
      sk('REL_01_mech_sweep', 'Quét Tay Đá', 1, 'arc', 0.65, 0.2, 0.95, 3.2, 65, 28, 'Vung cánh tay đá chuẩn nhịp.'),
      sk('REL_02_core_cross', 'Tia Quá Tải Chữ Thập', 2, 'cross', 1.0, 0.35, 1.4, 7.5, 130, 40, 'Bắn 4 tia năng lượng rồi hạ nhiệt 1.4s.'),
    ],
  },
  {
    id: 'boss_juggernaut_beast',
    name: 'Mãng Thú Phản Phép (Diệt Ma Thú)',
    title: 'Ác Mộng Xạ Thủ',
    region: 'Hẻm Núi Rừng Cổ',
    tier: 'elite',
    maxHp: 580,
    moveSpeed: 2.8,
    lore: 'Lấy cảm hứng từ Juggernaut (DanMachi). Quái thú siêu nhanh có lớp vỏ phản xạ hoàn toàn mũi tên và đạn tầm xa — buộc người chơi phải rút kiếm cận chiến trực diện!',
    dropItemIds: ['essence', 'ing_thit_ngoc'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Giáp Phản Xạ', formDescription: 'Phản ngược mọi mũi tên tầm xa, di chuyển cực nhanh.', specialRule: 'Không dùng Cung! Dùng Kiếm đón đầu cú nhảy của nó.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Móng Vuốt Xuyên Giáp', formDescription: 'Chém liên hoàn 3 nhịp tốc độ cao.', specialRule: 'HP thấp hơn các Elite khác — dồn sát thương cận chiến thật nhanh!' },
    ],
    skills: [
      sk('JUG_01_reflect', 'Vỏ Phản Xạ Tầm Xa', 1, 'counter', 0.3, 2.0, 0.7, 7.0, 40, 30, 'Phản ngược mũi tên về phía người bắn.'),
      sk('JUG_02_pounce', 'Vồ Xuyên Giáp', 1, 'line', 0.45, 0.18, 0.85, 3.0, 18, 32, 'Nhảy vồ cực nhanh theo đường thẳng.', { width: 20, length: 120 }),
      sk('JUG_03_claw_frenzy', 'Loạn Trảo Xé Gió', 2, 'arc', 0.4, 0.3, 0.9, 3.5, 58, 36, 'Quào liên tiếp 3 nhịp sát thương cao.'),
    ],
  },
  {
    id: 'boss_flame_cerberus',
    name: 'Chó Ba Đầu Rừng Cháy (Hỏa Khuyển)',
    title: 'Người Gác Cổng Than Hồng',
    region: 'Rừng Cháy Mùa Hè',
    tier: 'elite',
    maxHp: 740,
    moveSpeed: 2.1,
    lore: 'Lấy cảm hứng từ Cerberus (Solo Leveling). Con chó 3 đầu bọc lông than hồng — khi xuống dưới 50% HP sẽ kích hoạt Cuồng Nộ trong 12 giây, sau đó Kiệt Sức giảm 50% giáp để bạn phản công dứt điểm!',
    dropItemIds: ['ing_khoai_lua', 'ing_thit_heo_rung_co', 'essence'],
    phases: [
      { phaseNumber: 1, hpThresholdPercent: 100, formName: 'Tam Khuyển Săn Mồi', formDescription: 'Cắn liên tiếp và phun tia lửa ngắn.', specialRule: 'Né sang hông để tránh cú vồ 3 đầu.' },
      { phaseNumber: 2, hpThresholdPercent: 50, formName: 'Cuồng Nộ → Kiệt Sức', formDescription: 'Bùng lửa đỏ rực tăng gấp đôi tốc độ trong 12s, sau đó thở dốc mất giáp 5s!', specialRule: 'Tập trung né 100% trong 12s Cuồng Nộ, rồi xả toàn bộ sát thương lúc nó Kiệt Sức!' },
    ],
    skills: [
      sk('CER_01_triple_snap', 'Tam Đầu Ngoạm Lửa', 1, 'arc', 0.55, 0.25, 0.9, 3.2, 65, 30, '3 đầu cắn liên tiếp hình quạt.'),
      sk('CER_02_ember_cone', 'Phun Than Hồng', 1, 'cone', 0.7, 0.3, 0.85, 4.5, 95, 28, 'Phun luồng lửa nhỏ gây bỏng nhẹ.'),
      sk('CER_03_rage_burst', 'Kích Hoạt Cuồng Nộ', 2, 'circle', 0.8, 0.3, 0.6, 18.0, 75, 38, 'Bùng nổ lửa quanh thân, vào trạng thái Cuồng Nộ 12s rồi Kiệt Sức 5s.'),
    ],
  },
];

async function main() {
  const data = JSON.parse(await fs.readFile(bossesPath, 'utf-8'));
  const existingIds = new Set(data.bosses.map((b) => b.id));
  let added = 0;
  for (const b of NEW_BOSSES) {
    if (!existingIds.has(b.id)) {
      data.bosses.push(b);
      existingIds.add(b.id);
      added++;
    }
  }
  await fs.writeFile(bossesPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  console.log(`ADDED ${added} bosses -> TOTAL=${data.bosses.length} bosses`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
