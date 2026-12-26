# Changelog

## [0.2.0] - 2026-12-26

### Added
- 做圖改成自動填網站 [Packer maker](https://sv-designer.github.io/packermaker/)：Claude 把信件的圖文填進去、出圖、存製作檔。為什麼改：Figma MCP 有呼叫額度，調幾次就用完；網站不耗額度，自己也能接著調。
- 初稿好了自動開一個視窗、匯入製作檔，直接看、直接改，不用自己找檔案匯入。
- 走 Figma 時：每月副標元件改名並檢查接線，避免接到別的月份；案例超過一位時，在當月頁面多複製一組。

### Changed
- Figma 套版改成備用，說「用 Figma 做」才走，步驟搬到 `references/figma-flow.md`；停點從四個減為兩個（問月份、看初稿）。
- 750×390 的圖改出 2 倍（1500×780，檔名帶 `@2x`）。

### 升級要做的事
- 裝 Node.js 22 以上，跑一次 `npx -y playwright install chromium`（見 README〈做圖要裝的〉）。

## [0.1.1] - 2026-11-21

### Changed
- skill 名稱拿掉 `claude-` 前綴，名字更短、跟其他 skill 一致。

### Fixed
- `.gitignore` 加擋 `/CLAUDE.md`：維護筆記只給本機用，避免不小心收進版控。

## v0.1.0 — 2026-09-02

首次公開發布（去識別化版）。

- 官網 banner 月更全流程 skill：Gmail 讀信 → Notion 開接單卡（只填內文）→ Figma 套版完稿 → 輸出 JPG 到交付夾
- 四個人在環中停點：G1 問月份／G2 開 Figma／G3 調顏色核對／G4 確認完稿路徑
- 內含三段機械化流程的可直接執行程式碼：素材下載壓縮命名、clone＋swapComponent、批次輸出驗尺寸
- 公司內部真值（絕對路徑、Figma fileKey、Notion data_source_id、Seafile 主機與 token、人名、信件主旨）已全部替換為佔位符，安裝方式見 README
