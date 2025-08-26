// app/layout.jsx
import "./globals.css";
import { Inter, Poppins } from "next/font/google";
import ClientHydrationGate from "./ClientHydrationGate";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400","600","700"], variable: "--font-poppins" });

export const metadata = { title: "LMS", description: "Learning platform" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${poppins.variable} antialiased`} suppressHydrationWarning>
        <ClientHydrationGate>{children}</ClientHydrationGate>
      </body>
    </html>
  );
}
