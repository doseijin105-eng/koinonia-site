// ===== モフ博士のうさぎクイズ 設定 =====

// 1) みんなのランキング(Supabase)。空のままでも遊べます(ランキングだけ表示されません)。
window.USAGI_RANKING = {
  url: "",      // 例: "https://abcdefghijk.supabase.co"
  anonKey: ""   // 例: "eyJhbGciOi..."(Project API keys の anon / public キー)
};

// 2) Geminiで作ったイラストと音楽。assets フォルダにファイルを置き、
//    使うものの行の先頭の「//」を消すと反映されます。置いていないものは今のイラストのままです。
window.USAGI_ASSETS = {
  img: {
    // キャラクター(モフ博士とミミ)
    keyvisual:    "assets/keyvisual.jpg",
    chara_hakase: "assets/chara_hakase.jpg",
    chara_mimi:   "assets/chara_mimi.jpg",
    face_hakase:  "assets/face_hakase.jpg",
    face_mimi:    "assets/face_mimi.jpg",
    // タイトル画面
    title: "assets/title.jpg",
    // ミミの着せ替えイラスト(切り抜き)
    of_ribbon_cut: "assets/of_ribbon_cut.webp",
    of_hat_cut: "assets/of_hat_cut.webp",
    of_scarf_cut: "assets/of_scarf_cut.webp",
    of_glasses_cut: "assets/of_glasses_cut.webp",
    of_crown_cut: "assets/of_crown_cut.webp",
    of_flower_cut: "assets/of_flower_cut.webp",
    hk_boss_cut: "assets/hk_boss_cut.webp",  // ボス戦の博士
    bnr_winter: "assets/bnr_winter.jpg",     // 冬イベントのカード
    bnr_vs: "assets/bnr_vs.jpg",             // 対戦のはじめの画面
    // v24: 水彩のUI素材(rf_=おへやの家具、ic_=アイコン、md_=バッジのメダル)
    ic_boss: "assets/ic_boss.webp",
    ic_carrot: "assets/ic_carrot.webp",
    ic_clover: "assets/ic_clover.webp",
    ic_daily: "assets/ic_daily.webp",
    ic_exam: "assets/ic_exam.webp",
    ic_gift: "assets/ic_gift.webp",
    ic_mission: "assets/ic_mission.webp",
    ic_peek: "assets/ic_peek.webp",
    ic_photo: "assets/ic_photo.webp",
    ic_rank: "assets/ic_rank.webp",
    ic_review: "assets/ic_review.webp",
    ic_shigusa: "assets/ic_shigusa.webp",
    ic_survival: "assets/ic_survival.webp",
    ic_tf: "assets/ic_tf.webp",
    ic_trivia: "assets/ic_trivia.webp",
    ic_vs: "assets/ic_vs.webp",
    ic_winter: "assets/ic_winter.webp",
    ic_zukan: "assets/ic_zukan.webp",
    md_clover: "assets/md_clover.webp",
    md_hay: "assets/md_hay.webp",
    md_mimi: "assets/md_mimi.webp",
    md_nose: "assets/md_nose.webp",
    md_off: "assets/md_off.webp",
    md_sky: "assets/md_sky.webp",
    rf_blanket: "assets/rf_blanket.webp",
    rf_carrot: "assets/rf_carrot.webp",
    rf_curtain: "assets/rf_curtain.webp",
    rf_cushion: "assets/rf_cushion.webp",
    rf_garland: "assets/rf_garland.webp",
    rf_hay: "assets/rf_hay.webp",
    rf_house: "assets/rf_house.webp",
    rf_lamp: "assets/rf_lamp.webp",
    rf_mat: "assets/rf_mat.webp",
    rf_moon: "assets/rf_moon.webp",
    rf_shelf: "assets/rf_shelf.webp",
    rf_snowbun: "assets/rf_snowbun.webp",
    rf_stick: "assets/rf_stick.webp",
    rf_tunnel: "assets/rf_tunnel.webp",
    rf_wreath: "assets/rf_wreath.webp",
    bg_room: "assets/bg_room.jpg",
    // v25: 画面全体の水彩デザイン(背景・枠・吹き出し・飾り)と、しぐさクイズのミミ8ポーズ
    bg_page: "assets/bg_page.jpg",
    frame_card: "assets/frame_card.webp",
    frame_bubble: "assets/frame_bubble.webp",
    dv_vine: "assets/dv_vine.webp",
    dv_brush: "assets/dv_brush.webp",
    dc_flowers: "assets/dc_flowers.webp",
    dc_ladybug: "assets/dc_ladybug.webp",
    dc_carrots: "assets/dc_carrots.webp",
    dc_letter: "assets/dc_letter.webp",
    // v26: ウィンドウ・写真・アイコンの枠と、紙の質感
    frame_panel: "assets/frame_panel.webp",
    frame_photo: "assets/frame_photo.webp",
    frame_icon: "assets/frame_icon.webp",
    tex_paper: "assets/tex_paper.jpg",
    // v27: おたすけアイテム
    it_omamori: "assets/it_omamori.webp",
    it_tokei: "assets/it_tokei.webp",
    it_leaf: "assets/it_leaf.webp",
    it_basket: "assets/it_basket.webp",
    // v28: ストーリー第2部(ソラ・ハナばあちゃん・アルバム7〜12)
    sora_cut: "assets/sora_cut.webp",
    so_base: "assets/so_base.jpg",
    so_happy: "assets/so_happy.jpg",
    so_sad: "assets/so_sad.jpg",
    hn_base: "assets/hn_base.jpg",
    hn_happy: "assets/hn_happy.jpg",
    album7: "assets/album7.jpg",
    album8: "assets/album8.jpg",
    album9: "assets/album9.jpg",
    album10: "assets/album10.jpg",
    album11: "assets/album11.jpg",
    album12: "assets/album12.jpg",
    sg_binky: "assets/sg_binky.webp",
    sg_stamp: "assets/sg_stamp.webp",
    sg_flop: "assets/sg_flop.webp",
    sg_nose: "assets/sg_nose.webp",
    sg_fear: "assets/sg_fear.webp",
    sg_chin: "assets/sg_chin.webp",
    sg_circle: "assets/sg_circle.webp",
    sg_stand: "assets/sg_stand.webp",
    // v29: クリア演出・エンディング・第2部の章背景
    fx_ribbon: "assets/fx_ribbon.webp",
    fx_star_on: "assets/fx_star_on.webp",
    fx_star_off: "assets/fx_star_off.webp",
    fx_laurel: "assets/fx_laurel.webp",
    fx_sunburst: "assets/fx_sunburst.webp",
    cheer_mimi_cut: "assets/cheer_mimi_cut.webp",
    cheer_sora_cut: "assets/cheer_sora_cut.webp",
    pt_clover: "assets/pt_clover.webp",
    pt_petal: "assets/pt_petal.webp",
    pt_star: "assets/pt_star.webp",
    pt_flower: "assets/pt_flower.webp",
    pt_carrot: "assets/pt_carrot.webp",
    pt_sparkle: "assets/pt_sparkle.webp",
    ending1: "assets/ending1.jpg",
    ending2: "assets/ending2.jpg",
    bg_c7: "assets/bg_c7.jpg",
    bg_c8: "assets/bg_c8.jpg",
    bg_c9: "assets/bg_c9.jpg",
    bg_c10: "assets/bg_c10.jpg",
    bg_c11: "assets/bg_c11.jpg",
    bg_c12: "assets/bg_c12.jpg",
    // キャラクター切り抜き(設定シートから)
    hk_cut: "assets/hk_cut.webp",
    mm_baby_cut: "assets/mm_baby_cut.webp",
    mm_child_cut: "assets/mm_child_cut.webp",
    mm_adult_cut: "assets/mm_adult_cut.webp",
    // 表情イラスト(キャラクター設定シートから切り出し)
    hk_base: "assets/hk_base.jpg",
    hk_happy: "assets/hk_happy.jpg",
    hk_wow: "assets/hk_wow.jpg",
    hk_sad: "assets/hk_sad.jpg",
    mm_base: "assets/mm_base.jpg",
    mm_happy: "assets/mm_happy.jpg",
    mm_wow: "assets/mm_wow.jpg",
    mm_sad: "assets/mm_sad.jpg",
    // ホーム上部(季節・時間帯で自動切り替え) 16:9
    hero_spring: "assets/hero_spring.jpg",
    hero_early:  "assets/hero_early.jpg",
    hero_summer: "assets/hero_summer.jpg",
    hero_autumn: "assets/hero_autumn.jpg",
    hero_winter: "assets/hero_winter.jpg",
    hero_night:  "assets/hero_night.jpg",
    // ホーム上部の追加の絵(あれば、日ごとに1枚目と交代で出る)
    hero_summer2: "assets/hero_summer2.jpg",
    hero_autumn2: "assets/hero_autumn2.jpg",
    hero_winter2: "assets/hero_winter2.jpg",
    hero_night2:  "assets/hero_night2.jpg",
    // Gemini の定期作成(2026-12-07〜10):ホーム上部の3枚目と、アルバムのもう1枚
    hero_summer3: "assets/hero_summer3.jpg",
    hero_autumn3: "assets/hero_autumn3.jpg",
    hero_winter3: "assets/hero_winter3.jpg",
    hero_night3:  "assets/hero_night3.jpg",
    album3b: "assets/album3b.jpg",
    album4b: "assets/album4b.jpg",
    album5b: "assets/album5b.jpg",
    album6b: "assets/album6b.jpg",
    hero_spring2: "assets/hero_spring2.jpg",
    hero_early2:  "assets/hero_early2.jpg",
    // 小さなアイコン(2026-12-09、Gemini)
    ic_note: "assets/ic_note.webp",
    ic_snow: "assets/ic_snow.webp",
    ic_heart: "assets/ic_heart.webp",
    ic_heart_off: "assets/ic_heart_off.webp",
    ui_check: "assets/ui_check.webp",
    // ストーリーの背景(季節ごと) 16:9
    bg_spring: "assets/bg_spring.jpg",
    bg_early:  "assets/bg_early.jpg",
    bg_summer: "assets/bg_summer.webp",
    bg_autumn: "assets/bg_autumn.webp",
    bg_winter: "assets/bg_winter.jpg",
    bg_night:  "assets/bg_night.jpg",
    // 成長アルバムの1枚絵(章ごと) 16:9
    album1: "assets/album1.jpg",
    album2: "assets/album2.jpg",
    album3: "assets/album3.jpg",
    album4: "assets/album4.jpg",
    album5: "assets/album5.jpg",
    album6: "assets/album6.jpg",
  },
  // 紹介動画(30秒)
  movie: { intro: "assets/intro.mp4", poster: "assets/intro_poster.jpg" },
  bgm: {
    home:   "assets/bgm_home.mp3",    // ホーム・メニュー
    quiz:   "assets/bgm_quiz.mp3",    // 4択クイズ
    speed:  "assets/bgm_speed.mp3",   // ○×スピード
    exam:   "assets/bgm_exam.mp3",    // うさぎ検定
    // story:  "assets/bgm_story.mp3",   // ストーリー(章ごとの曲がないとき)
    story1: "assets/bgm_story1.mp3",  // 第1章(春)
    story2: "assets/bgm_story2.mp3",  // 第2章(初夏)
    story3: "assets/bgm_story3.mp3",  // 第3章(夏)
    boss: "assets/bgm_boss.mp3",      // 博士の挑戦状
    winter: "assets/bgm_winter.mp3",  // 冬のイベント
    story4: "assets/bgm_story4.mp3",  // 第4章(秋)
    story5: "assets/bgm_story5.mp3",  // 第5章(冬)
    story6: "assets/bgm_story6.mp3",  // 第6章(また春)
    ending: "assets/bgm_ending.mp3",// 第1部・第2部のエンディング
    clear:  "assets/jingle_clear.mp3",// 章クリア・検定合格のジングル
  }
};
