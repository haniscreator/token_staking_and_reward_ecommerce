const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
const Product = require('../../models/Product');
const Order = require('../../models/Order');
require('dotenv').config();

// Minimal ABI to read staked amount
const stakeAbi = [
  "function stakedAmount(address) view returns (uint256)"
];

// Load env vars
const ALCHEMY_URL = process.env.NEXT_PUBLIC_ALCHEMY_URL;
const STAKE_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_STAKE_CONTRACT_ADDRESS;

// Ensure ethers provider
const provider = new ethers.JsonRpcProvider(ALCHEMY_URL);
const stakingContract = new ethers.Contract(STAKE_CONTRACT_ADDRESS, stakeAbi, provider);

// @route    GET api/ecommerce/products
// @desc     Get products, with discount if user has staked > 500 RBO
// @access   Public
router.get('/products', async (req, res) => {
  console.log("GET /products hit");
  try {
    const { walletAddress } = req.query;
    console.log("Querying MongoDB for products...");
    let products = await Product.find().lean();
    console.log("MongoDB query complete. Found:", products.length);
    let hasDiscount = false;

    if (walletAddress && ethers.isAddress(walletAddress)) {
      try {
        console.log("Checking staking contract for wallet:", walletAddress);
        
        // Add a 5-second timeout to the contract call
        const stakedAmountRaw = await Promise.race([
          stakingContract.stakedAmount(walletAddress),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Contract call timeout')), 5000))
        ]);

        // Convert from wei to ether (assuming 18 decimals for RBO)
        const stakedAmount = Number(ethers.formatUnits(stakedAmountRaw, 18));
        console.log("Staked amount:", stakedAmount);
        
        // VIP condition: > 500 staked RBO
        if (stakedAmount > 500) {
          hasDiscount = true;
        }
      } catch (err) {
        console.error("Error reading staking contract:", err.message);
        // Continue without discount if contract call fails
      }
    }

    // Apply 20% discount if eligible
    if (hasDiscount) {
      products = products.map(p => ({
        ...p,
        originalPrice: p.price,
        price: p.price * 0.8, // 20% off
        discountApplied: true
      }));
    }

    console.log("Sending response...");
    res.json({ products, hasDiscount });
  } catch (err) {
    console.error("Route error:", err.message);
    res.status(500).send('Server Error');
  }
});

// @route    POST api/ecommerce/checkout
// @desc     Create a pending order
// @access   Public
router.post('/checkout', async (req, res) => {
  try {
    const { userAddress, productId, pricePaid } = req.body;
    
    if (!userAddress || !productId || !pricePaid) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }

    const order = new Order({
      userAddress,
      product: productId,
      amountPaid: pricePaid,
      status: 'Pending'
    });

    await order.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    POST api/ecommerce/verify
// @desc     Verify blockchain transaction and mark order paid
// @access   Public
router.post('/verify', async (req, res) => {
  try {
    const { orderId, txHash } = req.body;

    if (!orderId || !txHash) {
      return res.status(400).json({ msg: 'Missing orderId or txHash' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ msg: 'Order not found' });

    // Wait for the transaction to be mined
    let receipt = await provider.getTransactionReceipt(txHash);
    if (!receipt) {
      console.log(`Transaction ${txHash} not mined yet, waiting for confirmation...`);
      try {
        receipt = await Promise.race([
          provider.waitForTransaction(txHash),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout waiting for tx')), 25000))
        ]);
      } catch (e) {
        console.error("Timeout waiting for transaction receipt:", e.message);
      }
    }
    
    if (receipt && receipt.status === 1) {
      // Transaction successful
      order.status = 'Paid';
      order.txHash = txHash;
      await order.save();
      return res.json({ success: true, order });
    } else {
      return res.status(400).json({ msg: 'Transaction pending or failed' });
    }

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route    POST api/ecommerce/seed
// @desc     Seed dummy products
// @access   Public
router.post('/seed', async (req, res) => {
  console.log("POST /seed hit");
  try {
    console.log("Deleting existing products...");
    await Product.deleteMany(); // Clear existing
    console.log("Existing products deleted.");
    
    const products = [
      {
        name: "Exclusive Web3 Hoodie",
        description: "Premium cotton hoodie for the ultimate Web3 developer.",
        price: 150, // 150 RBO
        image: "https://iamhans.dreamhosters.com/imgs/1.jpeg"
      },
      {
        name: "Ledger Nano X - Crypto Wallet",
        description: "Secure your crypto assets with the leading hardware wallet.",
        price: 300, // 300 RBO
        image: "https://iamhans.dreamhosters.com/imgs/2.jpg"
      },
      {
        name: "Metaverse Coffee Mug",
        description: "Start your morning right before you dive into the code.",
        price: 50, // 50 RBO
        image: "https://iamhans.dreamhosters.com/imgs/3.png"
      }
    ];

    console.log("Inserting new products...");
    await Product.insertMany(products);
    console.log("Products inserted successfully.");
    res.json({ msg: "Products seeded successfully", products });
  } catch (err) {
    console.error("Seed error:", err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
