# 運動訓練中心：Google 登入版　設定說明

資料夾內容：
- `public/`：網站本體（所有練習頁、首頁、`teams.html` 球隊頁、`auth.js` 登入程式、`firebase-config.js` 設定檔）
- `firestore.rules`：資料庫安全規則
- `firebase.json`：只有改用 Firebase Hosting 時才需要（用 Cloudflare Pages 可忽略）

還沒完成設定前，網站照常運作（資料存在瀏覽器），只是不會出現登入按鈕。

---

## 一、建立 Firebase 專案（約 10 分鐘，免費）

1. 用 Google 帳號登入 Firebase 主控台：https://console.firebase.google.com
2. 按「建立專案」，取一個名字（例如 `sport-trainer`）。Google Analytics 可以關掉。方案用免費的 Spark 即可，不需要信用卡。
3. 在專案首頁按「</>」（新增網頁應用程式），取個暱稱後按「註冊應用程式」。
4. 畫面會出現一段 `const firebaseConfig = { ... }`。把大括號裡的內容複製起來，打開 `public/firebase-config.js`，
   把 `window.FIREBASE_CONFIG = null;` 改成：
   ```
   window.FIREBASE_CONFIG = {
     apiKey: "……",
     authDomain: "……",
     projectId: "……",
     storageBucket: "……",
     messagingSenderId: "……",
     appId: "……"
   };
   ```
   這些值本來就會公開在網頁上，不是密碼。

## 二、開啟 Google 登入

1. 左側選單「Authentication（驗證）」→「開始使用」。
2. 「登入方式」分頁 → 選「Google」→ 開啟 → 選一個支援 email → 儲存。

## 三、建立資料庫

1. 左側選單「Firestore Database」→「建立資料庫」。
2. 位置選 `asia-east1（台灣）`，模式選「正式版（production）」。
3. 建好後到「規則」分頁，把 `firestore.rules` 的內容整段貼上，按「發布」。

## 四、把網站放上網路（GitHub ＋ Cloudflare Pages，免費、流量不限）

1. 到 https://github.com 註冊免費帳號，按右上角「＋」→「New repository」，名稱例如 `sport-trainer`，按「Create repository」。
2. 在 claude.ai 的設定裡連接 GitHub，把 repository 名稱告訴 Claude，Claude 會把網站檔案推上去。
3. 到 https://dash.cloudflare.com 註冊免費帳號 →「Workers & Pages」→ 建立 →「Pages」→「連接到 Git」，授權 GitHub 後選 `sport-trainer`。
4. 建置設定：框架預設選「None」，建置指令留空，**建置輸出目錄填 `public`**，按「儲存並部署」。
5. 完成後會得到網址，例如 `https://sport-trainer.pages.dev`。
6. 回到 Firebase 主控台 →「Authentication」→「設定」→「授權網域」→ 新增網域，填入 `sport-trainer.pages.dev`（不含 https://）。沒有這一步，Google 登入會失敗。

**之後每次改版**：請 Claude 修改並推上 GitHub，Cloudflare 會自動重新部署，大約一兩分鐘後網站就是新版。

## 五、使用方式

- **任何人**：不登入也能練習；按右下角「用 Google 登入」後，進度會同步到雲端，換手機、換電腦都看得到。
- **教練**：首頁點「👥 我的球隊」→ 建立球隊 → 把 6 碼加入碼給球員。可以看到每位球員各練習頁的平均最佳分數、錯題數、最近練習時間；也可以把自己在戰術板畫的戰術「發布」給全隊。
- **球員**：「👥 我的球隊」→ 輸入加入碼。教練發布的戰術按「加入我的戰術板」就會出現在籃球球員版與教練版的戰術板裡。
- **從 LINE 點開連結的人**：Google 不允許在 LINE、Facebook、Instagram 的內建瀏覽器裡登入，網站會跳出提示，請他們改用 Chrome 或 Safari 開啟。

## 六、安全規則摘要（firestore.rules）

- 每個人的練習資料只有本人能讀寫。
- 球隊只有教練和隊員看得到；只有教練能修改球隊、發布戰術、移出隊員。
- 加入球隊必須輸入正確的加入碼；別人無法列出所有球隊或加入碼。
- 球員只能更新自己的成績摘要，教練只看得到摘要，看不到球員的其他資料。

## 七、費用

一般學校球隊、裁判研習班規模（幾十到幾百人）的使用量，通常在 Firebase 免費額度內。人數變多時，可以在 Firebase 主控台的「用量與帳單」查看。

---

## 新增運動頁（開發者備註）

練習頁的共用程式拆成三個檔案，所有練習頁共用，改一次就全部生效：

- `public/engine.css`：共用樣式
- `public/engine-a.js`：工具與圖形引擎（裁判人形、球場圖）
- `public/engine-b.js`：首頁、出題、錯題本、影片、戰術板

每個練習頁的 HTML 只放該運動的內容包（`SPORT`、`SCEN`、`SIGNALS`、`FIGS`、`IMGQ`、`CLIPS`、`RULES` 等），夾在 `engine-a.js` 和 `engine-b.js` 中間。
要新增運動：複製一個現有運動頁、換掉內容包，再把頁面加到 `index.html`、`teams.html` 與 `rules-docs.js`。
頁面需要額外畫面時，用 `EXTRA_SECTIONS`（畫面 id）和 `MODE_HOOKS`（自訂模式）擴充，例如籃球的手勢圖鑑。

### 網址參數（練習頁）
- `?mode=模式代號&n=題數`：直接開始該模式（首頁「繼續上次練習」、新規則專區用）。`mode=daily` 是每日 10 題。
- `&hw=球隊ID.作業ID`：教練指派的作業，做完自動把成績寫到 `teams/{球隊}/hw/{作業}/done/{uid}`。
- `?listmodes=1`：給球隊頁的隱藏框架讀出可指派的模式。
- 題目可加 `lv:"basic"|"adv"` 指定難度；沒標的由 engine-b.js 的 `lvOf()` 自動判斷。
- `prefs.js`：深色／淺色、字體大小，每頁 `<head>` 最前面載入。
