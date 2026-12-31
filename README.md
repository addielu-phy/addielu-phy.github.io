# 盧政良 Addie Lu｜個人網站

高雄中學物理教師的個人品牌＋作品集網站，部署於 GitHub Pages 根網域：
**https://addielu-phy.github.io/**

## 架構

```
index.html        首頁：Hero、關於我、快速找作品、精選作品、社群與共備、聯絡
works.html        全部作品：搜尋、多維度篩選、卡片牆／分組／清單／統計（網址參數可直接分享）
404.html          GitHub Pages 404 頁
favicon.svg       網站圖示（拋物線＋質點）
assets/
  style.css       共用樣式（深淺雙主題 CSS variables；深色沿用錯題本藍橘識別）
  works.js        ★ 作品資料檔：所有卡片內容都在這裡
  works-data.js   ★ 作品多維度分類：以作品 id 對應 AI 種類、學制、年級、主題、學科、類型
  main.js         主題切換、首頁卡片渲染、進場動畫
  works-browser.js 作品頁搜尋、篩選與呈現方式切換
  home.js         首頁快速找作品入口、精選作品展開、手機選單
  browse.css      首頁與作品頁改版樣式（grok）
```

純靜態網站，無建置流程；push 到 main 之後 GitHub Pages 自動部署。

## 日常維護：新增一個作品

編輯 `assets/works.js`，並在 `assets/works-data.js` 補上分類：

1. 複製 `WORKS` 陣列裡任一筆物件，貼到**陣列最前面**（新的排前面）。
2. 改欄位：`id`（repo 名）、`title`、`desc`、`url`、`repo`、`cat`（必須是 `CATS` 之一）、`tags`、`date`、`featured`。
3. `featured: true` 會出現在首頁精選。首頁先顯示前 9 件（主打作品在最前），其餘可按按鈕展開，建議不要把太多作品設為 true。
4. 在 `assets/works-data.js` 的 `WORKS_META` 物件裡新增一筆，鍵名要與 `works.js` 的 `id` 完全相同。每一欄都寫成陣列，一件作品可以同時屬於多類。例如：

```js
"my-new-work": {
 "ai": ["Claude"],
 "level": ["國中"],
 "grade": ["國三"],
 "topic": ["功與能"],
 "subject": ["理化"],
 "type": ["動態講義"]
}
```

   - `ai`：AI 種類，例如 GPT、Gemini、Grok、Claude、小沐。無法判斷製作者時填 `["未標示"]`。
   - `level`：學制，例如 國中、高中、大學／師培、教師研習／共備、競賽。
   - `grade`：內容年級，例如 國二、國三、高一、高二、高三、大一。
   - `topic`：主題單元，例如 靜電學、物理光學。
   - `subject`：學科，例如 物理、理化、數學。
   - `type`：類型，例如 動態講義、例題詳解、互動模擬、自學評量、平台工具。
   - `note`：選填，單一文字，記錄標註依據，不會顯示在卡片上。

   依頁面實際內容標註，無法判斷的欄位填 `["未分類"]`。請沿用已有的分類名稱，避免同一類出現不同寫法。若漏寫分類，作品仍會顯示，但會歸入「未分類」。刪除作品時，兩個檔案要一起刪除對應資料。
5. 修改資料檔後，更新 `index.html`、`works.html`（以及使用 `works.js` 的 `ai-showcase/index.html`）中對應 script 的 `?v=` 參數，避免瀏覽器沿用舊快取。
6. 首頁統計數字、作品頁篩選數量都會自動更新。

## 作品頁分享網址

可用網址參數：`q`（關鍵字）、`cat`（原分類）、`ai`、`level`、`grade`、`subject`、`topic`、`type`、`view`（`cards`、`group`、`list`、`stats`）、`group`（分組依據）、`sort`（排序）。
例如 `works.html?type=動態講義` 只看動態講義，`works.html?view=group&group=subject` 依學科分組。原本的 `works.html?cat=分類` 仍然有效。

改完 `git add -A && git commit && git push` 即上線（1–2 分鐘生效）。

## 主題切換

- 預設跟隨系統深淺色；右上角按鈕手動切換，選擇記在 `localStorage.theme`。
- 色彩 tokens 全部在 `assets/style.css` 開頭的 `:root` 區塊。

## 備註

- 本機工作目錄：`G:\我的雲端硬碟\CC\20260712_個人網站CC`（Google Drive 同步，git 偶有延遲，commit 失敗重試一次即可）。
- 隱私原則：不放學生個資、不放家庭內容。
