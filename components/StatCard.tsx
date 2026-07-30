"use client";

import { FaChartBar, FaUsers, FaMoneyBillWave, FaCogs, FaSyncAlt, FaDownload} from "react-icons/fa";
import { useAnimatedValue } from "react-use-animation";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ComponentType;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon = FaChartBar,
  trend = "neutral",
  className = "",
}: StatCardProps) {
  // Animate value changes
  const animatedValue = useAnimatedValue(value, {
    duration: 1500,
    easing: "easeOut",
  });

  const getTrendIcon = () => {
    switch (trend) {
      case "up": return <FaSyncAlt className="text-green-500" />;
      case "down": return <FaDownload className="text-red-500" />;
      default: return <FaCogs className="text-gray-400" />;
    }
  };

  return (
    <div className={`
      bg-white/10 border border-white/20 rounded-lg p-6
      backdrop-blur-sm shadow-sm
      ${className}
      transition-all duration-300 hover:transform hover:-translate-y-0.5
    `}>
      <div className="flex flex-col items-center mb-3">
        <div className="text-6xl font-mono text-primary-500">{animatedValue}</div>
        <div className="text-sm text-text-secondary font-medium">{title}</div>
      </div>
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="text-2xl" />}
          <div className="text-text-primary font-medium">{trend === "up" ? "↑" : trend === "down" ? "↓" : "●"}</div>
        </div>
        {getTrendIcon()}
      </div>
    </div>
  );
}