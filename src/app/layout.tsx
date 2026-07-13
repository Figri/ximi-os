import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppLayout } from "@/components/app-layout";

export const metadata: Metadata = {
  title: "西米OS - 个人记录与可视化",
  description: "极简个人记录与可视化系统",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FAF8F5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF8F5]">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
