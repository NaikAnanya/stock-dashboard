// client/app/layout.tsx
import "./globals.css";

export const metadata = {
  title: "Stock Dashboard",
  description: "Real-time stock dashboard demo",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
