import Header from "../../components/Headers";
import ToastProvider from "../../components/ToastProvider";
import "./globals.css";
import { Providers } from "./provider";

export const metadata = {
  title: "File Storage App",
  description: "A simple Supabase file storage app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-gray-50 text-gray-900">
        <Providers>
          <ToastProvider />
          <Header />
          {/* ✅ animation handled in a client component */}
          {children}
        </Providers>
      </body>
    </html>
  );
}
