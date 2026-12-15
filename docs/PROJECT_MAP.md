# 貓有煮意 專案地圖

> 這份檔案是**自動產生**的，不要手動修改。
> 執行 `npm run map` 就會更新；每次 `npm run dev` 之前也會自動更新一次。
> 在 VS Code 按 **⌘⇧V** 可以預覽成好讀的版本。

## 三個資料夾怎麼分

| 資料夾 | 放什麼 | 比喻 |
|---|---|---|
| `app/` | 頁面：一個資料夾就是一個網址 | 餐廳的房間 |
| `components/` | 畫面零件：好幾頁會用到的 UI | 傢俱 |
| `lib/` | 邏輯和資料：沒有畫面 | 廚房 |

**只能往下用**：頁面 → 零件 → 邏輯。`lib/` 不會用到頁面或零件。

新東西放哪裡？新網址 → `app/網址/page.tsx`；共用的畫面 → `components/`；計算或規則 → `lib/`；按鈕要存資料 → `app/actions.ts`。

## 頁面（app/）

資料夾名稱就是網址。

| 網址 | 檔案 | 說明 |
|---|---|---|
| `/history` | `app/history/page.tsx` | History：每週的菜單紀錄（即將推出） |
| `/login` | `app/login/page.tsx` | 登入：輸入 Email 收 8 位數驗證碼 |
| `/` | `app/page.tsx` | Menu 主頁：沒菜單顯示 Create，有菜單顯示四張 DayCard |
| `/plan` | `app/plan/page.tsx` | 01-2：排好後先在這裡調整，按 Shopping 才算確定 |
| `/plan/swap` | `app/plan/swap/page.tsx` | 01-2 換菜：網址長這樣 /plan/swap?day=thu&dish=abc123 讀出「哪一天的哪道菜」→ 挑 3 道候選 → 按「換這道」就呼叫 swapDish |
| `/recipes` | `app/recipes/page.tsx` | My Recipes：收藏的食譜（即將推出） |
| `/settings` | `app/settings/page.tsx` | Setting：登入帳號、登出 |
| `/shop` | `app/shop/page.tsx` | Shopping：確定好的菜單 → 按類別分組的採買清單 |

## 按鈕要做的事（app/actions.ts）

Server Action：在伺服器上把好幾個工具串成一整套流程。

### `app/actions.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `createWeek` | Create／Regenerate：排一份新菜單 → 存起來（還沒確定）→ 到 01-2 調整 | `app/page`、`app/plan/page` |
| `setPortion` | 01-2 改某一天的份量（四人份／兩人份／不煮） | `app/plan/page` |
| `swapDish` | 01-2 換菜：把某一天的某道菜，換成料理庫裡的另一道 | `app/plan/swap/page` |
| `confirm` | 按下 Shopping：確定菜單 → 到採買清單 | `app/plan/page` |

## 共用外框與守門員

每一頁都會經過的地方。

### `app/layout.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `metadata` | — | （框架自動使用） |
| `RootLayout` | 所有頁面共用的外框：字體、底部分頁 | （框架自動使用） |

### `middleware.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `middleware` | 守門員：沒登入的人送去 /login | （框架自動使用） |
| `config` | — | （框架自動使用） |

## 畫面零件（components/）

好幾頁都會用到的 UI。

### `components/DayCard.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `DayCard` | 首頁總覽的一天（Sherry 的 Figma：01-1 本週菜單｜Filled） | `app/page` |

### `components/DishCard.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `DishCard` | 第 3 課做的菜卡（目前沒用到） | ⚠️ 沒人用 |

### `components/PageHeader.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `PageHeader` | 每一頁最上面的英文大標題（Menu、Shopping…） | `app/history/page`、`app/page`、`app/plan/page`、`app/plan/swap/page`、`app/recipes/page`、`app/settings/page`、`app/shop/page` |

### `components/ShopItem.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `ShopItem` | 採買清單的一列：可以勾選 | `app/shop/page` |

### `components/SignOutButton.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `SignOutButton` | 登出按鈕 | `app/settings/page` |

### `components/TabBar.tsx`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `TabBar` | 底部五個分頁；登入頁不顯示 | `app/layout` |

## 資料的長相（lib/types.ts）

只定義形狀，沒有會執行的程式。

### `lib/types.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| 型別 `DayKey` | 四個煮飯日：週日、一、二、四 | `app/actions`、`app/plan/page`、`lib/plan` |
| 型別 `Portion` | 份量：四人份、兩人份、不煮 | `app/actions`、`app/plan/page` |
| 型別 `Group` | 食材分類（採買清單照這個分組） | `lib/shopping` |
| 型別 `Ingredient` | 一樣食材 | （只在這個檔案裡用） |
| 型別 `Dish` 🧪 | 菜單上的一道菜 | `app/plan/page`、`components/DishCard`、`lib/plan` |
| 型別 `Day` 🧪 | 菜單上的一天 | `app/shop/page`、`components/DayCard`、`lib/plan`、`lib/weeks` |
| 型別 `Week` 🧪 | 一週菜單 | `lib/sample`、`lib/shopping` |
| 型別 `ShoppingItem` | 採買清單上的一列 | `components/ShopItem`、`lib/shopping` |
| 型別 `Season` | 四季（料理有標當季的話，排菜時會用到） | `lib/season` |
| 型別 `Recipe` 🧪 | 資料庫裡的一道料理（對應 Supabase 的 recipes 表） | `lib/plan`、`lib/recipes` |
| 型別 `PlanRules` 🧪 | 排菜單時要遵守的條件 | `lib/plan` |

