"use client";
// import CONTRACT_ABI from '@/lib/abi';
import { create } from "zustand";
import Web3Modal from "web3modal";
import { ethers } from "ethers";
import { handleError } from "@/lib/handleCustomErr";

// Helper to safely get the MetaMask provider and bypass Trust Wallet/Web3Modal
const getMetaMaskProvider = async () => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No crypto wallet found. Please install MetaMask.");
  }
  
  let provider = null;
  // Handle EIP-6963 (Multiple injected providers like MetaMask + Trust)
  if (window.ethereum.providers?.length) {
    provider = window.ethereum.providers.find(
      (p) => p.isMetaMask && !p.isTrust && !p.isTrustWallet
    );
  } else {
    provider = window.ethereum;
  }

  if (!provider) {
    throw new Error("MetaMask not found. If you have Trust Wallet, please disable it temporarily.");
  }

  // Force MetaMask to ask which account to connect (Perfect for switching between Customer 1 and Customer 2)
  await provider.request({
    method: "wallet_requestPermissions",
    params: [{ eth_accounts: {} }],
  });

  // Automatically force switch to Sepolia Testnet (Chain ID: 11155111 or 0xaa36a7 in hex)
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0xaa36a7" }],
    });
  } catch (switchError) {
    if (switchError.code === 4902) {
      try {
        await provider.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: "0xaa36a7",
              chainName: "Sepolia Test Network",
              rpcUrls: ["https://rpc2.sepolia.org"],
              nativeCurrency: {
                name: "SepoliaETH",
                symbol: "SepoliaETH",
                decimals: 18,
              },
              blockExplorerUrls: ["https://sepolia.etherscan.io"],
            },
          ],
        });
      } catch (addError) {
        console.error("Failed to add Sepolia chain:", addError);
      }
    } else {
      console.error("Failed to switch to Sepolia network:", switchError);
    }
  }

  return new ethers.BrowserProvider(provider);
};


