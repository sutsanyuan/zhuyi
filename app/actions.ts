"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { planFromRecipes, toDish } from "@/lib/plan";
import { loadRecipes } from "@/lib/recipes";
import { currentSeason } from "@/lib/season";
import type { DayKey, Portion } from "@/lib/types";
import { homeWeekStart } from "@/lib/week";
import { confirmWeek, loadWeek, saveWeek, updateDays } from "@/lib/weeks";

// Create／Regenerate：排一份新菜單 → 存起來（還沒確定）→ 到 01-2 調整
export async function createWeek() {
    const recipes = await loadRecipes();
    const days = planFromRecipes(recipes, { dislikes: [], recent: [], season: currentSeason() });
    await saveWeek(homeWeekStart(), days);
    redirect("/plan");
}

// 01-2 改某一天的份量（四人份／兩人份／不煮）
export async function setPortion(key: DayKey, portion: Portion) {
    const start = homeWeekStart();
    const week = await loadWeek(start);
    if (!week) return;
    const days = week.days.map((day) => (day.key === key ? { ...day, portion } : day));
    await updateDays(start, days);
    revalidatePath("/plan");
}

// 01-2 換菜：把某一天的某道菜，換成料理庫裡的另一道
export async function swapDish(dayKey: DayKey, dishId: string, recipeId: string) {
    const start = homeWeekStart();
    const week = await loadWeek(start);
    if (!week) return;

    // 從料理庫找出要換上去的那道菜，變成菜單用的樣子（週四的肉會自動標冷凍）
    const recipes = await loadRecipes();
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe) return;
    const newDish = toDish(recipe, dayKey);

    const days = week.days.map((day) =>
        day.key === dayKey
            ? {
                  ...day,
                  // 這一天裡 id 等於 dishId 的那道換成 newDish，其他菜不動
                  dishes: day.dishes.map((dish) => (dish.id === dishId ? newDish : dish)),
              }
            : day,
    );

    await updateDays(start, days);
    revalidatePath("/plan");
    redirect("/plan"); // 換完從候選頁回到 01-2
}

// 按下 Shopping：確定菜單 → 到採買清單
export async function confirm() {
    await confirmWeek(homeWeekStart());
    redirect("/shop");
}
