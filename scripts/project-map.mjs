// 產生 docs/PROJECT_MAP.md：整理每個頁面、元件、函式放在哪裡、做什麼、被誰用
// 執行：npm run map（npm run dev 之前也會自動執行一次）
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "docs", "PROJECT_MAP.md");
const SCAN = ["app", "components", "lib", "middleware.ts"];

// ── 1. 找出所有程式檔 ──
function walk(p) {
    const full = path.join(ROOT, p);
    if (!fs.existsSync(full)) return [];
    if (fs.statSync(full).isFile()) return /\.(ts|tsx)$/.test(p) ? [p] : [];
    return fs.readdirSync(full).flatMap((name) => walk(path.join(p, name)));
}
const allFiles = SCAN.flatMap(walk).map((f) => f.split(path.sep).join("/")).sort();
const isTest = (f) => /\.test\.tsx?$/.test(f);
const sourceFiles = allFiles.filter((f) => !isTest(f));
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

// ── 2. 每個檔案：開頭的說明、export 了哪些東西、每個東西上面的註解 ──
function commentAbove(lines, i) {
    const out = [];
    for (let j = i - 1; j >= 0 && /^\s*\/\//.test(lines[j]); j--) {
        const text = lines[j].replace(/^\s*\/\/\s?/, "");
        if (text.startsWith("──")) break; // 「── 第 9 課 ──」這種分段標題不算說明
        out.unshift(text);
    }
    return out.join(" ").trim();
}
function parseExports(file) {
    const lines = read(file).split("\n");
    const items = [];
    lines.forEach((line, i) => {
        const m = line.match(/^export\s+(default\s+)?(async\s+)?(function|const|type)\s+(\w+)/);
        if (m) items.push({ name: m[4], kind: m[3], isDefault: !!m[1], desc: commentAbove(lines, i) });
    });
    return items;
}

// ── 3. 誰 import 了誰（從 import 那一行看，最準確）──
function resolveImport(from, spec) {
    let base;
    if (spec.startsWith("@/")) base = spec.slice(2);
    else if (spec.startsWith(".")) base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
    else return null;
    for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
        if (allFiles.includes(base + ext)) return base + ext;
    }
    return null;
}
const usedBy = {}; // usedBy["lib/week.ts"]["homeWeekStart"] = Set(["app/page.tsx", ...])
for (const file of allFiles) {
    const re = /import\s+(?:type\s+)?\{([^}]+)\}\s+from\s+"([^"]+)"/g;
    for (const m of read(file).matchAll(re)) {
        const target = resolveImport(file, m[2]);
        if (!target) continue;
        for (const raw of m[1].split(",")) {
            const name = raw.replace(/^\s*type\s+/, "").split(/\s+as\s+/)[0].trim();
            if (!name) continue;
            ((usedBy[target] ??= {})[name] ??= new Set()).add(file);
        }
    }
}
const users = (file, name) => [...(usedBy[file]?.[name] ?? [])];
// Next.js 會自己找來用的名稱，不需要別人 import
const FRAMEWORK = new Set(["metadata", "middleware", "config"]);
// 同一個檔案裡有沒有用到（宣告那一次不算）
const usedInside = (file, name) => (read(file).match(new RegExp(`\\b${name}\\b`, "g")) ?? []).length > 1;
const shortName = (f) => f.replace(/\.(ts|tsx)$/, "");

// ── 4. 整理成 Markdown ──
const groups = [
    { title: "頁面（app/）", note: "資料夾名稱就是網址。", match: (f) => /^app\/(.*\/)?page\.tsx$/.test(f) },
    { title: "按鈕要做的事（app/actions.ts）", note: "Server Action：在伺服器上把好幾個工具串成一整套流程。", match: (f) => f === "app/actions.ts" },
    { title: "共用外框與守門員", note: "每一頁都會經過的地方。", match: (f) => f === "app/layout.tsx" || f === "middleware.ts" },
    { title: "畫面零件（components/）", note: "好幾頁都會用到的 UI。", match: (f) => f.startsWith("components/") },
    { title: "資料的長相（lib/types.ts）", note: "只定義形狀，沒有會執行的程式。", match: (f) => f === "lib/types.ts" },
    { title: "連資料庫（lib/supabase/、lib/recipes.ts、lib/weeks.ts）", note: "讀寫 Supabase。", match: (f) => f.startsWith("lib/supabase/") || f === "lib/recipes.ts" || f === "lib/weeks.ts" },
    { title: "純規則（lib/ 其他檔案）", note: "不碰資料庫，只做計算，所以能單獨測試。", match: (f) => f.startsWith("lib/") },
];

