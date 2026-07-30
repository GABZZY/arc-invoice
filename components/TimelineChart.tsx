"use client";

import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TimelineEvent {
  id: string;
  label: string;
  timestamp: string;
  status: "pending" | "confirmed" | "failed";
  chain: string;
  txHash?: string;
  amount?: string;
}

interface TimelineChartProps {
  events: TimelineEvent[];
  className?: string;
}

export function TimelineChart({ events, className = "" }: TimelineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [events]);

  const getStatusColor = (status: TimelineEvent["status"]) => {
    switch (status) {
      case "confirmed": return "text-green-500";
      case "pending": return "text-yellow-500";
      case "failed": return "text-red-500";
    }
  };

  const getStatusIcon = (status: TimelineEvent["status"]) => {
    switch (status) {
      case "confirmed": return "✓";
      case "pending": return "⏳";
      case "failed": return "✕";
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative pl-8 ${className}`}
    >
      {/* Vertical line */}
      <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-white/10" />

      <AnimatePresence mode="popLayout">
        {events.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="relative pb-8 last:pb-0"
          >
            {/* Dot */}
            <div
              className={`
                absolute left-3 top-1 w-3 h-3 rounded-full border-2 border-bg-primary
                ${getStatusColor(event.status)}
              `}
            >
              <div className="absolute inset-0 flex items-center justify-center text-xs">
                {getStatusIcon(event.status)}
              </div>
            </div>

            {/* Content */}
            <div className="ml-8">
              <div className="flex items-center gap-3">
                <div className="text-text-primary font-medium">{event.label}</div>
                <div className="text-xs text-text-secondary px-2 py-0.5 rounded-full bg-white/5">
                  {event.chain}
                </div>
              </div>
              <div className="mt-1 text-sm text-text-secondary">
                {new Date(event.timestamp).toLocaleString()}
              </div>
              {event.amount && (
                <div className="mt-1 text-lg font-medium text-primary-500">
                  {event.amount}
                </div>
              )}
              {event.txHash && (
                <div className="mt-2">
                  <a
                    href={`https://etherscan.io/tx/${event.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary-400 hover:underline"
                  >
                    View on Explorer →
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}