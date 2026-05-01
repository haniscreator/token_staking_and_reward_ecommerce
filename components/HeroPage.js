import Link from "next/link";
import { useRouter } from "next/navigation";
import GlowingH1 from "./Glowtext";
import { useWalletStore } from "@/store/walletStore";
import ERC20abi from "@/lib/abi/Ecr20ABI";

const HeroPage = () => {
  const router = useRouter();
  const {connectWallet, walletAddress,disconnectWallet} = useWalletStore()


  const handleClick = () => {
    router.push("/presale");
  }

  const handleConnect = () => {
    connectWallet(ERC20abi, process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS)
  }

  const handleDisconnect = () => {
    disconnectWallet()
  }


  return (
    <div className="bg-[#F8F9FA] dark:bg-slate-950 transition-colors">
      <section className="flex flex-col items-center justify-center py-24 min-h-screen relative overflow-hidden">
        {/* Heading */}
        <div className="text-center px-4 md:px-12">
          <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
            {/* Heading */}
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-tight">
              A better world for <br/>
              <span className="text-indigo-600 dark:text-indigo-400 italic">everyone.</span>
            </h1>

            {/* Subheading */}
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-medium">
              Rabbito is a blockchain platform designed for changemakers,
              innovators, and visionaries, offering the tools needed to unlock
              opportunities for the many, not just the few.
            </p>

            {/* Token Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-3xl mx-auto">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
                <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  100M+
                </h3>
                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Total Supply</p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
                <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  $0.10
                </h3>
                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Presale Price</p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
                <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">25%</h3>
                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Presale Bonus</p>
              </div>
            </div>

            {/* Call-to-Action Button */}
            <div className="space-x-4 mt-8 flex justify-center gap-4">
              <button onClick={handleClick} className="bg-indigo-600 text-white py-3.5 px-8 rounded-xl font-bold tracking-tight shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all">
                Join Presale
              </button>
              <button onClick={walletAddress? handleDisconnect :handleConnect} className="border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-bold py-3.5 px-8 rounded-xl tracking-tight shadow-sm hover:bg-slate-50 dark:hover:bg-slate-900 transition-all">
                {walletAddress? `0x...${walletAddress.slice(35)}`:"Connect Wallet"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroPage;
