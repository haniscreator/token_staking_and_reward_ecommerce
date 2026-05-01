'use client'
import { useWalletStore } from "@/store/walletStore";
import { useEffect, useState } from "react";
import Erc20ABI from "@/lib/abi/Ecr20ABI";
import { ethers } from "ethers";

const OWNER_ADDRESS = "0xc524D80468F79C355f931f4921897E20c533E28a";
const BACKEND_URL = "http://127.0.0.1:5001/api/ecommerce";

const Store = () => {
  const { callTransactionFunction, walletAddress } = useWalletStore();
  const [products, setProducts] = useState([]);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchProducts();
  }, [walletAddress]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `${BACKEND_URL}/products`;
      if (walletAddress) url += `?walletAddress=${walletAddress}`;
      const res = await fetch(url);
      const data = await res.json();
      setProducts(data.products || []); // Restore all products
      setHasDiscount(data.hasDiscount || false);
    } catch (err) {
      console.error("Failed to fetch products", err);
    }
    setLoading(false);
  };

  const handleBuy = async (product) => {
    if (!walletAddress) {
      setMessage("Please connect your wallet first.");
      return;
    }
    try {
      setMessage(`Initiating purchase for ${product.name}...`);
      const orderRes = await fetch(`${BACKEND_URL}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userAddress: walletAddress,
          productId: product._id,
          pricePaid: product.price
        })
      });
      const orderData = await orderRes.json();
      if (!orderData._id) throw new Error("Failed to create order");

      const amountInWei = ethers.parseUnits(product.price.toString(), 18);
      setMessage("Please confirm the transaction in MetaMask...");
      
      const txResult = await callTransactionFunction(
        process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS, 
        Erc20ABI, 
        'transfer', 
        OWNER_ADDRESS, 
        amountInWei
      );

      if (!txResult || txResult.success === false) {
        setMessage("Transaction was cancelled or rejected.");
        return;
      }
      const txHash = txResult.msg?.hash || (typeof txResult.msg === 'string' ? txResult.msg : '');
      setMessage(`Transaction sent! Hash: ${txHash ? txHash.slice(0, 10) : ''}... Confirming on blockchain...`);

      if (txResult.msg && typeof txResult.msg.wait === 'function') {
        try {
          await txResult.msg.wait();
        } catch (e) {
          console.error("Wait error:", e.message);
        }
      }
      setMessage("Transaction confirmed! Verifying payment...");

      const verifyRes = await fetch(`${BACKEND_URL}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: orderData._id, txHash: txHash })
      });
      const verifyData = await verifyRes.json();
      
      if (verifyData.success) {
        setMessage(`Success! You have purchased ${product.name}.`);
      } else {
        setMessage("Payment verification failed.");
      }
    } catch (err) {
      // Don't use console.error to prevent Next.js from throwing a dev overlay
      console.log(err);
      setMessage(`Error: ${err.message}`);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-slate-950 pt-32 pb-20 transition-colors">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-slate-900 dark:text-white mb-6 leading-tight">
            A place to display your <br/>
            <span className="text-indigo-600 dark:text-indigo-400 italic">masterpiece.</span>
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl font-medium">
            Exclusive collectibles for the RBO community. <br className="hidden md:block" />
            Stakers unlock the 20% VIP discount automatically.
          </p>

          {/* Status Badges */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {walletAddress && hasDiscount ? (
              <div className="bg-indigo-600 text-white px-6 py-2 rounded-full font-bold text-sm tracking-tight flex items-center gap-2 shadow-xl shadow-indigo-500/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                VIP STATUS ACTIVE
              </div>
            ) : (
              <div className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-6 py-2 rounded-full font-bold text-sm tracking-tight">
                Stake &gt; 500 RBO for VIP Price
              </div>
            )}
          </div>
          
          {message && (
            <div className="mt-8 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-indigo-600 dark:text-indigo-400 font-bold text-sm">
              {message}
            </div>
          )}
        </div>

        {/* Product Grid - 3 Products */}
        {loading ? (
          <div className="flex flex-col items-center gap-4 py-20">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-bold text-slate-400">Curating the gallery...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {products.map((product) => (
              <div 
                key={product._id} 
                className="group relative bg-white dark:bg-slate-900 rounded-[2.5rem] p-4 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 transition-all duration-500 hover:-translate-y-4 flex flex-col h-full"
              >
                <div className="relative overflow-hidden rounded-[2rem] aspect-square mb-8">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                
                <div className="px-4 pb-4 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                      {product.name}
                    </h3>
                  </div>
                  
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 leading-relaxed flex-grow">
                    {product.description}
                  </p>
                  
                  {product.discountApplied && (
                    <p className="text-xs font-bold text-slate-400 mb-1">
                      VIP Discount: <span className="line-through">{product.originalPrice} RBO</span>
                    </p>
                  )}
                  <button 
                    onClick={() => handleBuy(product)}
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-5 rounded-2xl font-black text-sm tracking-widest uppercase transition-all hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white dark:hover:text-white shadow-xl shadow-slate-900/10 mt-auto flex items-center justify-center gap-2"
                  >
                    <span>Buy for {product.price} RBO</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Store;
