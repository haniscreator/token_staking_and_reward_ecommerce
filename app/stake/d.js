'use client'
import { useEffect, useState } from 'react';
import Link from "next/link";
import { useWalletStore } from '@/store/walletStore';
import StakeAbi from '@/lib/abi/StakeAbi';
import ERC20abi from '@/lib/abi/Ecr20ABI';
import { ethers } from 'ethers';

const Staking = () => {
  const [stakeAmount, setStakeAmount] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('OneMonth');  // Default staking plan
  const [error, setError] = useState(false);
  const [errors, setErrors] = useState(false);
  const [liveStaked, setLiveStaked] = useState(null);
  const [liveReward, setLiveReward] = useState(null);
  const {callTransactionFunction, callReadOnlyFunction, connectWallet, disconnectWallet, walletAddress} = useWalletStore()
  

  useEffect(() => {
    if (!walletAddress) {
      setLiveStaked(null);
      setLiveReward(null);
      return;
    }
    const fetchLiveStats = async () => {
      try {
        const stakedRaw = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'stakedAmount', walletAddress);
        const rewardRaw = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'getCurrentReward', walletAddress);
        if (stakedRaw !== undefined) {
          setLiveStaked(ethers.formatUnits(stakedRaw, 18));
        }
        if (rewardRaw !== undefined) {
          setLiveReward(ethers.formatUnits(rewardRaw, 18));
        }
      } catch (err) {
        console.error("Error fetching live stats:", err);
      }
    };
    fetchLiveStats();
  }, [walletAddress]);

  const handleStakeAmount= async(e)=>{
    setStakeAmount(e.target.value)
    if(e.target.value >0){
        setError(false);
    }

  }

  // Handle staking form submission
  const handleStake = async () => {
    if (!walletAddress) {
      setError("Please connect your wallet first.");
      return;
    }
    if (!stakeAmount || stakeAmount <= 0) {
      setError("Please enter a valid stake amount.");
      return;
    }
    
    
  
    // Map selectedPlan to the correct enum value for StakingPeriod
    let period;
    if (selectedPlan === "OneMonth") {
      period = 0; // StakingPeriod.OneMonth
    } else if (selectedPlan === "ThreeMonths") {
      period = 1; // StakingPeriod.ThreeMonths
    } else if (selectedPlan === "SixMonths") {
      period = 2; // StakingPeriod.SixMonths
    } else {
      setErrors("Invalid staking period selected.");
      return;
    }
  
    const parsedAmount = ethers.parseEther(stakeAmount);
    console.log(process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, StakeAbi, 'stake', parsedAmount.toString(), period);
    await handleApprove();
    
    const tx = await callTransactionFunction(process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, StakeAbi, 'stake', parsedAmount, period);
    console.log({ tx });
  };
  

  const handleApprove = async()=>{
    const parsedAmount = ethers.parseEther(stakeAmount);
    const tx = await callTransactionFunction(process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS, ERC20abi, 'approve', process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, parsedAmount);
    // console.log({ tx });

  }

  const handleEarly = async()=>{
    const tx = await callTransactionFunction(process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, StakeAbi, 'earlyUnstake');
    console.log({ tx });

  }

  const handleConnect = async() => {
    connectWallet(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS)
    const currentReward = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'getCurrentReward', walletAddress);
    const stakeAmount = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'stakedAmount', walletAddress);
    const period = await callReadOnlyFunction(StakeAbi, process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS, 'stakingPeriods', walletAddress);
    console.log({currentReward, stakeAmount, period, walletAddress});

  }

  // useEffect(()=>{
  //   const loadwalletbalance = async()=>{
  //     const prebalance = await callTransactionFunction(process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS, ERC20abi, 'balanceOf', walletAddress);
 
  //     // const prebalance = await callReadOnlyFunction(ERC20abi, process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS, 'balanceOf', '0x91945BC2Fd5553134Ac76CAD1B164a8E989B3394')
  // console.log({"xxxxxxxxxxxxxxx":prebalance})
  //   }
  //   loadwalletbalance()
  // },[])

  const handleDisconnect = () => {
    disconnectWallet()
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-sm text-slate-900 dark:text-white transition-colors">
      <div className="max-w-xl mx-auto space-y-6">

        {liveStaked !== null && (
          <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-800 p-5 rounded-2xl flex justify-between items-center text-sm font-bold gap-4 transition-all">
            <div>
              <span className="text-slate-400 uppercase tracking-wider block text-xs">Your Staked Balance</span>
              <span className="text-indigo-600 dark:text-indigo-400 text-lg font-black">{parseFloat(liveStaked).toLocaleString()} RBO</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 uppercase tracking-wider block text-xs">Pending Reward</span>
              <span className="text-indigo-600 dark:text-indigo-400 text-lg font-black">{parseFloat(liveReward).toLocaleString()} RBO</span>
            </div>
          </div>
        )}
        
        {/* Staking Amount Input */}
        <div>
          <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Amount to Stake</label>
          <input
            type="number"
            value={stakeAmount}
            onChange={handleStakeAmount}
            placeholder="e.g. 600"
            className="bg-[#F8F9FA] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-slate-900 dark:text-white w-full font-medium text-lg outline-none focus:border-indigo-500 transition-all"
          />
          {error && <span className='text-sm text-red-500 font-bold block mt-2'>{error}</span>}
        </div>

        {/* Staking Plans */}
        <div>
          <label className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Select Duration</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 30 Days Plan */}
            <div
              onClick={() => setSelectedPlan('OneMonth')}
              className={`p-4 rounded-xl border cursor-pointer text-center transition-all ${selectedPlan === 'OneMonth' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
            >
              <h3 className="text-xl font-black">30 Days</h3>
              <p className="text-xs font-semibold text-slate-400 mt-1 uppercase">10% APY</p>
            </div>

            {/* 90 Days Plan */}
            <div
              onClick={() => setSelectedPlan('ThreeMonths')}
              className={`p-4 rounded-xl border cursor-pointer text-center transition-all ${selectedPlan === 'ThreeMonths' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
            >
              <h3 className="text-xl font-black">90 Days</h3>
              <p className="text-xs font-semibold text-slate-400 mt-1 uppercase">20% APY</p>
            </div>

            {/* 180 Days Plan */}
            <div
              onClick={() => setSelectedPlan('SixMonths')}
              className={`p-4 rounded-xl border cursor-pointer text-center transition-all ${selectedPlan === 'SixMonths' ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
            >
              <h3 className="text-xl font-black">180 Days</h3>
              <p className="text-xs font-semibold text-slate-400 mt-1 uppercase">35% APY</p>
            </div>
          </div>
          {errors && <span className='text-sm text-red-500 font-bold block mt-2'>{errors}</span>}
        </div>

        {/* Wallet Connect Button */}
        <div>
          <button
            onClick={walletAddress ? handleDisconnect : handleConnect}
            className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 py-3.5 px-6 rounded-xl text-base font-bold tracking-tight shadow-sm transition-all"
          >
            {walletAddress ? `Disconnect (${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)})` : 'Connect Wallet'}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handleEarly}
            className="w-1/2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 py-3.5 px-6 rounded-xl text-base font-bold tracking-tight shadow-sm transition-all"
          >
            Unstake
          </button>
          <button
            onClick={handleStake}
            className="w-1/2 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-6 rounded-xl text-base font-bold tracking-tight shadow-lg shadow-indigo-500/20 transition-all"
          >
            Stake
          </button>
        </div>

      </div>
    </div>
  );
};

export default Staking;
