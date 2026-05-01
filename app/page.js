'use client'

import About from "@/components/About";
import FAQSection from "@/components/Faq";
import HeroPage from "@/components/HeroPage";
import Navbar from "@/components/NavBar";
import RoadmapSection from "@/components/TimeLine";
import Tokenomics from "@/components/TokenNomics";
import { useState, useEffect } from "react";

// Dummy Data for the landing page
const DummyData = {
  tokenName: "MyToken",
  tokenSymbol: "MTK",
  totalSupply: "100,000,000",
  presalePrice: "0.05 USD",
  presaleStartDate: new Date().toISOString(),
  presaleEndDate: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  softCap: "500,000 USD",
  hardCap: "2,000,000 USD",
  raisedAmount: "100,000 USD",
};

const Countdown = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  function calculateTimeLeft(targetDate) {
    const difference = new Date(targetDate) - new Date();
    let time = {};
    if (difference > 0) {
      time = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
      };
    } else {
      time = { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return time;
  }

  return (
    <div className="flex space-x-6 justify-center text-white">
      <div className="flex flex-col items-center">
        <span className="text-4xl font-semibold text-white">{timeLeft.days}</span>
        <span className="text-sm">Days</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-4xl font-semibold text-white">{timeLeft.hours}</span>
        <span className="text-sm">Hours</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-4xl font-semibold text-white">{timeLeft.minutes}</span>
        <span className="text-sm">Minutes</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-4xl font-semibold text-white">{timeLeft.seconds}</span>
        <span className="text-sm">Seconds</span>
      </div>
    </div>
  );
};

export default function Home() {
  return (
    <div className="bg-[#F8F9FA] dark:bg-slate-950 min-h-screen text-slate-900 dark:text-white transition-colors">
      {/* Header */}

      <HeroPage/>
      <About/>
      <Tokenomics/>
      <RoadmapSection/>
      <FAQSection/>
    </div>
  );
}
