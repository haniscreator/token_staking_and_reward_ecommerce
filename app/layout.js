import { Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/NavBar";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata = {
  title: "RBO | Web3 Swag Store",
  description: "Exclusive Web3 merchandise powered by RBO tokens.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${outfit.variable} font-sans antialiased bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300`}
      >
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <footer className="py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <img src="/images/004.png" alt="RBO" className="h-8 w-10" />
              <span className="font-bold text-xl tracking-tighter">RBO</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm">&copy; 2025 RBO Studio. Crafted for the decentralized future.</p>
            <ul className="flex space-x-6 text-sm font-medium">
              <li><a href="#" className="hover:text-indigo-500 transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-indigo-500 transition-colors">Terms</a></li>
              <li><a href="#" className="hover:text-indigo-500 transition-colors">Contact</a></li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