const routeOf = (f) => "/" + f.replace(/^app\//, "").replace(/\/?page\.tsx$/, "");
const testedNames = (file) => {
    const s = new Set();
    for (const t of allFiles.filter(isTest)) for (const [name] of Object.entries(usedBy[file] ?? {})) if (users(file, name).includes(t)) s.add(name);
    return s;
};

let md = `# 貓有煮意 專案地圖

> 這份檔案是**自動產生**的，不要手動修改。
> 執行 \`npm run map\` 就會更新；每次 \`npm run dev\` 之前也會自動更新一次。
> 在 VS Code 按 **⌘⇧V** 可以預覽成好讀的版本。

## 三個資料夾怎麼分

| 資料夾 | 放什麼 | 比喻 |
|---|---|---|
| \`app/\` | 頁面：一個資料夾就是一個網址 | 餐廳的房間 |
| \`components/\` | 畫面零件：好幾頁會用到的 UI | 傢俱 |
| \`lib/\` | 邏輯和資料：沒有畫面 | 廚房 |

**只能往下用**：頁面 → 零件 → 邏輯。\`lib/\` 不會用到頁面或零件。

新東西放哪裡？新網址 → \`app/網址/page.tsx\`；共用的畫面 → \`components/\`；計算或規則 → \`lib/\`；按鈕要存資料 → \`app/actions.ts\`。

`;

const placed = new Set();
for (const g of groups) {
    const files = sourceFiles.filter((f) => !placed.has(f) && g.match(f));
    if (!files.length) continue;
    files.forEach((f) => placed.add(f));
    md += `## ${g.title}\n\n${g.note}\n\n`;

    if (g.title.startsWith("頁面")) {
        md += `| 網址 | 檔案 | 說明 |\n|---|---|---|\n`;
        for (const f of files) {
            const def = parseExports(f).find((e) => e.isDefault);
            md += `| \`${routeOf(f)}\` | \`${f}\` | ${def?.desc || "—"} |\n`;
        }
        md += "\n";
        continue;
    }

    for (const f of files) {
        const items = parseExports(f);
        const tested = testedNames(f);
        const hasTest = allFiles.includes(f.replace(/\.(ts|tsx)$/, ".test.$1"));
        md += `### \`${f}\`${hasTest ? " 🧪" : ""}\n\n`;
        if (!items.length) {
            md += "（沒有 export，是框架自動使用的檔案）\n\n";
            continue;
        }
        md += `| 名稱 | 說明 | 被誰用 |\n|---|---|---|\n`;
        for (const it of items) {
            const by = users(f, it.name).filter((u) => !isTest(u));
            const byText = by.length
                ? by.map((u) => `\`${shortName(u)}\``).join("、")
                : it.isDefault || FRAMEWORK.has(it.name)
                  ? "（框架自動使用）"
                  : usedInside(f, it.name)
                    ? "（只在這個檔案裡用）"
                    : "⚠️ 沒人用";
            const kind = it.kind === "type" ? "型別 " : "";
            md += `| ${kind}\`${it.name}\`${tested.has(it.name) ? " 🧪" : ""} | ${it.desc || "—"} | ${byText} |\n`;
        }
        md += "\n";
    }
}

md += `---\n\n🧪 = 有測試保護　⚠️ 沒人用 = 可能是舊程式，可以考慮刪掉\n`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, md);
console.log(`已更新 ${path.relative(ROOT, OUT)}（${sourceFiles.length} 個檔案）`);
