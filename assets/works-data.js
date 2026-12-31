/* =========================================================
   作品多維度分類資料 works-data.js（grok 整理，2026-12-31）
   ---------------------------------------------------------
   搭配 assets/works.js 使用：以作品 id 對應。
   ai      AI 種類（GPT、Gemini、Grok、Claude；判斷不出製作者標「未標示」）
   level   學制（國中、高中、大學／師培、教師研習／共備、競賽）
   grade   內容年級（國二、國三、高一、高二、高三、大一）
   topic   主題（單元）
   subject 學科
   type    類型（動態講義、例題詳解、互動模擬、自學評量……）
   note    選填，標註依據或待確認事項
   每一欄都是陣列，一件作品可以同時屬於多類；判斷不出來標「未分類」。
   新增作品時，請在這裡補上一筆同 id 的分類；沒補的作品會自動顯示為「未分類」。
   ========================================================= */
const WORKS_META = {
 "claude-measurement-uncertainty-handout-claude": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "測量與不確定度"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "動態講義",
   "例題詳解"
  ]
 },
 "claude-current-13-handout-claude": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電流與電路"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "動態講義",
   "例題詳解"
  ]
 },
 "claude-kinematics-g10-handout-claude": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "運動學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "動態講義",
   "例題詳解"
  ]
 },
 "claude-electricity-g9-ch4-handout-claude": {
  "ai": [
   "Claude"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "靜電學",
   "電流與電路"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "動態講義",
   "例題詳解"
  ]
 },
 "claude-geometric-optics-10-handout-claude": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "動態講義",
   "例題詳解"
  ]
 },
 "claude-ch3-work-energy-handout": {
  "ai": [
   "Claude"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "功與能",
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "動態講義"
  ]
 },
 "inkclass": {
  "ai": [
   "GPT"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "隨堂測驗與收卷"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "平台工具"
  ],
  "note": "教師端需雄中帳號登入"
 },
 "science-exchange": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作",
   "顯微觀察"
  ],
  "subject": [
   "生物",
   "英文"
  ],
  "type": [
   "探究教材"
  ],
  "note": "頁面標示高雄中學；年級未寫明"
 },
 "ch10-geometric-optics-handout-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "動態講義"
  ]
 },
 "ch10-geometric-optics-examples-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "optics-10-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "動態講義",
   "例題詳解"
  ]
 },
 "inquiry-108": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "生物"
  ],
  "type": [
   "平台工具"
  ],
  "note": "需密碼；「身體的探究」屬生物主題，請確認"
 },
 "inquiry-106": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "生物"
  ],
  "type": [
   "平台工具"
  ],
  "note": "需密碼；「身體的探究」屬生物主題，請確認"
 },
 "ai-perceptron-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 原理"
  ],
  "subject": [
   "AI／資訊科學"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "適用對象未寫明，請確認"
 },
 "wave-optics-resources-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "wave-optics-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "探究教材",
   "資源彙整",
   "自學評量"
  ]
 },
 "wave-optics-11-1-2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "typt-2027-p05-lab": {
  "ai": [
   "GPT"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "TYPT／IYPT 物理辯論",
   "振動與擺"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "需教材共用碼"
 },
 "motion-inquiry-01-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "運動學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "power-13-3-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電流與電路"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "ch13-2-3-resistance-power-examples-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電流與電路"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "resistance-13-2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電流與電路"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "ch13-1-current-examples-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電流與電路"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "electric-current-13-1-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電流與電路"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-cd-color-line": {
  "ai": [
   "Claude"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "科展作品"
 },
 "typt-2027-falling-book-cover-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "TYPT／IYPT 物理辯論",
   "圓周運動與轉動"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "需教材共用碼"
 },
 "work-energy-animated-handout": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "功與能"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "動態講義"
  ]
 },
 "physics-education-research-archive": {
  "ai": [
   "GPT"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理教育研究"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "grading-lab-demo": {
  "ai": [
   "GPT"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 閱卷"
  ],
  "subject": [
   "AI／資訊科學",
   "物理"
  ],
  "type": [
   "平台工具"
  ]
 },
 "simple-machines-handout": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "動態講義"
  ]
 },
 "simple-machines-rescue": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "遊戲化學習"
  ]
 },
 "simple-machines-games-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "遊戲化學習"
  ]
 },
 "electrostatics-12-3-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "physics-arena-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "遊戲化學習",
   "平台工具"
  ]
 },
 "rope-break": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "earth-science-ch5-ch6-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "地球環境與板塊"
  ],
  "subject": [
   "地科"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "claude-sims": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中",
   "國中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "綜合"
  ],
  "subject": [
   "物理",
   "地科"
  ],
  "type": [
   "總目錄"
  ]
 },
 "newton-4-2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "single-slit-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "cubesat-chips-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探空氣球與立方衛星"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "math-a-nanyi-exam2": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高二"
  ],
  "topic": [
   "指數與對數"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "inquiry-report-platform-firebase": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "平台工具"
  ]
 },
 "kshs-typt-random-draw": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理",
   "英文"
  ],
  "type": [
   "平台工具"
  ]
 },
 "wind-power": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "電磁學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "頁面原始碼提及 GPT，但未標示製作者，請確認"
 },
 "openmaic-lite-physics": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 教學工具"
  ],
  "subject": [
   "AI／資訊科學",
   "物理"
  ],
  "type": [
   "平台工具"
  ],
  "note": "頁面提及 Codex，但未標示製作者，請確認"
 },
 "phai-codex-agent-2026-05-20": {
  "ai": [
   "未標示"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 教學工具"
  ],
  "subject": [
   "AI／資訊科學"
  ],
  "type": [
   "簡報"
  ],
  "note": "主題是 Codex 與 Agent，製作者未標示"
 },
 "collision-momentum-impulse": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "動量與碰撞"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "vertical-circular-motion-energy": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "功與能",
   "圓周運動與轉動"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "conical-pendulum-lagrange": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "振動與擺"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "講義與複習"
  ]
 },
 "two-mass-spring-oscillator": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "振動與擺"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "sweet-monochromator": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "y-shaped-bowditch-pendulum": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "振動與擺",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "typt19-acoustics": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "聲學",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "平台工具"
  ]
 },
 "solar-panel-student-research": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "太陽能"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "dsat-114-physics-self-study": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高三"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "自學評量"
  ],
  "note": "分科測驗"
 },
 "dsat-physics-five-year-topical": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高三"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "自學評量"
  ],
  "note": "分科測驗"
 },
 "cap-115-nature-physics": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "自學評量"
  ]
 },
 "nanyi-math-1b-ch3-probability": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "機率與計數"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "講義與複習"
  ]
 },
 "nknush-114-2-g10-math-exam1": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "段考詳解"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "例題詳解"
  ]
 },
 "nknush-basic-counting-3-1": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "機率與計數"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "自學評量"
  ]
 },
 "nknush-prob-3-2": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "機率與計數"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "自學評量"
  ]
 },
 "l07-feiyu-terms": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "國文課文注釋"
  ],
  "subject": [
   "國文"
  ],
  "type": [
   "自學評量"
  ],
  "note": "二下第七課"
 },
 "l08-kongchengji-terms": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "國文課文注釋"
  ],
  "subject": [
   "國文"
  ],
  "type": [
   "自學評量"
  ]
 },
 "l09-miluojiangshen-terms": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "國文課文注釋"
  ],
  "subject": [
   "國文"
  ],
  "type": [
   "自學評量"
  ]
 },
 "jhs-science-b4-b2": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "理化",
   "自然"
  ],
  "type": [
   "講義與複習"
  ],
  "note": "第二冊為國二理化、第四冊多為國三，請確認年級"
 },
 "wufu-organic-ch5": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "有機化合物"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "自學評量"
  ]
 },
 "claude-pulley-4-2": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "總目錄"
  ]
 },
 "claude-pulley-p1": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-p2": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-p3": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-p4": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-p5": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-p6": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-p7": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-v6": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-pulley-v9": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-efield-12-2": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "總目錄"
  ]
 },
 "claude-efield-ex1": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-efield-ex2": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-efield-ex3": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-efield-ex4": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-efield-ex5": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-box-slide-or-tip": {
  "ai": [
   "Claude"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "claude-torque-lever": {
  "ai": [
   "Claude"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "互動模擬",
   "例題詳解"
  ]
 },
 "claude-earth-ch5-6": {
  "ai": [
   "Claude"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "地球環境與板塊"
  ],
  "subject": [
   "地科"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "claude-kh-exam-index": {
  "ai": [
   "Claude"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "段考詳解"
  ],
  "subject": [
   "自然"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "addie-ai-workshop": {
  "ai": [
   "GPT"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 教學工具"
  ],
  "subject": [
   "AI／資訊科學"
  ],
  "type": [
   "遊戲化學習"
  ]
 },
 "nknush-physics-midterm-2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ],
  "note": "範圍 2-1～3-3 跨八上與九上，年級請確認"
 },
 "typt-parameter-lab-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "需教材共用碼"
 },
 "calculus-tutor-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "大學／師培"
  ],
  "grade": [
   "大一"
  ],
  "topic": [
   "微積分"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "講義與複習",
   "簡報"
  ]
 },
 "newton-second-law-4-2-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "牛頓運動定律"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "coulomb-12-1-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "electric-field-12-2-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "electric-field-12-2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "english-practice-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "英文翻譯與默寫"
  ],
  "subject": [
   "英文"
  ],
  "type": [
   "自學評量"
  ]
 },
 "earth-science-exam2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "地球環境與板塊"
  ],
  "subject": [
   "地科"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "torque-lever-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "互動模擬",
   "例題詳解"
  ]
 },
 "torque-lever-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "力矩與簡單機械"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "互動模擬",
   "例題詳解"
  ]
 },
 "math-a-exam-114-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高二"
  ],
  "topic": [
   "指數與對數"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "beam-equilibrium-gemini": {
  "ai": [
   "Gemini"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "box-tipping-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "box-tipping-11-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "double-slit-liquid-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "double-slit-liquid-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "single-slit-two-questions-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "slit-barrier-94-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "electrostatics-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜電學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ]
 },
 "single-slit-six-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬",
   "例題詳解"
  ]
 },
 "balloon-cubesat-chips": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探空氣球與立方衛星"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "math-a-nanyi-ch2-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高二"
  ],
  "topic": [
   "指數與對數"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "beam-equilibrium-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "beam-equilibrium": {
  "ai": [
   "GPT"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "標題標示 GPT 版"
 },
 "typt-2027-sound-isolation-gpt": {
  "ai": [
   "GPT"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "聲學",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "需密碼"
 },
 "tennis-racket": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "圓周運動與轉動"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "適用對象未寫明"
 },
 "spring-force-lab": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "說明寫「中學生適用」，學制請確認"
 },
 "english-flashcards": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "英文單字"
  ],
  "subject": [
   "英文"
  ],
  "type": [
   "自學評量"
  ]
 },
 "typt2027-notes": {
  "ai": [
   "Grok"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "資源彙整"
  ],
  "note": "需密碼"
 },
 "iypt2027-si-grok": {
  "ai": [
   "Grok"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "聲學",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "需密碼"
 },
 "physics-rope-tension": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "靜力平衡"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "iypt2027-ss": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "聲學",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "探究教材"
  ],
  "note": "需密碼"
 },
 "phai-optics-sim": {
  "ai": [
   "未標示"
  ],
  "level": [
   "教師研習／共備",
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學",
   "AI 教學工具"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ],
  "note": "PhAI 共備分享"
 },
 "iypt-2027-p05-y-pendulum": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "振動與擺",
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "jwst-simulation": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高三"
  ],
  "topic": [
   "萬有引力"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "例題詳解",
   "互動模擬"
  ],
  "note": "分科測驗"
 },
 "cap115-physchem": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "自學評量"
  ]
 },
 "phone-physics-notebook": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "平台工具"
  ]
 },
 "kshs-typt-selection": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "TYPT／IYPT 物理辯論"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "平台工具"
  ]
 },
 "optics-interface-lab": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "kgsh-3d-campus": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "校園導覽"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "podcast-distribution-module": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "數位工具"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "平台工具"
  ]
 },
 "civics-cap-review-1-2": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "公民"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "history-cap-review-1-2": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "歷史"
  ],
  "type": [
   "講義與複習",
   "自學評量"
  ]
 },
 "singing-ruler-lab": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "振動與擺",
   "聲學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "ramp-projectile-clearance-lab": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "運動學",
   "功與能"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "pinhole-sunglasses-lab": {
  "ai": [
   "未標示"
  ],
  "level": [
   "競賽"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學",
   "物理光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "kinetic-theory-gas-3d-v2": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "熱學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 },
 "cap-science-fighter-years": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "自然",
   "理化",
   "生物"
  ],
  "type": [
   "遊戲化學習",
   "自學評量"
  ]
 },
 "cap-english-fighter-years": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "英文"
  ],
  "type": [
   "遊戲化學習",
   "自學評量"
  ]
 },
 "AT_tutor": {
  "ai": [
   "未標示"
  ],
  "level": [
   "大學／師培"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "自學評量"
  ],
  "note": "後醫考古題"
 },
 "nknush-high1-math-third-exam-explained": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高一"
  ],
  "topic": [
   "段考詳解"
  ],
  "subject": [
   "數學"
  ],
  "type": [
   "例題詳解"
  ]
 },
 "exam-review-summer-2026": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "平台工具"
  ]
 },
 "phai-platform": {
  "ai": [
   "未標示"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 教學工具"
  ],
  "subject": [
   "AI／資訊科學",
   "物理"
  ],
  "type": [
   "平台工具"
  ]
 },
 "cap-review": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國三"
  ],
  "topic": [
   "會考複習"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "自學評量"
  ]
 },
 "wu-fu-buoyancy-quiz": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "浮力"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "自學評量"
  ],
  "note": "五福國中國二下"
 },
 "elective-final-presentation-peer-review": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "多元選修"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "平台工具"
  ]
 },
 "inquiry-practice-report-platform": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "平台工具"
  ]
 },
 "kshs-physics-quiz": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高二"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "自學評量"
  ]
 },
 "kshs-physics-quiz-113-2-3": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "高二"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "自學評量"
  ]
 },
 "physics-quiz": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "綜合複習"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "自學評量"
  ]
 },
 "physics-errata": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "錯題診斷"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "錯題詳解"
  ]
 },
 "physics-errata-rotation": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "圓周運動與轉動",
   "功與能"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "錯題詳解"
  ]
 },
 "solar-panel-materials": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "太陽能"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "brazil-nut-effect": {
  "ai": [
   "未標示"
  ],
  "level": [
   "高中"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "探究教材"
  ]
 },
 "wu-fu-physics-quiz": {
  "ai": [
   "未標示"
  ],
  "level": [
   "國中"
  ],
  "grade": [
   "國二"
  ],
  "topic": [
   "摩擦力"
  ],
  "subject": [
   "理化"
  ],
  "type": [
   "自學評量"
  ]
 },
 "kh-inquiry-community-site": {
  "ai": [
   "未標示"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "探究與實作"
  ],
  "subject": [
   "跨領域"
  ],
  "type": [
   "平台工具"
  ],
  "note": "頁面原始碼提及 Grok 一次，未標示製作者"
 },
 "ai-coding-tools-free-comparison": {
  "ai": [
   "未標示"
  ],
  "level": [
   "教師研習／共備"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "AI 教學工具"
  ],
  "subject": [
   "AI／資訊科學"
  ],
  "type": [
   "資源彙整"
  ]
 },
 "water-drop-lens": {
  "ai": [
   "未標示"
  ],
  "level": [
   "未分類"
  ],
  "grade": [
   "未分類"
  ],
  "topic": [
   "幾何光學"
  ],
  "subject": [
   "物理"
  ],
  "type": [
   "互動模擬"
  ]
 }
};
