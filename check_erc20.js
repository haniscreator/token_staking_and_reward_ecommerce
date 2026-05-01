const { ethers } = require("ethers");

async function check() {
  const provider = new ethers.JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/q08TcDVNjeoVqQ0yXs4if");
  // ERC-20 address
  const address = "0x77EeEC204D78673b8Eb13846FB2997c55878d0a3";
  
  const abi = ["function getCurrentReward(address) view returns (uint256)"];
  const contract = new ethers.Contract(address, abi, provider);
  try {
    const res = await contract.getCurrentReward("0x93B9F9aef1C76d407dc07d09f13Bd413B2e81fa6");
    console.log("Result:", res);
  } catch(err) {
    console.log("Error calling ERC20:", err.message);
  }
}

check();
