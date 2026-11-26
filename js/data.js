/* 超派動物 — 示範資料與規則庫 */
window.App = window.App || {};

App.data = {
  species: [
    { id: 'dog', emoji: '🐶', label: '狗狗' },
    { id: 'cat', emoji: '🐱', label: '貓咪' },
    { id: 'bird', emoji: '🦜', label: '鳥兒' },
    { id: 'rabbit', emoji: '🐰', label: '兔子' },
    { id: 'other', emoji: '🐾', label: '其他' }
  ],

  // 主人說的話 → 寵物心裡的想法（規則式示範）
  voiceRules: [
    { keys: ['散步', '出去', '公園', '遛', '繩', '走走'], thought: '要出門了！牽繩呢？我已經在門口等三分鐘了！', emotion: '興奮', face: '🐕', sound: 'excited', color: 'brand' },
    { keys: ['吃', '餓', '食物', '零食', '罐頭', '飼料', '飯'], thought: '有吃的？！我剛剛好像聽到袋子沙沙響！', emotion: '期待', face: '🐶', sound: 'whine', color: 'yellow' },
    { keys: ['洗澡', '洗香香', '吹毛', '剪指甲'], thought: '先別…我可以假装沒聽見嗎？水龍頭好可怕。', emotion: '緊張', face: '😰', sound: 'whine', color: 'blue' },
    { keys: ['醫生', '醫院', '打針', '看診', '獸醫'], thought: '那個地方的味道怪怪的…白袍的人會不會扎我？', emotion: '害怕', face: '😿', sound: 'growl', color: 'red' },
    { keys: ['摸', '抱', '喜歡', '愛', '乖', '拍拍'], thought: '嘿嘿～再摸一下耳朵後面，我要融化啦。', emotion: '開心', face: '🥰', sound: 'purr', color: 'teal' },
    { keys: ['睡', '床', '窩', '睡覺', '晚安'], thought: '這個枕頭是我的地盤，不准搶喔…zzz', emotion: '放鬆', face: '😴', sound: 'purr', color: 'purple' },
    { keys: ['車', '開車', '兜風', '坐車', '出發'], thought: '車車！我可以把頭伸出窗外嗎？（當然不行啦）', emotion: '興奮', face: '🚗', sound: 'excited', color: 'brand' },
    { keys: ['訓練', '坐下', '握手', '過來', '等待', '趴下'], thought: '我會我會！快看我～有獎勵嗎？', emotion: '專注', face: '🎾', sound: 'bark', color: 'teal' },
    { keys: ['名字', '過來', '找我', '你好'], thought: '嗯？你剛剛叫我的名字？我有認真在聽喔！', emotion: '好奇', face: '👂', sound: 'bark', color: 'blue' },
    { keys: ['生病', '不舒服', '難受', '痛'], thought: '你也覺得不舒服嗎？那我們一起休息好不好。', emotion: '擔心', face: '🥺', sound: 'whine', color: 'red' },
    { keys: ['朋友', '同伴', '其他狗', '其他貓', '陌生人'], thought: '那個是誰？我先聞聞看…可以一起玩嗎？', emotion: '好奇', face: '👀', sound: 'bark', color: 'purple' },
    { keys: ['生日', '慶生', '蛋糕', '禮物'], thought: '今天是特別的日子嗎？我聞到奶油的味道！', emotion: '興奮', face: '🎉', sound: 'excited', color: 'yellow' }
  ],

  // 寵物叫聲 / 表情 → 人類語言
  petExpressions: [
    { id: 'excited', emoji: '🐕', label: '興奮汪汪', thought: '我超開心看到你！現在可以玩嗎？球球在哪裡？', emotion: '興奮', tip: '給它 10 分鐘遊戲或散步，消耗多餘精力。', color: 'brand' },
    { id: 'bark', emoji: '🐶', label: '短促汪汪', thought: '注意！有東西經過門口，我在盡責地報告！', emotion: '警覺', tip: '先確認外界刺激，溫和地請它安靜，別大聲斥責。', color: 'yellow' },
    { id: 'whine', emoji: '🥺', label: '嗚嗚低鳴', thought: '我有點焦慮或想吸引你注意，可以陪我一下嗎？', emotion: '焦慮', tip: '檢查是否餓了、想上廁所或不舒服，再給予安撫。', color: 'blue' },
    { id: 'growl', emoji: '😾', label: '低沉吼聲', thought: '我覺得有威脅，請先保持距離，我需要安全感。', emotion: '防衛', tip: '不要伸手或懲罰，先移除造成壓力的來源。', color: 'red' },
    { id: 'meow', emoji: '🐱', label: '喵～', thought: '我餓了、想玩，或只是想叫你看看我。（請檢查貓碗）', emotion: '需求', tip: '先看水碗是否空了、貓砂是否需要清理。', color: 'purple' },
    { id: 'purr', emoji: '😻', label: '呼嚕呼嚕', thought: '我現在超放鬆又滿足，請不要停止摸摸。', emotion: '滿足', tip: '這是好事！可以趁機建立親密感。', color: 'teal' },
    { id: 'howl', emoji: '🐺', label: '長聲嚎叫', thought: '我在回應遠方的聲音，或想告訴你「我在這裡」！', emotion: '表達', tip: '確認是否有外界音源，適度回應即可。', color: 'purple' },
    { id: 'bird', emoji: '🦜', label: '啾啾鳴叫', thought: '早安！我精力充沛，想要一點關注和玩具！', emotion: '活躍', tip: '給予玩具或互動，避免長時間孤單。', color: 'brand' }
  ],

  soundCategories: [
    { id: 'all', label: '全部', emoji: '✨' },
    { id: 'dog', label: '狗狗', emoji: '🐶' },
    { id: 'cat', label: '貓咪', emoji: '🐱' },
    { id: 'bird', label: '鳥兒', emoji: '🦜' },
    { id: 'small', label: '小動物', emoji: '🐰' }
  ],

  sounds: [
    { id: 'bark', name: '狗狗汪汪', emoji: '🐶', desc: '短促有力的叫聲', base: 320, type: 'bark', species: 'dog' },
    { id: 'excited', name: '興奮連叫', emoji: '🐕', desc: '連續興奮的汪汪', base: 380, type: 'bark', species: 'dog' },
    { id: 'whine', name: '撒嬌嗚嗚', emoji: '🥺', desc: '高音頻的哀鳴', base: 680, type: 'whine', species: 'dog' },
    { id: 'growl', name: '警戒低吼', emoji: '😾', desc: '低沉警告聲', base: 110, type: 'growl', species: 'dog' },
    { id: 'howl', name: '長聲嚎叫', emoji: '🐺', desc: '拉長的嗚～', base: 420, type: 'howl', species: 'dog' },
    { id: 'meow', name: '貓咪喵～', emoji: '🐱', desc: '上揚的喵叫', base: 620, type: 'meow', species: 'cat' },
    { id: 'purr', name: '滿足呼嚕', emoji: '😻', desc: '低頻舒緩呼嚕', base: 90, type: 'purr', species: 'cat' },
    { id: 'bird', name: '小鳥啾啾', emoji: '🦜', desc: '輕脆鳥鳴', base: 1800, type: 'bird', species: 'bird' },
    { id: 'parrot', name: '鸚鵡尖叫', emoji: '🦜', desc: '刺耳響亮的尖嘯', base: 1500, type: 'parrot', species: 'bird' },
    { id: 'bunny', name: '兔子咕咕', emoji: '🐰', desc: '滿足的磨牙聲', base: 150, type: 'bunny', species: 'small' },
    { id: 'guinea', name: '天竺鼠吱吱', emoji: '🐹', desc: '興奮的吱吱聲', base: 1400, type: 'squeak', species: 'small' }
  ],

  trainingPlans: [
    {
      id: 'sit', name: '坐下', emoji: '🪑', level: '入門', minutes: 8, desc: '最基礎也最實用的服從指令。',
      steps: ['拿零食在鼻子前慢慢往後移動', '說「坐下」並等待臀部落地', '一坐下立刻獎勵並張開手掌放開', '重複 5 次，逐漸減少零食提示']
    },
    {
      id: 'handshake', name: '握手', emoji: '🤝', level: '入門', minutes: 10, desc: '增進互動的小把戲。',
      steps: ['讓狗狗坐在你面前', '把放零食的手握拳放在它面前', '它用爪子碰你的手時立刻說「握手」並獎勵', '反覆練習直到聽指令就伸手']
    },
    {
      id: 'wait', name: '等待', emoji: '⏸️', level: '中階', minutes: 12, desc: '學會衝動控制，出門更安全。',
      steps: ['讓狗狗坐下，手掌朝向它說「等」', '只等 1 秒就放開並獎勵', '慢慢延長到 3、5、10 秒', '加入干擾（開門、丟球）仍保持等待']
    },
    {
      id: 'recall', name: '召回', emoji: '🏃', level: '中階', minutes: 15, desc: '公園放繩時最重要的保命指令。',
      steps: ['在安靜處蹲下，張開手臂喊名字與「過來」', '狗狗跑向你就給高價值獎勵', '外出時使用長繩練習', '永遠不要在叫回後責罵它']
    },
    {
      id: 'quiet', name: '安靜', emoji: '🤫', level: '進階', minutes: 12, desc: '減少過度吠叫。',
      steps: ['準備零食，等它叫一聲後短暫安靜', '立刻標記「安靜」並獎勵', '逐步拉長安靜時間', '避免在不安靜時給予任何關注']
    },
    {
      id: 'crate', name: '籠內訓練', emoji: '🏠', level: '進階', minutes: 20, desc: '建立安全舒適的專屬空間。',
      steps: ['把運輸籠放在客廳，門保持敞開', '在裡面放入零食與舒適墊', '讓它自行進出，不強迫關門', '從關門 5 秒開始，慢慢延長時間']
    }
  ],

  behaviorSigns: [
    { id: 'tail-wag', emoji: '🐕', label: '尾巴搖動', emotion: '開心', weight: 3 },
    { id: 'tail-tuck', emoji: '🐩', label: '尾巴夾起', emotion: '害怕', weight: 4 },
    { id: 'ears-back', emoji: '👂', label: '耳朵向後', emotion: '害怕', weight: 3 },
    { id: 'play-bow', emoji: '🙇', label: '遊戲姿勢', emotion: '開心', weight: 4 },
    { id: 'panting', emoji: '😮‍💨', label: '喘氣流口水', emotion: '焦慮', weight: 3 },
    { id: 'yawning', emoji: '🥱', label: '一直打哈欠', emotion: '壓力', weight: 3 },
    { id: 'lick-lips', emoji: '👅', label: '舔嘴唇', emotion: '壓力', weight: 3 },
    { id: 'hide', emoji: '🙈', label: '躲起來', emotion: '害怕', weight: 4 },
    { id: 'stare', emoji: '👀', label: '凝視不動', emotion: '警戒', weight: 3 },
    { id: 'growl-sign', emoji: '😾', label: '低吼露牙', emotion: '警戒', weight: 5 },
    { id: 'roll-belly', emoji: '😌', label: '翻肚皮', emotion: '放鬆', weight: 4 },
    { id: 'purr-sign', emoji: '😻', label: '呼嚕', emotion: '放鬆', weight: 4 },
    { id: 'zoomies', emoji: '💨', label: '暴衝跑跳', emotion: '興奮', weight: 4 },
    { id: 'scratch', emoji: '🐾', label: '一直抓癢', emotion: '不適', weight: 4 },
    { id: 'avoid-eye', emoji: '🙄', label: '避免眼神接觸', emotion: '壓力', weight: 3 },
    { id: 'bring-toy', emoji: '🧸', label: '叼玩具來', emotion: '開心', weight: 3 }
  ],

  contexts: [
    { id: 'home', label: '在家裡', emoji: '🏠' },
    { id: 'walk', label: '散步中', emoji: '🦮' },
    { id: 'stranger', label: '遇到陌生人', emoji: '🧍' },
    { id: 'animal', label: '遇到其他動物', emoji: '🐾' },
    { id: 'vet', label: '在醫院', emoji: '🏥' },
    { id: 'alone', label: '獨自在家', emoji: '🚪' }
  ],

  emotionInfo: {
    '開心': { face: '😄', color: '#1fa98f', advice: '很好！把握機會增加互動，也能強化正向行為。', desc: '放鬆、願意互動，尾巴與身體柔軟。' },
    '興奮': { face: '🤩', color: '#ff7a45', advice: '先讓它冷靜再給獎勵，避免過度刺激。', desc: '精力旺盛、注意力短暫。' },
    '放鬆': { face: '😌', color: '#8a6de9', advice: '維持目前的環境與作息，這代表安全感充足。', desc: '肌肉柔軟、呼吸平穩。' },
    '害怕': { face: '😨', color: '#4a86e8', advice: '降低環境刺激，給它一個可以躲藏的安全空間，必要時諮詢獸醫。', desc: '身體縮起、耳朵向後、想逃離。' },
    '焦慮': { face: '😟', color: '#e9a23b', advice: '找出觸發因素（聲音、分離、身體不適），慢慢進行減敏訓練。', desc: '來回走動、喘氣、無法安定。' },
    '壓力': { face: '😣', color: '#e25454', advice: '先移除壓力源，不要強迫互動；持續出現建議就診。', desc: '安定訊號增加，例如舔唇、打哈欠。' },
    '警戒': { face: '😾', color: '#e25454', advice: '保持距離、不要伸手，先讓它自行冷靜。', desc: '身體僵硬、目光固定、可能低吼。' },
    '不適': { face: '🤒', color: '#e25454', advice: '若伴隨食慾下降、精神不佳，請盡快帶去獸醫檢查。', desc: '可能是皮膚、腸胃或疼痛問題。' },
    '好奇': { face: '👀', color: '#4a86e8', advice: '提供安全的探索機會與 sniffing 遊戲。', desc: '耳朵豎起、主動嗅聞。' }
  },

  healthTypes: [
    { id: 'weight', label: '體重', emoji: '⚖️', unit: 'kg', color: 'blue' },
    { id: 'vaccine', label: '疫苗', emoji: '💉', unit: '', color: 'teal' },
    { id: 'deworm', label: '驅蟲', emoji: '🪱', unit: '', color: 'purple' },
    { id: 'vet', label: '就醫', emoji: '🏥', unit: '', color: 'red' },
    { id: 'groom', label: '美容洗澡', emoji: '🛁', unit: '', color: 'yellow' },
    { id: 'other', label: '其他', emoji: '📝', unit: '', color: 'brand' }
  ],

  meals: [
    { id: 'breakfast', label: '早餐', emoji: '🌅' },
    { id: 'lunch', label: '午餐', emoji: '☀️' },
    { id: 'dinner', label: '晚餐', emoji: '🌙' },
    { id: 'snack', label: '點心', emoji: '🍪' }
  ],

  // 寵物友善地點（台北地區示範資料）
  places: [
    { id: 'p1', name: '毛孩咖啡 · 信義店', type: 'restaurant', lat: 25.0336, lng: 121.5654, address: '台北市信義區松仁路 88 號', rating: 4.8, hours: '10:00–20:00', note: '有寵物專用座位與飲水區' },
    { id: 'p2', name: '尾巴餐廳', type: 'restaurant', lat: 25.0478, lng: 121.5318, address: '台北市中山區雙城街 12 號', rating: 4.6, hours: '11:00–21:00', note: '可接受中型犬，需牽繩' },
    { id: 'p3', name: '汪汪早午餐', type: 'restaurant', lat: 25.0621, lng: 121.5583, address: '台北市松山區民生東路四段 56 號', rating: 4.5, hours: '09:00–17:00', note: '戶外庭院座位' },
    { id: 'p4', name: '貓咪茶屋', type: 'restaurant', lat: 25.0269, lng: 121.5435, address: '台北市大安區師大路 39 巷', rating: 4.9, hours: '12:00–22:00', note: '貓友善，需事先預約' },
    { id: 'p5', name: '公園旁小食堂', type: 'restaurant', lat: 25.0411, lng: 121.5271, address: '台北市大同區大成街 8 號', rating: 4.3, hours: '11:30–20:30', note: '提供寵物餐點' },
    { id: 'p6', name: '拯救動物醫院', type: 'hospital', lat: 25.0385, lng: 121.5568, address: '台北市中山區復興北路 420 號', rating: 4.7, hours: '24 小時', note: '24H 急診、貓狗皆可' },
    { id: 'p7', name: '毛小孩動物診所', type: 'hospital', lat: 25.0195, lng: 121.5381, address: '台北市大安區和平東路一段 177 號', rating: 4.8, hours: '09:00–21:00', note: '預約制，有貓專門門診' },
    { id: 'p8', name: '台大獸醫教學醫院', type: 'hospital', lat: 25.0227, lng: 121.5442, address: '台北市大安區基隆路四段 146 巷 5 號', rating: 4.9, hours: '09:00–17:00', note: '專科轉診、檢查設備齊全' },
    { id: 'p9', name: '恩典動物醫院', type: 'hospital', lat: 25.0589, lng: 121.5245, address: '台北市士林區中山北路六段 450 號', rating: 4.6, hours: '09:00–22:00', note: '夜間門診、疫苗施打' },
    { id: 'p10', name: '嗨毛旅店', type: 'hotel', lat: 25.0312, lng: 121.5688, address: '台北市信義區忠孝東路五段 26 號', rating: 4.7, hours: '15:00 後入住', note: '可帶寵物，有專屬樓層' },
    { id: 'p11', name: '森林系寵物民宿', type: 'hotel', lat: 25.0731, lng: 121.5388, address: '台北市北投區竹子湖路 45 號', rating: 4.9, hours: '需預約', note: '獨立庭院、可帶大型犬' },
    { id: 'p12', name: '城市尾巴旅居', type: 'hotel', lat: 25.0543, lng: 121.5492, address: '台北市松山區南京東路四段 100 號', rating: 4.4, hours: '14:00 後入住', note: '每件房限一隻寵物' },
    { id: 'p13', name: '大安森林公園', type: 'park', lat: 25.0273, lng: 121.5493, address: '台北市大安區新生南路二段 1 號', rating: 4.9, hours: '05:00–24:00', note: '有狗狗活動區，需清理便便' },
    { id: 'p14', name: '河濱狗狗公園', type: 'park', lat: 25.0428, lng: 121.5159, address: '台北市大同區淡水河河濱公園', rating: 4.7, hours: '全日開放', note: '可放繩奔跑，注意其他狗' },
    { id: 'p15', name: '士林外雙溪草坪', type: 'park', lat: 25.0836, lng: 121.5318, address: '台北市士林區外雙溪', rating: 4.6, hours: '全日開放', note: '大片草地，建議避開正午' },
    { id: 'p16', name: '象山投身廣場', type: 'park', lat: 25.0238, lng: 121.5751, address: '台北市信義區象山步道口', rating: 4.5, hours: '全日開放', note: '登山步道，適合體力好的狗' },
    { id: 'p17', name: '華山藝文特區草地', type: 'park', lat: 25.0432, lng: 121.5347, address: '台北市中正區八德路一段 1 號', rating: 4.4, hours: '09:00–22:00', note: '假日人多，注意牽繩' },
    { id: 'p18', name: '南港公園', type: 'park', lat: 25.0535, lng: 121.6105, address: '台北市南港區東新街 170 巷', rating: 4.6, hours: '全日開放', note: '有湖與環形步道' }
  ],

  placeTypes: [
    { id: 'restaurant', label: '餐廳咖啡', emoji: '🍽️', color: '#ff7a45' },
    { id: 'hospital', label: '動物醫院', emoji: '🏥', color: '#e25454' },
    { id: 'hotel', label: '寵物旅店', emoji: '🏨', color: '#8a6de9' },
    { id: 'park', label: '公園草地', emoji: '🌳', color: '#1fa98f' },
    { id: 'custom', label: '我的地點', emoji: '📍', color: '#4a86e8' }
  ],

  products: [
    { id: 'f1', name: '鮮雞主食罐 12 入', cat: 'food', emoji: '🥫', price: 680, desc: '無穀配方，適合成犬成貓' },
    { id: 'f2', name: '低敏羊肉飼料 2kg', cat: 'food', emoji: '🌾', price: 890, desc: '單一肉源，腸胃敏感友善' },
    { id: 'f3', name: '凍乾生肉粒 100g', cat: 'food', emoji: '🍖', price: 420, desc: '高蛋白零食，可當獎勵' },
    { id: 's1', name: '潔牙骨 10 支', cat: 'snack', emoji: '🦴', price: 350, desc: '每日潔牙，口氣清新' },
    { id: 's2', name: '手工烘焙餅乾', cat: 'snack', emoji: '🍪', price: 280, desc: '無添加人工香料' },
    { id: 's3', name: '貓草玩具球 3 入', cat: 'snack', emoji: '🧶', price: 190, desc: '舒緩壓力，增加活動量' },
    { id: 'h1', name: '關節保健粉 30 包', cat: 'health', emoji: '💊', price: 980, desc: '葡萄糖胺＋軟骨素' },
    { id: 'h2', name: '體外滴劑 3 個月', cat: 'health', emoji: '🧴', price: 750, desc: '蚤蜱防治，每月一次' },
    { id: 'h3', name: '益生菌粉 20 包', cat: 'health', emoji: '🦠', price: 620, desc: '維持腸胃道菌相平衡' },
    { id: 'u1', name: '反光牽繩', cat: 'gear', emoji: '🦮', price: 450, desc: '夜間散步更安全' },
    { id: 'u2', name: '慢食碗', cat: 'gear', emoji: '🥣', price: 320, desc: '減緩進食速度' },
    { id: 'u3', name: '耐用咬繩玩具', cat: 'gear', emoji: '🪢', price: 260, desc: '耐咬設計，互動必備' }
  ],

  productCats: [
    { id: 'all', label: '全部', emoji: '✨' },
    { id: 'food', label: '主食', emoji: '🥫' },
    { id: 'snack', label: '點心玩具', emoji: '🍪' },
    { id: 'health', label: '保健', emoji: '💊' },
    { id: 'gear', label: '用品', emoji: '🦮' }
  ],

  tips: [
    '狗狗每天建議散步 2 次、每次 30 分鐘，消耗精力也促進社交。',
    '貓咪每天玩耍 10–15 分鐘，可以有效減少行為問題。',
    '更換飼料請用 7 天慢慢混合，避免腸胃不適。',
    '出門前 Check：水、牽繩、拾便袋，三樣都別忘了。',
    '夏季散步避開上午 10 點到下午 4 點，小心柏油湯傷肉墊。',
    '每年至少健康檢查一次，7 歲以上建議每半年一次。'
  ]
};
