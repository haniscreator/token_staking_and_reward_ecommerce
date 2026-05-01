'use client'
import LoginForm from "@/components/forms/Textbox";
import PresaleStepsTimeline from "@/components/PresaleTimeline";
import { useWalletStore } from "@/store/walletStore";
import Link from "next/link";
import { useState } from "react";
// import { useRouter } from "next/navigation";
// import GlowingH1 from "./Glowtext";

const PreSale = () => {


  const [amountInEther, setAmountInEther] = useState('');
  const [amountInRBO, setAmountInRBO] = useState('')

 
  return (
    <div className="bg-[#F8F9FA] dark:bg-slate-950 min-h-screen pt-32 pb-20 transition-colors">
      <section className="lg:flex max-w-6xl mx-auto items-start justify-between gap-12 px-6">
        {/* Heading */}
        <div className="lg:w-1/2 space-y-6">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-tight">
            RBO - Be an <br/>
            <span className="text-indigo-600 dark:text-indigo-400 italic">early bird.</span>
          </h1>

          <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">
            Rabbito is a blockchain platform designed for changemakers, innovators, and visionaries, offering the tools needed to unlock opportunities for the many, not just the few.
          </p>

          {/* Token Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
              <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                100M+
              </h3>
              <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Total Supply</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
              <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">$0.001</h3>
              <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Presale Price</p>
            </div>
          </div>

          <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <PresaleStepsTimeline />
          </div>
        </div>

        <div className="lg:w-1/2 mt-12 lg:mt-0 w-full">
          <LoginForm amountInEther={amountInEther} setAmountInEther={setAmountInEther} amountInRBO={amountInRBO} setAmountInRBO={setAmountInRBO}/>
        </div>
      </section>
    </div>
  );
};

export default PreSale;
