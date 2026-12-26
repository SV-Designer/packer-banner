# packer-banner

官網 banner 月更的 Claude Code skill：Gmail 讀需求信 → Notion 開接單卡（只填內文）→ 在網站 [Packer maker](https://sv-designer.github.io/packermaker/) 自動填圖文做圖 → 開視窗給你看初稿 → 你回「OK」後 JPG 進交付夾。說「用 Figma 做」才改走 Figma。

**觸發詞**：「做派歌官網圖」

## 這是去識別化的公開版

原始版本含公司內部真值。本版已把下列項目換成佔位符，**安裝後必須自行補上**：

| 佔位符 | 意思 |
|---|---|
| `$PROJ_ROOT` | 你的專案資料夾絕對路徑（放素材暫存、文案定稿、`_scripts/`） |
| `$DELIV_ROOT` | 成品 JPG 的輸出暫存夾絕對路徑（你回 OK 前先放這） |
| `$FINAL_ROOT` | 最終交付夾絕對路徑（你回 OK 後整個月份夾搬過去；不存在會停下，不自動建） |
| `<FIGMA_FILE_KEY>` | Figma 檔案 key（只有走 Figma 才需要） |
| `<NOTION_DATA_SOURCE_ID>` | Notion 接單資料庫的 data_source_id |
| `<SEAFILE_HOST>` | 素材下載用的 Seafile 主機 |
| `<上個月接單卡網址>` | 用來當範本／備援查 data_source_id |

## ⚠️ 這支 skill 不是自足的

`SKILL.md` 是**流程骨架**（步驟順序、停點、防呆清單），每步可直接抄的指令與程式碼拆在 `references/`：

| 檔 | 步驟 |
|---|---|
| `references/mail-and-month.md` | 0～1 建當月工作區、讀需求信（三個路徑變數在這裡設） |
| `references/notion-card.md` | 2～3 文案定稿、Notion 開頁（使用者自開卡就只寫內文） |
| `references/assets.md` | 4～5 Seafile 下載、壓縮與流水號命名 |
| `references/web-build.md` | 6～11 填網站做圖、停點、交付、收尾（預設） |
| `references/figma-flow.md` | 改走 Figma 時的 6～13 骨架、停點、地雷 |
| `references/figma-build.md` | （走 Figma）6～10b 建 page、置圖、填字、H1/H2、命名、開 Figma、G3 |
| `references/export.md` | （走 Figma）11～13 輸出、G4 確認後搬到最終交付夾、收尾 |

模版結構、node id、字重對應表、文案整理規則的正本在**專案自己的 `CLAUDE.md`**，刻意不複製進 skill（避免同一套規則養兩份而分岔）。
⇒ 直接裝上去不會馬上能跑，要先照最上面的佔位符表補齊路徑（`SKILL.md` 與 `references/*.md` 都要換），並自備一份專案 `CLAUDE.md`。

路徑變數可在 shell 設定檔先 `export PROJ_ROOT=… DELIV_ROOT=… FINAL_ROOT=…`；沒設的話步驟 0 會直接報錯停下，不會寫到錯的地方。

## 需要的 MCP

Gmail、Notion。說「用 Figma 做」才要 Figma（含 `use_figma`／`upload_assets`）。

## 做圖要裝的（只裝一次，macOS）

- Node.js 22 以上（`node -v` 看版本）
- Playwright 自帶的 Chromium：在終端機跑 `npx -y playwright install chromium`

Claude 會用它在背景開網站填圖、出圖，初稿好了再開一個獨立視窗（`Google Chrome for Testing`）給你看和調。不會碰到你平常用的瀏覽器；圖片只在瀏覽器裡處理，不會上傳。

## 安裝

```bash
git clone <this repo> ~/.claude/skills/packer-banner
```

## 授權

MIT
