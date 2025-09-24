// src/app/layout.tsx
import "./globals.css";
import Header from "../../components/Headers";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-gray-50 text-gray-900">
        <Header />
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}
