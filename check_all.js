const { ethers } = require("ethers");

async function check() {
  const provider = new ethers.JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/q08TcDVNjeoVqQ0yXs4if");
  const address = "0xcb04ffa4C3bB516Ba20623DFe3D8b33239C32D68";
  
  const abi = [
    "function getCurrentReward(address) view returns (uint256)",
    "function stakedAmount(address) view returns (uint256)",
    "function stakingPeriods(address) view returns (uint8)"
  ];
  const contract = new ethers.Contract(address, abi, provider);
  const user = "0x93B9F9aef1C76d407dc07d09f13Bd413B2e81fa6";
  
  try {
    const r1 = await contract.getCurrentReward(user);
    console.log("getCurrentReward:", r1);
    const r2 = await contract.stakedAmount(user);
    console.log("stakedAmount:", r2);
    const r3 = await contract.stakingPeriods(user);
    console.log("stakingPeriods:", r3);
  } catch(err) {
    console.log("Error:", err.message);
  }
}

check();
