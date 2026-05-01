"use client";
import { useEffect, useState } from "react";
import { useWalletStore } from "@/store/walletStore";
import ERC20abi from "@/lib/abi/Ecr20ABI";

const AirDrop = () => {
  const { walletAddress, connectWallet } = useWalletStore();
  const [taskCompletion, setTaskCompletion] = useState({
    twitter: false,
    facebook: false,
    instagram: false,
    telegram: false,
    youtube: false,
  });

  // Fetch task status for the connected wallet address
  useEffect(() => {
    if (walletAddress) {
      fetch(`/api/airdrop?walletAddress=${walletAddress}`)
        .then((response) => response.json())
        .then((data) => {
          if (data.tasks) {
            setTaskCompletion(data.tasks);
          }
        })
        .catch((error) => console.error("Error fetching tasks:", error));
    }
  }, [walletAddress]);

  // Function to handle task completion
  const handleTaskClick = async (task, url) => {
    if(!walletAddress){
      handleConnect()
    }

    if (!taskCompletion[task]) {
      // Open the link in a new tab
      window.open(url, "_blank");

      // Mark the task as completed
      const updatedTasks = { ...taskCompletion, [task]: true };
      setTaskCompletion(updatedTasks);

      // Send the updated task status to the backend
      await fetch('/api/airdrop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress, tasks: updatedTasks }),
      });
    }
  };

  const handleConnect = () => {
    connectWallet(ERC20abi, process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS);
  };
  return (
    <div className="bg-[#F8F9FA] dark:bg-slate-950 min-h-screen pt-32 pb-20 transition-colors">
      <section className="lg:flex max-w-6xl mx-auto items-start justify-between gap-12 px-6">
        {/* Heading */}
        <div className="lg:w-1/2 space-y-6">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-tight">
            RBO - Claim <br/>
            <span className="text-indigo-600 dark:text-indigo-400 italic">Your Airdrop.</span>
          </h1>

          <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">
            Rabbito is a blockchain platform designed for changemakers, innovators, and visionaries. Complete the tasks below to claim your free tokens.
          </p>

          <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              By participating, you help build and scale our ecosystem for the future. Make sure to complete all tasks before claiming.
            </p>
          </div>
        </div>

        <div className="lg:w-1/2 mt-12 lg:mt-0 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl shadow-sm text-slate-900 dark:text-white transition-colors">
          <div className="max-w-xl mx-auto space-y-6">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Social Media Tasks</h2>
            {/* Social Media Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Twitter Card */}
              <div
                onClick={() =>
                  handleTaskClick("twitter", "https://twitter.com/YourHandle")
                }
                className={`p-4 rounded-xl border cursor-pointer flex flex-col items-center justify-center transition-all ${
                  taskCompletion.twitter
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 pointer-events-none opacity-50"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <img
                  src="/images/t.png"
                  alt="Twitter"
                  className="w-12 h-12 object-contain"
                />
                <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">Twitter</span>
                {taskCompletion.twitter && (
                  <span className="text-green-500 text-xs font-bold mt-1">Done</span>
                )}
              </div>

              {/* Facebook Card */}
              <div
                onClick={() =>
                  handleTaskClick(
                    "facebook",
                    "https://facebook.com/YourFacebook"
                  )
                }
                className={`p-4 rounded-xl border cursor-pointer flex flex-col items-center justify-center transition-all ${
                  taskCompletion.facebook
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 pointer-events-none opacity-50"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <img
                  src="/images/f.png"
                  alt="Facebook"
                  className="w-12 h-12 object-contain"
                />
                <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">Facebook</span>
                {taskCompletion.facebook && (
                  <span className="text-green-500 text-xs font-bold mt-1">Done</span>
                )}
              </div>

              {/* Instagram Card */}
              <div
                onClick={() =>
                  handleTaskClick(
                    "instagram",
                    "https://instagram.com/YourInstagram"
                  )
                }
                className={`p-4 rounded-xl border cursor-pointer flex flex-col items-center justify-center transition-all ${
                  taskCompletion.instagram
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 pointer-events-none opacity-50"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <img
                  src="/images/i.png"
                  alt="Instagram"
                  className="w-12 h-12 object-contain"
                />
                <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">Instagram</span>
                {taskCompletion.instagram && (
                  <span className="text-green-500 text-xs font-bold mt-1">Done</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Telegram Card */}
              <div
                onClick={() =>
                  handleTaskClick("telegram", "https://t.me/YourTelegramGroup")
                }
                className={`p-4 rounded-xl border cursor-pointer flex flex-col items-center justify-center transition-all ${
                  taskCompletion.telegram
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 pointer-events-none opacity-50"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <img
                  src="/images/te.png"
                  alt="Telegram"
                  className="w-12 h-12 object-contain"
                />
                <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">Telegram</span>
                {taskCompletion.telegram && (
                  <span className="text-green-500 text-xs font-bold mt-1">Done</span>
                )}
              </div>

              {/* YouTube Card */}
              <div
                onClick={() =>
                  handleTaskClick("youtube", "https://youtube.com/YourYouTube")
                }
                className={`p-4 rounded-xl border cursor-pointer flex flex-col items-center justify-center transition-all ${
                  taskCompletion.youtube
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 pointer-events-none opacity-50"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <img
                  src="/images/y.png"
                  alt="YouTube"
                  className="w-12 h-12 object-contain"
                />
                <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">YouTube</span>
                {taskCompletion.youtube && (
                  <span className="text-green-500 text-xs font-bold mt-1">Done</span>
                )}
              </div>

              {/* Discord Card */}
              <div
                onClick={() =>
                  handleTaskClick("youtube", "https://discord.com/YourYouTube")
                }
                className={`p-4 rounded-xl border cursor-pointer flex flex-col items-center justify-center transition-all ${
                  taskCompletion.youtube
                    ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 pointer-events-none opacity-50"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <img
                  src="/images/d.png"
                  alt="Discord"
                  className="w-12 h-12 object-contain"
                />
                <span className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">Discord</span>
                {taskCompletion.youtube && (
                  <span className="text-green-500 text-xs font-bold mt-1">Done</span>
                )}
              </div>
            </div>

            {/* Claim Airdrop Button */}
            <div className="mt-6">
              <button
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 px-6 rounded-xl text-base font-bold tracking-tight shadow-lg shadow-indigo-500/20 transition-all"
                onClick={
                  walletAddress
                    ? () => alert("All tasks have been completed!")
                    : handleConnect
                }
              >
                {walletAddress ? "Claim Airdrop" : "Connect Wallet"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AirDrop;
