export const metadata = {
  title: "紫微解盘大师智能体",
  description: "黑金玄学风手机端测试版",
  themeColor: "#0f0b06"
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover"
};

import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
