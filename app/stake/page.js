'use client'
import LoginForm from "@/components/forms/Textbox";
import PresaleStepsTimeline from "@/components/PresaleTimeline";
import { useWalletStore } from "@/store/walletStore";
import Link from "next/link";
import { useEffect, useState } from "react";
import Staking from "./d";
import StakeAbi from "@/lib/abi/StakeAbi";
import { ethers } from "ethers";
// import { useRouter } from "next/navigation";
// import GlowingH1 from "./Glowtext";

const PreSale = () => {


  const {callTransactionFunction, callReadOnlyFunction, connectWallet, disconnectWallet, walletAddress} = useWalletStore()
  const [currentReward, setcurrentReward] = useState()
  const [sakeAmount, setstakeAmount] = useState()
  const [period, setperiod] = useState()

  useEffect(()=>{
    if (!walletAddress) return;

    const fetch = async ()=>{
      console.log("CRITICAL DEBUG: The STAKING contract address being used is:", process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS);
      
      try {
        // Direct Alchemy test
        const alchemyProvider = new ethers.JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/q08TcDVNjeoVqQ0yXs4if");
        const alchemyContract = new ethers.Contract(process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, StakeAbi, alchemyProvider);
        const alchemyResult = await alchemyContract.getCurrentReward(walletAddress);
        console.log("🔥 ALCHEMY RPC SUCCESS! Result:", alchemyResult);
      } catch (err) {
        console.error("🔥 ALCHEMY RPC FAILED!", err);
      }

      const currentReward = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'getCurrentReward', walletAddress);
      const stakeAmount = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'stakedAmount', walletAddress);
      const period = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'stakingPeriods', walletAddress);
      console.log({currentReward, stakeAmount, period, walletAddress});
      setcurrentReward(currentReward)
      setstakeAmount(stakeAmount)
      setperiod( period)
      
    }
    fetch()
    console.log({sakeAmount})
  },[walletAddress])
  

 
  return (
    <div className="bg-[#F8F9FA] dark:bg-slate-950 min-h-screen pt-32 pb-20 transition-colors">
      <section className="lg:flex max-w-6xl mx-auto items-start justify-between gap-12 px-6">
        {/* Heading */}
        <div className="lg:w-1/2 space-y-6">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-tight">
            RBO - Stake <br/>
            <span className="text-indigo-600 dark:text-indigo-400 italic">Your Tokens.</span>
          </h1>

          <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">
            Secure your future by staking your tokens in our platform. Choose your staking plan and earn rewards based on your commitment!
          </p>

          {/* Token Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
              <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                100M+
              </h3>
              <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Total Stake</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-slate-900 dark:text-white">
              <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">20%</h3>
              <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-wider">Reward Rate</p>
            </div>
          </div>

          <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              By staking, you are locking your tokens into our platform and earning rewards based on your selected plan duration. Make sure to check your rewards after the staking period ends.
            </p>
          </div>
        </div>

        <div className="lg:w-1/2 mt-12 lg:mt-0 w-full">
          <Staking/>
        </div>
      </section>
    </div>
  );
};

export default PreSale;
