# Token Staking & Reward E‑Commerce Demo

![Banner](public/images/banner_img.png)

A modern, **on‑chain & off‑chain** staking platform that showcases how token staking, reward distribution, and e‑commerce integration can work together seamlessly. This demo includes:

- **On‑chain staking & reward logic** powered by Solidity smart contracts.
- **Off‑chain data sync** using MongoDB to persist user profiles, orders, and reward histories, ensuring data consistency between the blockchain and the backend.
- **E‑commerce flow** where users can purchase items using earned reward tokens.
- **Airdrop & presale mechanisms** for community engagement.

[▶️ Demo Video](https://drive.google.com/file/d/1yVeTdjSRKiwu40Wl8-kX4FGETVXwzAV7/view)

---

## 📦 Badges

![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Next.js](https://img.shields.io/badge/Next-%2320232a.svg?style=for-the-badge&logo=next.js&logoColor=000000)
![Node.js](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)

---

## ✨ Features

- **Stake Tokens** – Users lock ERC‑20 tokens in the staking contract.
- **Earn Rewards** – Rewards are calculated on‑chain and mirrored in the off‑chain DB.
- **Reward Airdrops** – Automatic token airdrops based on activity.
- **Dynamic Presale** – Transparent token sale before launch.
- **E‑commerce Integration** – Spend earned tokens on products directly from the UI.
- **Data Consistency** – Sync scripts keep on‑chain events and off‑chain records aligned.

---

## 🛠️ Installation & Running

```bash
# Clone the repository
git clone https://github.com/haniscreator/token_staking_and_reward_ecommerce.git
cd token_staking_and_reward_ecommerce

# Install dependencies
npm install

# Set up environment variables (see .env.example)
cp .env.example .env
# Update .env with your own values – never commit real secrets!

# Start the development server
npm run dev
```

---

## 🔧 Tech Stack

- **Frontend**: React & Next.js (TypeScript optional)
- **Blockchain**: Solidity smart contracts on Ethereum Sepolia (via Alchemy)
- **Backend**: Node.js with Express
- **Database**: MongoDB (Atlas) for off‑chain persistence
- **Web3 Provider**: ethers.js & wagmi for wallet interactions

---

## 📄 Repository Description

> **Token Staking & Reward E‑Commerce Demo** – A full‑stack showcase of on‑chain staking, reward distribution, and off‑chain data sync for e‑commerce applications.

---

## 📚 License

This project is licensed under the MIT License – see the `LICENSE` file for details.

---

<!-- End of README -->