export const useWalletStore = create((set, get) => {
  // Try to load wallet address and contract from localStorage
  const Walletandcontacts = () => {
    let swalletAddress = null;
    let scontractAddress = null;
  
    if (typeof window !== "undefined") {
      swalletAddress = localStorage.getItem('walletAddress');
      scontractAddress = localStorage.getItem('contractAddress');
    }
  
    // Return the values as an object
    return { swalletAddress, scontractAddress };
  }

  // Initial state with persisted values (if any)
  return {
    provider: null,
    storeErr: null,
    contract: Walletandcontacts()[1]|| null,
    walletAddress: Walletandcontacts()[0]|| null,
    // _CONTRACT_ABI: CONTRACT_ABI,
    CONTRACT_ADDRESS:
      process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "",

    set: (newErr) => set({ storeErr: newErr }),
    setContract: (newContract) => set({ contract: newContract }),
    setProvider: (newProvider) => set({ provider: newProvider }),
    setWalletAddress: (newAddress) => set({ walletAddress: newAddress }),

    connectWallet: async (CONTRACT_ABI, NEXT_PUBLIC_CONTRACT_ADDRESS) => {
      set({ storeErr: null });

      // console.log('abi...',CONTRACT_ABI );
      const { walletAddress, contract } = get();

      // If wallet is already connected, no need to reconnect
      if (walletAddress) {
        console.log("Wallet already connected:", walletAddress);
        return; // Exit early if the wallet is already connected
      }

      try {
        if (!NEXT_PUBLIC_CONTRACT_ADDRESS) {
          throw new Error("Contract address is not defined.");
        }

        // Bypass Web3Modal and connect directly to MetaMask
        const web3Provider = await getMetaMaskProvider();
        const signer = await web3Provider.getSigner();
        const address = await signer.getAddress();

        // Update store with provider and wallet address
        set({ provider: web3Provider, walletAddress: address });

        // Create contract instance with signer
        const newContract = new ethers.Contract(
          NEXT_PUBLIC_CONTRACT_ADDRESS,
          CONTRACT_ABI, // Ensure you have the correct ABI
          signer
        );

        // Update contract state
        set({ contract: newContract });

        // Ensure contract state is set
        const updatedContract = get().contract;

        if (updatedContract) {
          console.log("Successfully connected to contract:", updatedContract);
        } else {
          console.error("Contract is not available after setting.");
        }

        // Save wallet and contract data to localStorage
        localStorage.setItem("walletAddress", address);
        localStorage.setItem(
          "contractAddress",
          process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
        );
      } catch (error) {
        console.error("Error connecting wallet:", error);
        set({ storeErr: error });
      }
    },

    // Function for calling a state-changing contract method (requires signer)
    callTransactionFunction: async (
      NEXT_PUBLIC_CONTRACT_ADDRESS,
      CONTRACT_ABI,
      methodName,
      ...params
    ) => {
      set({ storeErr: null });
      console.log({params: params});

      const { walletAddress } = get();

      // Check if walletAddress is available
      if (!walletAddress) {
        console.log("Wallet not connected. Connecting...");
        const { connectWallet } = get();
        await connectWallet(CONTRACT_ABI, NEXT_PUBLIC_CONTRACT_ADDRESS); // Automatically connect the wallet
      }

   
        // Bypass Web3Modal and connect directly to MetaMask
        const web3Provider = await getMetaMaskProvider();
        const signer = await web3Provider.getSigner();
        const address = await signer.getAddress();

        // Update store with provider and wallet address
        set({ provider: web3Provider, walletAddress: address });

        // Create contract instance with signer
        const newContract = new ethers.Contract(
          NEXT_PUBLIC_CONTRACT_ADDRESS,
          CONTRACT_ABI, // Ensure you have the correct ABI
          signer
        ); // Attempt to connect wallet and set contract
        // set({ contract: newContract }); // Ensure contract is available

      // Now that the contract is available, proceed with calling the function
      // const { contract: updatedContract } = get();
      localStorage.setItem("walletAddress", address);
        localStorage.setItem(
          "contractAddress",
          process.env.NEXT_PUBLIC_CONTRACT_ADDRESS
        );

      try {
        const tx = await newContract[methodName](...params);
        console.log(`Transaction sent: ${tx.hash}`);

        // Wait for the transaction to be mined
        // const receipt = await tx.wait();
        console.log(`Transaction mined: ${tx}`);


        return { success: true, msg: tx }; // Return the transaction receipt
      } catch (error) {
        const errorMessage = handleError(error);
        console.log("Error calling transaction function:", errorMessage);
        set({ storeErr: errorMessage });

        return { success: false, msg: errorMessage }; // Return the error message
      }
    },

    sendEtherToContract: async (
      NEXT_PUBLIC_CONTRACT_ADDRESS,
      CONTRACT_ABI,
      methodName,
      amountInEther,
      ...params
    ) => {
      set({ storeErr: null });

      // Check if contract is available and connect if necessary

      // Bypass Web3Modal and connect directly to MetaMask
      const web3Provider = await getMetaMaskProvider();
      const signer = await web3Provider.getSigner();
      const address = await signer.getAddress();

      // Update store with provider and wallet address
      set({ provider: web3Provider, walletAddress: address });

      // Create contract instance with signer
      const newContract = new ethers.Contract(
        NEXT_PUBLIC_CONTRACT_ADDRESS,
        CONTRACT_ABI, // Ensure you have the correct ABI
        signer
      );

      // Now that the contract is available, proceed with calling the function
      // const { contract: updatedContract } = get();

      try {
        // Convert Ether to Wei (since Ethereum works in Wei, not Ether)
        // const amountInWei = ethers.parseEther(amountInEther);

        const amountInWei = BigInt(parseFloat(amountInEther) * 10 ** 18); // Convert Ether to Wei
        console.log({ amountInWei });
        // Send Ether to the contract using the specified method and parameters
        const tx = await newContract[methodName](...params, {
          value: amountInWei, // Send Ether along with the method call
        });

        console.log(`Transaction sent: ${tx.hash}`);

        // Wait for the transaction to be mined
        const receipt = await tx.wait();
        console.log(`Transaction mined: ${receipt.transactionHash}`);

        return { success: true, msg: receipt, hash: tx.hash }; // Return the transaction receipt
      } catch (error) {
        const errorMessage = handleError(error);
        console.log(
          "Error calling contract method with Ether:",
          errorMessage
        );
        set({ storeErr: errorMessage });

        return { success: false, msg: errorMessage }; // Return the error message
      }
    },

    callReadOnlyFunction: async (
      CONTRACT_ABI,
      NEXT_PUBLIC_CONTRACT_ADDRESS,
      methodName,
      ...params
    ) => {
      set({ storeErr: null });

      const { provider } = get();
      let currentProvider = provider;
      
      if (!currentProvider) {
        currentProvider = await getMetaMaskProvider();
        set({ provider: currentProvider });
      }
      
      const network = await currentProvider.getNetwork();
      console.log("METAMASK NETWORK ID:", network.chainId);

      // IMPORTANT: Use currentProvider instead of signer for read-only calls
      // This prevents MetaMask from silently returning 0x if it attempts to simulate a transaction
      const targetContract = new ethers.Contract(
        NEXT_PUBLIC_CONTRACT_ADDRESS,
        CONTRACT_ABI,
        currentProvider
      );

      // Check if the method is available on the targetContract
      if (typeof targetContract[methodName] !== "function") {
        console.log(`Method ${methodName} is not available on the contract.`);
        set({
          storeErr: `Method ${methodName} is not available.`,
        });
        return;
      }

      try {
        const result = await targetContract[methodName](...params);
        console.log("Read-only function result:", result);
        return result;
      } catch (error) {
        console.error("Error calling read-only function:", error);
        set({ storeErr: error });
      }
    },

    // const { ethers } = require('ethers');

    callReadOnlyFunctionWithPrivateKey: async (
      CONTRACT_ABI,
      NEXT_PUBLIC_CONTRACT_ADDRESS,
      methodName,
      ...params
    ) => {
      set({ storeErr: null });

      try {
        console.log("Contract not available. Creating wallet instance...");

        const provider = new ethers.JsonRpcProvider(
          process.env.NEXT_PUBLIC_URL
        );
        console.log({ provider });

        const wallet = new ethers.Wallet(
          process.env.NEXT_PUBLIC_PRIVATE_KEY,
          provider
        );
        console.log("Wallet created:", wallet);

        const address = await wallet.getAddress();
        console.log("Wallet address:", address);

        const newContract = new ethers.Contract(
          NEXT_PUBLIC_CONTRACT_ADDRESS,
          CONTRACT_ABI,
          wallet
        );
        const result = await newContract[methodName](...params);
        console.log("Read-only function result:", result);
        return result;
      } catch (error) {
        console.error("Error calling read-only function:", error);
        set({ storeErr: error });
      }
    },
    // Disconnect wallet
    disconnectWallet: () => {
      set({ storeErr: null });

      localStorage.removeItem("walletAddress");
      localStorage.removeItem("contractAddress");

      // Reset store state
      set({
        provider: null,
        contract: null,
        walletAddress: null,
        storeErr: null,
        error: null,
      });
    },
  };
});
