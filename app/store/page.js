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
      if (walletAddress) {
        url += `?walletAddress=${walletAddress}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setProducts(data.products || []);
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
      
      // 1. Create Pending Order on Backend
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

      // 2. Execute Transfer via Metamask
      const amountInWei = ethers.parseUnits(product.price.toString(), 18);
      setMessage("Please confirm the transaction in MetaMask...");
      
      const tx = await callTransactionFunction(
        process.env.NEXT_PUBLIC_ERC20_CONTRACT_ADDRESS, 
        Erc20ABI, 
        'transfer', 
        OWNER_ADDRESS, 
        amountInWei
      );

      if (!tx || !tx.hash) throw new Error("Transaction failed or was rejected");
      setMessage(`Transaction sent! Hash: ${tx.hash}. Verifying...`);

      // 3. Verify on Backend
      const verifyRes = await fetch(`${BACKEND_URL}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: orderData._id,
          txHash: tx.hash
        })
      });
      const verifyData = await verifyRes.json();
      
      if (verifyData.success) {
        setMessage(`Success! You have purchased ${product.name}.`);
      } else {
        setMessage("Payment verification failed.");
      }

    } catch (err) {
      console.error(err);
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div className="bg-gradient-to-r from-gray-900 to-indigo-900 min-h-screen py-24 text-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">Web3 Swag Store</h1>
          <p className="text-xl text-gray-300">
            Pay with your RBO tokens directly. Stakers with &gt; 500 RBO get 20% off automatically!
          </p>
          
          {mounted && walletAddress && hasDiscount && (
            <div className="mt-6 inline-block bg-green-500/20 border border-green-500 text-green-400 px-6 py-3 rounded-xl font-bold text-lg animate-pulse">
              🎉 VIP STATUS ACTIVE: 20% Discount Applied!
            </div>
          )}
          {mounted && walletAddress && !hasDiscount && (
            <div className="mt-6 inline-block bg-blue-500/20 border border-blue-500 text-blue-400 px-6 py-3 rounded-xl">
              Stake &gt; 500 RBO to unlock the 20% VIP discount.
            </div>
          )}
          {message && (
            <div className="mt-6 p-4 bg-gray-800 rounded-lg text-yellow-400 border border-yellow-500/30">
              {message}
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-center text-2xl">Loading products...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product._id} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:border-indigo-500/50 transition-all">
                <img src={product.image} alt={product.name} className="w-full h-64 object-cover rounded-xl mb-6" />
                <h3 className="text-2xl font-bold mb-2">{product.name}</h3>
                <p className="text-gray-400 mb-6 h-12">{product.description}</p>
                
                <div className="flex items-center justify-between mb-6">
                  <div>
                    {product.discountApplied ? (
                      <div className="flex flex-col">
                        <span className="text-gray-500 line-through text-sm">{product.originalPrice} RBO</span>
                        <span className="text-3xl font-bold text-green-400">{product.price} RBO</span>
                      </div>
                    ) : (
                      <span className="text-3xl font-bold text-yellow-400">{product.price} RBO</span>
                    )}
                  </div>
                </div>

                <button 
                  onClick={() => handleBuy(product)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition-colors"
                >
                  Buy with RBO
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Store;
