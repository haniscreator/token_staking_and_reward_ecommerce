'use client'
import { useState, useEffect } from "react";
import Link from "next/link";
import { useWalletStore } from "@/store/walletStore";
import ERC20abi from "@/lib/abi/Ecr20ABI";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { connectWallet, walletAddress, disconnectWallet } = useWalletStore();

  const handleConnect = () => {
    connectWallet(ERC20abi, process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS);
  };

  const handleDisconnect = () => {
    disconnectWallet();
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header 
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled 
          ? "py-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800" 
          : "py-6 bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <img src="/images/004.png" alt="RBO" className="h-10 w-12 group-hover:scale-110 transition-transform" />
          <span className="text-2xl font-black tracking-tighter text-slate-900 dark:text-white">RBO</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-10">
          <ul className="flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-slate-400">
            <li><Link href="/presale" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Presale</Link></li>
            <li><Link href="/airdrop" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Airdrop</Link></li>
            <li><Link href="/stake" className="hover:text-indigo-600 dark:hover:text-white transition-colors">Stake & Earn</Link></li>
            <li><Link href="/store" className="text-indigo-600 dark:text-indigo-400">Store</Link></li>
          </ul>
          
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
          
          <button 
            onClick={() => document.documentElement.classList.toggle('dark')}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors group"
          >
            <svg className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>
          <button 
            onClick={walletAddress ? handleDisconnect : handleConnect} 
            className="hidden md:inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold text-sm transition-colors shadow-sm"
          >
            {walletAddress ? `0x...${walletAddress.slice(-4)}` : "Connect Wallet"}
          </button>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-slate-900 dark:text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16m-7 6h7"} />
          </svg>
        </button>
      </nav>

      {/* Mobile Menu */}
      <div className={`md:hidden absolute top-full left-0 w-full bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-all duration-300 ${isMobileMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none"}`}>
        <ul className="p-6 space-y-4 font-semibold">
          <li><Link href="/presale" onClick={() => setIsMobileMenuOpen(false)}>Presale</Link></li>
          <li><Link href="/airdrop" onClick={() => setIsMobileMenuOpen(false)}>Airdrop</Link></li>
          <li><Link href="/stake" onClick={() => setIsMobileMenuOpen(false)}>Stake & Earn</Link></li>
          <li><Link href="/store" className="text-indigo-600" onClick={() => setIsMobileMenuOpen(false)}>Store</Link></li>
          <li>
            <button 
              onClick={() => {
                walletAddress ? handleDisconnect() : handleConnect();
                setIsMobileMenuOpen(false);
              }} 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold text-sm transition-colors mt-2"
            >
              {walletAddress ? `Disconnect (0x...${walletAddress.slice(-4)})` : "Connect Wallet"}
            </button>
          </li>
        </ul>
      </div>
    </header>
  );
};

export default Navbar;