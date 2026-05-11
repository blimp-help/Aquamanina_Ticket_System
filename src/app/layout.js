import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "AquaMarinaAdmin",
  description: "AquaMarinaAdmin dashboard for managing AquaMarina operations.",
  keywords: ["AquaMarina", "admin", "dashboard", "management"],
  icons: {
    icon: "/AquamarinaLogo.png",
  },
  openGraph: {
    title: "AquaMarinaAdmin",
    description: "Admin dashboard for managing AquaMarina operations.",
    type: "website",
    images: ["/AquamarinaLogo.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <main className="app-main">{children}</main>
      </body>
    </html>
  );
}
