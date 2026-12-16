/*
  Firebase 設定：到 Firebase 主控台 →「專案設定」→「一般」→「你的應用程式」，
  把「SDK 設定和配置」裡的 firebaseConfig 內容貼進下面的大括號裡（取代 null）。
  這些值本來就是公開的，不是密碼；資料安全由 firestore.rules 保護。
  還沒貼上之前，網站照常運作，只是不會出現 Google 登入按鈕。
*/
window.FIREBASE_CONFIG = null;
/* 範例：
window.FIREBASE_CONFIG = {
  apiKey: "AIza....",
  authDomain: "你的專案.firebaseapp.com",
  projectId: "你的專案",
  storageBucket: "你的專案.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
*/
