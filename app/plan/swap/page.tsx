import Link from "next/link";
import { redirect } from "next/navigation";
import { swapDish } from "@/app/actions";
import { PageHeader } from "@/components/PageHeader";
import { suggestSwaps } from "@/lib/plan";
import { loadRecipes } from "@/lib/recipes";
import { currentSeason } from "@/lib/season";
import { homeWeekStart } from "@/lib/week";
import { loadWeek } from "@/lib/weeks";

const ZH_DAY = { sun: "週日", mon: "週一", tue: "週二", thu: "週四" };

// 01-2 換菜：網址長這樣 /plan/swap?day=thu&dish=abc123
// 讀出「哪一天的哪道菜」→ 挑 3 道候選 → 按「換這道」就呼叫 swapDish
export default async function SwapPage({ searchParams }: { searchParams: Promise<{ day?: string; dish?: string }> }) {
    // ① 讀網址上的 ?day=&dish=
    const { day: dayKey, dish: dishId } = await searchParams;

    // ② 讀這週菜單，找出是哪一天、哪道菜；找不到就回 /plan
    const week = await loadWeek(homeWeekStart());
    if (!week) redirect("/");
    const day = week.days.find((d) => d.key === dayKey);
    const dish = day?.dishes.find((d) => d.id === dishId);
    if (!day || !dish) redirect("/plan");

    // ③ 從料理庫挑 3 道可以換的（你寫的 suggestSwaps）
    const recipes = await loadRecipes();
    const options = suggestSwaps(recipes, week.days, dish, {
        dislikes: [],
        recent: [],
        season: currentSeason(),
    });

    return (
        <main className="mx-auto flex max-w-[520px] flex-col px-6 pb-32">
            <PageHeader title="Swap" />
            <p className="pb-5 text-sm text-muted">
                {ZH_DAY[day.key]}的<span className="font-bold text-ink">「{dish.name}」</span>
                要換成哪一道？
            </p>

            {options.length === 0 ? (
                <p className="rounded bg-surface px-4 py-3 text-sm text-muted">目前沒有其他可以換的菜。</p>
            ) : (
                <div className="flex flex-col gap-2.5">
                    {/* ④ 每道候選菜一個小表單：按下去 = swapDish(哪天, 換掉哪道, 換成哪道) */}
                    {options.map((r) => (
                        <form
                            key={r.id}
                            action={swapDish.bind(null, day.key, dish.id, r.id)}
                            className="flex items-center gap-3 rounded bg-surface px-3 py-3.5"
                        >
                            <div className="flex-1">
                                <span className="font-bold">{r.name}</span>
                                <p className="mt-1 text-[13px] text-muted">
                                    {r.ingredients
                                        .slice(0, 3)
                                        .map((ing) => ing.name)
                                        .join("、")}
                                </p>
                            </div>
                            <button className="rounded bg-accent px-3 py-1.5 text-sm text-on-accent">換這道</button>
                        </form>
                    ))}
                </div>
            )}

            <div className="flex gap-2 pt-6">
                {/* 連回同一頁：重新整理就會重新隨機挑 3 道 */}
                <Link href={`/plan/swap?day=${day.key}&dish=${dish.id}`} className="flex-1 rounded bg-sunk py-3 text-center text-sm">
                    再換一批
                </Link>
                <Link href="/plan" className="flex-1 rounded bg-surface py-3 text-center text-sm text-muted">
                    取消
                </Link>
            </div>
        </main>
    );
}