## 連資料庫（lib/supabase/、lib/recipes.ts、lib/weeks.ts）

讀寫 Supabase。

### `lib/recipes.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `loadRecipes` | 從 Supabase 讀出整個料理資料庫（伺服器端用） | `app/actions`、`app/plan/swap/page` |

### `lib/supabase/client.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `createClient` | 瀏覽器用的 Supabase 連線（Client 元件用） | `app/login/page`、`components/SignOutButton` |

### `lib/supabase/server.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `createClient` | 伺服器用的 Supabase 連線（Server 元件、Server Action 用） | `app/settings/page`、`lib/recipes`、`lib/weeks` |

### `lib/weeks.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| 型別 `SavedWeek` | 資料庫裡的一週：菜單 + 確定了沒 | （只在這個檔案裡用） |
| `loadWeek` | 讀出某一週（用那週的週日日期 start 來找）的菜單；還沒排過就回傳 null RLS 會自動只給「自己的」菜單，所以這裡不用寫 user_id | `app/actions`、`app/page`、`app/plan/page`、`app/plan/swap/page`、`app/shop/page` |
| `saveWeek` | 存一份新排好的菜單（還沒確定）；同一週已經有了就覆蓋 | `app/actions` |
| `updateDays` | 只改菜單內容（例如改份量），不動「確定了沒」 | `app/actions` |
| `confirmWeek` | 按下 Shopping：確定這週的菜單 | `app/actions` |

## 純規則（lib/ 其他檔案）

不碰資料庫，只做計算，所以能單獨測試。

### `lib/plan.ts` 🧪

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `isAllowed` 🧪 | 這道菜符不符合排菜單的條件？三條規則都過了才回傳 true | （只在這個檔案裡用） |
| `toDish` | 資料庫的一道料理（Recipe）→ 菜單上的一道菜（Dish） | `app/actions` |
| `planFromRecipes` 🧪 | 從料理資料庫排出一週四天的菜：每天一道主菜（肉或海鮮）＋一道蔬菜 random 平常用 Math.random；測試時換成 alwaysFirst，結果才固定、能檢查 | `app/actions` |
| `suggestSwaps` 🧪 | 換菜時的候選：同一類、能排、這週還沒有的菜，最多 count 道 | `app/plan/swap/page` |

### `lib/sample.ts`

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `sampleWeek` | 開發用的範例菜單，之後會換成 AI 排出來的真資料 | ⚠️ 沒人用 |

### `lib/season.ts` 🧪

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `currentSeason` 🧪 | 現在是什麼季節？3～5 春、6～8 夏、9～11 秋、12～2 冬 date 沒有傳的話，就用「現在」 | `app/actions`、`app/plan/swap/page` |

### `lib/shopping.ts` 🧪

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `PANTRY` | 家裡常備、不用買的東西（之後會搬到 Setting 讓使用者自己改） | `app/plan/page`、`app/shop/page` |
| `GROUP_ORDER` | 採買清單的分組順序（跟逛市場的順序一樣） | `app/shop/page` |
| `buildShoppingList` 🧪 | 把一週菜單變成採買清單：同樣的食材合併、依份量換算、排除家裡有的 | `app/plan/page`、`app/shop/page` |

### `lib/week.ts` 🧪

| 名稱 | 說明 | 被誰用 |
|---|---|---|
| `addDays` | 往後（正數）或往前（負數）加幾天 例如 addDays("2026-11-27", 2) → "2026-11-29"、addDays("2026-11-26", -4) → "2026-11-22" | （只在這個檔案裡用） |
| `homeWeekStart` 🧪 | 主畫面要顯示哪一週？回傳那一週的週日 週日～週四 → 本週；週五、週六 → 下週 | `app/actions`、`app/page`、`app/plan/page`、`app/plan/swap/page`、`app/shop/page` |
| `dayDate` 🧪 | 某一天的日期，例如 dayDate("2026-11-29", "thu") → "12/3" | `app/page`、`app/plan/page` |
| `weekRange` 🧪 | 一週的範圍，例如 weekRange("2026-11-29") → "11/29 – 12/3" | `app/page`、`app/plan/page`、`app/shop/page` |
| `weekLabel` 🧪 | 主畫面的標題：週五、週六顯示的是下週 | `app/page`、`app/plan/page`、`app/shop/page` |

---

🧪 = 有測試保護　⚠️ 沒人用 = 可能是舊程式，可以考慮刪掉
