const { ethers } = require("ethers");
try {
  const c = new ethers.Contract("", ["function x() view returns (uint256)"]);
  console.log("Allowed empty string address. Address is:", c.target);
} catch (e) {
  console.log("Error passing empty string:", e.message);
}
