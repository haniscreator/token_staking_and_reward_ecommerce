const { ethers } = require("ethers");

async function check() {
  const provider = new ethers.JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/q08TcDVNjeoVqQ0yXs4if");
  const address = "0xcb04ffa4C3bB516Ba20623DFe3D8b33239C32D68";
  
  const code = await provider.getCode(address);
  console.log("Code at address:", code.slice(0, 50));
  
  if (code === "0x") {
    console.log("NO CONTRACT DEPLOYED AT THIS ADDRESS ON SEPOLIA!");
  } else {
    console.log("Contract is deployed!");
    // try to call getCurrentReward
    const abi = ["function getCurrentReward(address) view returns (uint256)"];
    const contract = new ethers.Contract(address, abi, provider);
    try {
      const res = await contract.getCurrentReward("0x93B9F9aef1C76d407dc07d09f13Bd413B2e81fa6");
      console.log("Result:", res);
    } catch(err) {
      console.log("Error calling:", err.message);
    }
  }
}

check();
