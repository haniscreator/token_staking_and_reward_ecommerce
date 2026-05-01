const { ethers } = require("ethers");

async function check() {
  const provider = new ethers.JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/q08TcDVNjeoVqQ0yXs4if");
  const address = "0xcb04ffa4C3bB516Ba20623DFe3D8b33239C32D68";
  
  const abi = [
    "function getCurrentReward(address) view returns (uint256)"
  ];
  const contract = new ethers.Contract(address, abi, provider);
  
  try {
    const r1 = await contract.getCurrentReward(undefined);
    console.log("getCurrentReward:", r1);
  } catch(err) {
    console.log("Error:", err.message);
  }
}

check();
