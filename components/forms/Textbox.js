'use client'
import Presaleabi from '@/lib/abi/PresaleAbi';
import { useWalletStore } from '@/store/walletStore';
import { Loader } from 'lucide-react';
import React, { useState } from 'react';

const LoginForm = ({amountInEther, setAmountInEther, amountInRBO, setAmountInRBO}) => {
  
  const {sendEtherToContract} =useWalletStore()
  const [error, setError] = useState()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async(e) => {
    setIsLoading(true)
    e.preventDefault();
    if(amountInEther < 0.01){
      setError('Minimum buy is 0.01 ETH')
      return
    }
    const tx = await sendEtherToContract(process.env.NEXT_PUBLIC_PRESALE_CONTRACT_ADDRESS, Presaleabi, "buyTokens", amountInEther)
    console.log('Password:', tx);
    setError('')
    setIsLoading(false) 
  };

  const handleOnchangeInEther = (e) => {  
    
    setAmountInEther(e.target.value)
    if(e.target.value >= 0.01){
      setError('')
    }
    setAmountInRBO(e.target.value *10000)
    }

  const handleOnchangeInRBO = (e) => { 
    setAmountInEther(e.target.value/10000)
    setAmountInRBO(e.target.value)
    if(e.target.value >= 100){
      setError('')
    }
  }
  

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-sm text-slate-900 dark:text-white transition-colors">
      <div className="w-full space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Participate in Presale</h2>
          <span className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold px-3 py-1 text-xs rounded-full uppercase tracking-wider">In Progress</span>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="amountInEther" className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">
              ETH Amount
            </label>
            <input
              type="number"
              id="amountInEther"
              value={amountInEther}
              onChange={handleOnchangeInEther}
              className="bg-[#F8F9FA] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-slate-900 dark:text-white w-full font-medium text-lg outline-none focus:border-indigo-500 transition-all"
              placeholder="00.00 ETH"
              required
            />
          </div>

          <div>
            <label htmlFor="amountInRBO" className="block text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">
              RBO Tokens Recieved
            </label>
            <input
              type="number"
              id="amountInRBO"
              value={amountInRBO}
              onChange={handleOnchangeInRBO}
              className="bg-[#F8F9FA] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-slate-900 dark:text-white w-full font-medium text-lg outline-none focus:border-indigo-500 transition-all"
              placeholder="00.00 RBO"
              required
            />
            {error && <span className='text-sm text-red-500 font-bold block mt-2'>{error}</span>}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-6 rounded-xl text-base font-bold tracking-tight shadow-lg shadow-indigo-500/20 transition-all mt-6"
          >
             {isLoading ? (
            <Loader className="text-white dark:text-white animate-spin mx-auto" size={24} />
          ) : (
            'Contribute now'
          )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginForm;
