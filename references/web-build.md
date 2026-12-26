# 步驟 6～11 細節：用 Packer maker 做圖、停點、交付

> 本檔的 `<SKILL_DIR>` 要換成實際路徑（＝本 skill 資料夾）再用；本檔不會自動替換。

網站：https://sv-designer.github.io/packermaker/ （圖片只在瀏覽器裡處理）。腳本開的是 Playwright 自帶的 Chromium（背景、空白瀏覽器；步驟 9 的 `packermaker_open.cjs` 才會開看得到的視窗），跟使用者開著的瀏覽器無關。要的東西見 README〈做圖要裝的〉；缺什麼腳本會印 `[!]`。

## 6. 寫 job.json

存 `$PROJ/{月}月/packermaker_job.json`。圖一律用 `素材暫存/{月}月/_上傳用/` 的流水號檔、絕對路徑。

```json
{"url": "https://sv-designer.github.io/packermaker/",
 "out": "<$PROJ 絕對路徑>/{月}月/初稿.zip",
 "groups": [
  {"mode": "flash", "images": ["…/01_tw1.jpg", "…共 8 張，照流水號"], "text": {"slogan": {"tw": "…", "cn": "…"}}},
  {"mode": "rec",  "image": "…/09_rec1.jpg", "text": {"artist": {"tw": "…", "cn": "…"}, "song": {"tw": "《…》", "cn": "《…》"}, "desc": {"tw": "…", "cn": "…"}}},
  {"mode": "case", "image": "…/11_case.jpg", "text": {"title": {"tw": "…", "cn": "…"}, "song": {"tw": "《…》", "cn": "《…》"}, "desc": {"tw": "第2行\n第3行", "cn": "…"}}}
 ]}
```

- 文字照 `文案定稿.md`；案例三層切法不變。繁簡兩邊都填：網站會自動轉換，腳本再用信件的字蓋掉不同的地方，並列在 `log`
- 推薦、案例幾位就寫幾組，順序「速報 → 推薦 → 案例」
- 底色由網站從圖自動取，不用填；使用者在停點自己調

## 7. 填網站、下載

```bash
node <SKILL_DIR>/scripts/packermaker_run.cjs <SKILL_DIR>/scripts/packermaker_fill.js "$PROJ/$M/packermaker_job.json"
```

- `[!] 網站沒有出圖：…` ＝網站擋下（缺圖、必填沒填、字放不下）→ 文字太長就停下問使用者怎麼縮，🚫 不自己改文案
- `log` 有「改照信件」→ 停點時告訴使用者哪幾個字網站轉得不一樣
- `輸出已存在` → 舊 zip 先 `mv` 到 `~/.Trash/`（加時間戳）再跑

## 8. 整理成品

```bash
X=$(mktemp -d); ditto -xk "<zip>" "$X"
```
- 三個子夾 → 用 `ditto` 併進 `$DELIV/{月}月/`（步驟 0 已建好空夾）；`.pkbanner` 製作檔 → `$PROJ/{月}月/`
- 案例檔名括號：網站放的是標題 → 改成藝人名（TW 繁體、CN 簡體），例 `案例TW(阿明樂團)_750x390@2x.jpg`
- 逐檔驗尺寸：`1000x1000` ＝1000×1000；`750x390@2x` ＝1500×780
- 全部縮圖拼成一張用 Read 看：人對、字對、臉沒被切、繁簡沒放反

## 9. 停點 G3（無條件停）

先開視窗並匯入製作檔（每次初稿好就直接開給使用者看，不用問；跑完印出的 `fields` 要是這個月的文字）：
`node <SKILL_DIR>/scripts/packermaker_open.cjs "<.pkbanner 完整路徑>"`

再照這個寫：

> **下一步**：初稿好了，視窗已經幫你開好（`Google Chrome for Testing`），圖文都匯入了。
> 1. 看稿，沒問題 → 回「OK」，我放進交付夾
> 2. 想改 → 直接在視窗裡調，按「出圖＋存檔」，回「調好了」，我去拿新檔（沒存檔就關視窗，修改會不見）
>
> **要你留意的**
> - （有事才寫，沒有就整段拿掉。例：「臺」網站轉成別的字，我照信件改回來了）
>
> 張數：速報 _ 張、推薦 _ 張、案例 _ 張
>
> 初稿夾：`<成品夾完整路徑>`

- 腳本印 `[!]`（視窗沒開成）→ 最多重跑一次；還是不行就把第 2 點改成：「想改 → 開 https://sv-designer.github.io/packermaker/ ，在『官網圖』按『匯入舊檔』，選 `<.pkbanner 完整路徑>`，調完按『出圖＋存檔』，回『調好了』」，並拿掉「視窗已經幫你開好」
- 視窗留給使用者，🚫 不自己關
- 使用者說「調好了」→ 用他給的 zip；沒給路徑就找 `~/Downloads` 裡**比初稿新**的最新一份 `*Packer maker*.zip`，並說用的是哪一份；找不到 → 請他按「出圖＋存檔」，🚫 不拿舊檔充數 → 舊成品先 `mv` 到 `~/.Trash/`，重跑步驟 8，張數要跟信件一致，再往下
- 使用者可能重排速報順序，屬正常

## 10. 交付

收到 OK 才搬：
```bash
SRC="$DELIV/$M"; DST="$FINAL"
[ -d "$DST" ] || { echo "[!] 目的地 $DST 不存在，停下回報使用者（不自己建）"; exit 1; }
[ -e "$DST/$M" ] && { echo "[!] $DST/$M 已存在，停下問使用者（不覆蓋）"; exit 1; }
mv "$SRC" "$DST/" && find "$DST/$M" -name '*.jpg' | wc -l
```

## 11. 收尾

1. 張數三方驗算：信件 ＝ Notion「設計進度」加總 ＝ 交付夾 JPG 數
2. 繁簡逐字比對（藝人名、書名號內作品名）；CN 圖的標籤與按鈕是簡體
3. 回覆第一行「**下一步**：」＋編號條列兩件手動事項：成品上傳 Seafile 並把連結貼回 Notion 最上面 callout；Notion 欄位自己填（`訂單狀態` 設 `已接單`）
