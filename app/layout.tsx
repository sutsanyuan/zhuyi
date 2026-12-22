import type { Metadata } from "next";
import { Amatic_SC, Noto_Sans_TC } from "next/font/google";
import { TabBar } from "@/components/TabBar";
import "./globals.css";

const amatic = Amatic_SC({
    weight: ["700"],
    variable: "--font-amatic",
    subsets: ["latin"],
});

const notoTC = Noto_Sans_TC({
    weight: ["400", "500", "700"],
    subsets: ["latin"],
    variable: "--font-noto-tc",
    preload: false,
});

export const metadata: Metadata = {
    // 正式網址：讓 app/opengraph-image.png 變成完整網址，分享連結時才抓得到圖
    metadataBase: new URL("https://zhuyi-rho.vercel.app"),
    title: "貓有煮意",
    description: "每週備餐：四天晚餐和隔天便當，一次排好。",
    // 分享到 LINE、Facebook、Slack 時顯示的標題和說明（圖片由 app/opengraph-image.png 自動加上）
    openGraph: {
        title: "貓有煮意 MEOW!DEA",
        description: "一週四天晚餐＋隔天便當，排菜、換菜、採買清單一次搞定。",
        siteName: "貓有煮意",
        locale: "zh_TW",
        type: "website",
    },
    twitter: { card: "summary_large_image" },
};

// 所有頁面共用的外框：字體、底部分頁
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="zh-Hant" className={`${amatic.variable} ${notoTC.variable}`}>
            <body className={"font-sans antialiased"}>
                {children}
                <TabBar />
            </body>
        </html>
    );
}
