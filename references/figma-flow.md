# 備用：用 Figma 做（使用者說「用 Figma 做」才走）

> 做法細節：步驟 6～10b 讀同夾 `figma-build.md`、11～13 讀 `export.md`。本檔的 `${CLAUDE_SKILL_DIR}`、`<SKILL_DIR>` 不會自動展開，要換成實際路徑。

## 先決條件
| 需要 | 用途 | 沒有的話 |
|---|---|---|
| Figma MCP | 讀結構、寫內容、上傳圖 | **無法繼續**，停下請使用者確認 Figma MCP 已登入（桌面版是 G2 使用者看稿調色用，不是前置條件） |

注意：**動 `use_figma` 前一定要先載入 `/figma-use` skill**（官方硬性要求）。


Figma MCP 走雲端，**Claude 這端不需要使用者開桌面版**；G2 開桌面版純粹是讓使用者看稿與調顏色（背景見 `${CLAUDE_SKILL_DIR}/references/figma-build.md` 開頭）。

## 停點 G1～G4（G1／G2 可自動略過，G3／G4 一定要等使用者）

| # | 時機 | 提示語 | 可以不停的條件 |
|---|---|---|---|
| **G1** | 讀完信 | 「本次製作幾月官網？」 | **信件內文有提到月份**，或**使用者觸發時就講了**（例：「做 10 月派歌官網」）→ 直接用，不問 |
| **G2** | 內容全部套進 Figma 後 | （不是提問，是動作）**Claude 直接開啟 Figma 桌面版並跳到當月 page** | **偵測到 Figma 已在執行** → 不重開 |
| **G3** | G2 之後 | 「**下一步**：1. 請手動調整顏色 ＆ 核對內容，確認無誤打 OK 就跑輸出」 | **無條件停** |
| **G4** | 輸出完成後 | 「**下一步**：1. 確認圖檔 OK（已存：`<$DELIV_ROOT/{月}月 絕對路徑>`），確認 OK 後移動到 `$FINAL_ROOT` 中」 | **無條件停**，OK 後才搬移＋收尾 |

> G3 使用者調的是**顏色**（`BG-color`／`BG-shadow`），不是字重；他也可能重排速報視覺順序，**不影響流程**。

## 步驟 6～13
| # | 做什麼 | 關鍵規則 |
|---|---|---|
| **6** | 建當月 Figma page | 用 id `18:386` 定位模版 → clone section → **建對照表＋`swapComponent`** → 驗 Artist 接線 → Subtitle 元件組改名 `Subtitle-{月份數字}` 並改接 → `get_metadata` 重取 id |
| **7** | 置入圖片 | `upload_assets(..., scaleMode='FILL')`，目標＝元件本身 |
| **8** | 填文字 | 替代字型保險邏輯；一次 ≤ 6 節點；名稱白名單；案例 CN `Desc` 固定寬 210 |
| **8b** | Title H1／H2 | 量**內部文字**寬 > `Context` 寬（220）就切 H2，切後文字 id 會變 |
| **9** | frame 命名 | 括號填當月音樂人（CN 簡體）；速報無括號；案例前後空格保留 |
| **10** | 開 Figma 停 G2 | `lsof -iTCP:3845` 偵測，已開不重開；否則 `open "figma://file/<FIGMA_FILE_KEY>?node-id=<page id>"` |
| **10b** | 請使用者調顏色核對 停 G3 | 提示語固定：「**下一步**：1. 請手動調整顏色 ＆ 核對內容，確認無誤打 OK 就跑輸出！」 |
| **11** | 輸出 | 優先 `_scripts/export_banners.sh <月份> <tsv>`；`get_screenshot` → PNG → `sips` JPEG **q100**；檔名 rstrip；逐檔驗尺寸 |
| **12** | 交付確認 停 G4 → 搬移 | 提示「**下一步**：1. 確認圖檔 OK（已存：`$DELIV_ROOT/{月}月/`），確認 OK 後移動到 `$FINAL_ROOT` 中」；收到 OK 才 `mv` 到 `$FINAL_ROOT/{月}月/`（目的地不存在就停下回報） |
| **13** | 收尾 | 張數三方驗算、繁簡逐字比對、CN variant 檢查、回覆第一行「**下一步**：」列兩件手動事項 |

模版結構／node id／字重表以專案文件〈分析二〉為準。`upload_assets` 靠陣列順序對應 `nodeIds`，檔名一定用流水號。

## 地雷
**Figma**
- 🔴 模版 `Templete` 不直接做當月；🚫 不用名稱定位，一律用 id `18:386`（名稱會改、會重複）
- clone 出 **8 個** section（成品 4＋元件庫 4）
- 漏 `swapComponent` ＝換圖沒反應；🚫 不靠名稱配對；重新指向數量**每次不同、不可寫死當驗收**
- 🔴 Artist 接線：每個速報 frame `Type=1~8` 各用一次，**用程式數重複**；抓到重複不自己改模版、回報使用者
- 🔴 絕不沿用專案文件〈分析二〉的 id，clone 後一律重取
- 🚫 `createImageAsync` 不支援，只能 `upload_assets`
- 速報 750 的 Subtitle 改 `Subtitle-{月份數字}` 元件文字，不改 instance；複製後要檢查兩張 750 的接線，沒接到當月就改接（見 figma-build 步驟 6）
- 改字重不要 `loadFontAsync` 舊字型（雲端沒 ExtraBold／SemiBold 會整段失敗）
- 模版殘留上月文案 → **每個文字節點都明確覆寫**
- 🚫 不用「id 含 `;`」排除節點（會濾掉 Title），改用名稱白名單 `['Title','Song','Desc','Text-TW','Text-CN']`
- H1/H2：量 instance 寬永遠不成立（固定 196），**要量內部文字**
- `PingFang SC Semibold` 14 處在共用元件內，**刻意不動**
- 🔴 案例／推薦人數多於模版份數 → 在**當月 page** 多 clone 一對 section＋Work，用**獨立對照表** swap（見 figma-build 步驟 6）
- 長 Title 填字與量寬要**拆兩次呼叫**，否則丟 `node ... does not exist`；H2 仍放不下 → 單行保留、G3 點名，🚫 不塞 `\n`

**輸出**
- `get_screenshot` 只回短效 PNG 網址（視同機密，立刻下載、不落檔）
- `formatOptions` 要 **100** 不是 95（95 只有慣例 30–39% 大小）
- 檔名要 rstrip 結尾空白，但 frame 名本身的空格不去 Figma 清
- 陣列迴圈一律包 `bash -c '...'`（預設 zsh，`${!arr[@]}` 會 bad substitution）

