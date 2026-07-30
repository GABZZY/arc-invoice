"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { StatCard } from "@/components/StatCard";
import { TimelineChart } from "@/components/TimelineChart";
import { CollectionsPipeline } from "@/components/CollectionsPipeline";
import { FaChartLine, FaTrendingUp, FaWallet, FaSyncAlt } from "react-icons/fa";

interface AnalyticsData {
  monthlyVolume: number;
  activeInvoices: number;
  totalValue: string;
  chainBreakdown: {
    ethereum: number;
    polygon: number;
    base: number;
    other: number;
  };
  cashFlowForecast: {
    label: string;
    value: string;
    color: string;
  }[];
}

export function AnalyticsDashboard({ data }: { data: AnalyticsData }) {
  const [selectedTab, setSelectedTab] = useState("volume");

  const tabs = [
    { id: "volume", label: "Transaction Volume", icon: <FaChartLine /> },
    { id: "growth", label: "Growth Trends", icon: <FaChartLine /> },
    { id: "wallet", label: "Wallet Activity", icon: <FaWallet /> },
    { id: "settlement", label: "Settlement Timeline", icon: <FaSyncAlt /> },
  ];

  const getTabContent = () => {
    switch (selectedTab) {
      case "volume":
        return (
          <div className="space-y-6">
            <StatCard 
              title="Monthly Volume" 
              value={data.monthlyVolume.toLocaleString()} 
              trend="up" 
            />
            <StatCard 
              title="Active Invoices" 
              value={data.activeInvoices} 
              trend="neutral" 
            />
            <StatCard 
              title="Total Value" 
              value={data.totalValue} 
              trend="up" 
            />
          </div>
        );
      
      case "growth":
        return (
          <div className="space-y-6">
            <TimelineChart 
              events={[
                { id: "1", label: "Launch", timestamp: "2024-01-15", status: "confirmed", chain: "ethereum", amount: "10000" },
                { id: "2", label: "Q1 Growth", timestamp: "2024-04-20", status: "confirmed", chain: "polygon", amount: "15000" },
                { id: "3", label: "Q2 Surge", timestamp: "2024-07-10", status: "confirmed", chain: "base", amount: "22000" },
              ]} 
              className="h-64"
            />
          </div>
        );
        
      case "wallet":
        return (
          <div className="space-y-4">
            <StatCard 
              title="Connected Wallets" 
              value="1,240" 
              trend="up" 
            />
            <StatCard 
              title="Total Balance" 
              value="$4.2M" 
              trend="up" 
            />
          </div>
        );
        
      case "settlement":
        return (
          <div className="space-y-6">
            <TimelineChart 
              events={[
                { id: "1", label: "Invoice Sent", timestamp: "2024-06-01", status: "confirmed", chain: "ethereum", amount: "5000" },
                { id: "2", label: "Payment Received", timestamp: "2024-06-05", status: "confirmed", chain: "polygon", amount: "5000" },
                { id: "3", label: "Settlement Complete", timestamp: "2024-06-10", status: "confirmed", chain: "base", amount: "5000" },
              ]} 
              className="h-48"
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-8 bg-white/5 border border-white/10 rounded-xl p-8 backdrop-blur-sm shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-text-primary">Analytics Dashboard</h2>
        <div className="flex gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`
                px-3 py-1.5 rounded-full text-xs font-medium 
                ${selectedTab === tab.id ? "bg-primary-500 text-white" : "text-text-secondary hover:bg-primary-50"}
              `}
              onClick={() => setSelectedTab(tab.id)}
            >
              {tab.icon}
              <span className="ml-1">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
        
        <div className="mt-6 space-y-6">
          {tabs.map(tab => (
            <div 
              key={tab.id} 
              className={`p-4 rounded-lg border border-white/10 transition-all duration-300 ${
                selectedTab === tab.id ? "opacity-100 scale-100" : "opacity-0 scale-95"
              }`}
            >
              {tab.icon}
              <h3 className="text-lg font-medium text-text-primary mt-2">{tab.label}</h3>
              {selectedTab === tab.id ? <>{getTabContent()}</> : <div className="text-text-secondary italic">Select a tab to view details</div>}
            </div>
          ))}
        </div>
    </div>
  );
}
