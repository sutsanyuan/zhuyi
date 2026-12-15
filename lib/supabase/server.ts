import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// 伺服器用的 Supabase 連線（Server 元件、Server Action 用）
export async function createClient() {
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch {
                        // 在頁面（Server Component）裡不能寫 cookie，交給 middleware 處理
                    }
                },
            },
        }
    );
}
