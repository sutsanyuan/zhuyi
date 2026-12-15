"use client";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// 登出按鈕
export function SignOutButton() {
    const router = useRouter();
    async function signOut() {
        await createClient().auth.signOut();
        router.push("/login");
        router.refresh();
    }
    return (
        <button onClick={signOut} className="text-sm text-muted underline">
            登出
        </button>
    );
}
