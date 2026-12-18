# 聖誕交換禮物 · Netlify 版

## 資料夾內容
- public/index.html — 網頁本體
- netlify/functions/api.mjs — 存資料的小後端（用 Netlify Blobs）
- package.json、package-lock.json、netlify.toml — 告訴 Netlify 怎麼部署

## 上架步驟（不用開終端機）
1. 到 github.com 註冊或登入，按右上角「+」→ New repository，取名 xmas-gift，選 Private，按 Create repository。
2. 在新 repo 頁面點「uploading an existing file」，把這個資料夾裡的所有東西（public、netlify 兩個資料夾，加上 package.json、package-lock.json、netlify.toml）一起拖進去，按 Commit changes。
3. 到 app.netlify.com 登入（可以直接用 GitHub 帳號），選 Add new project → Import an existing project → GitHub，授權後選 xmas-gift。
4. 設定頁什麼都不用改（Build command 留空，Publish directory 會自動讀到 public），按 Deploy。
5. 等 1–2 分鐘出現綠色 Published，就會拿到一個網址。可以在 Project configuration 裡把網址改成好記的名字。

## 上架後先測試
用電腦填一筆禮物，再用手機打開同一個網址，幾秒內應該看得到「已介紹 1/14」。測完記得把那筆改回來，或到 Netlify 後台的 Blobs 頁面把資料刪掉。

## 要修改網頁
在 GitHub 上編輯 public/index.html 並 Commit，Netlify 會自動重新上架，已經填的資料不會消失。
