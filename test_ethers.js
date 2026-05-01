const { ethers } = require("ethers");
try {
  const c = new ethers.Contract(undefined, ["function x() view returns (uint256)"]);
  console.log("Allowed undefined address. Address is:", c.target);
} catch (e) {
  console.log("Error passing undefined:", e.message);
}
