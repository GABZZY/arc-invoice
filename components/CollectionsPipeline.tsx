"use client";

import { FaBox, FaSyncAlt, FaCheckCircle, FaTimesCircle, FaGripVertical } from "react-icons/fa";
import { useState } from "react";

interface PipelineStage {
  id: string;
  label: string;
  status: "sent" | "ready" | "settled" | "failed";
  amount: string;
  client: string;
  timestamp?: string | number | Date;   // ← Kept optional
}

interface CollectionsPipelineProps {
  stages: PipelineStage[];
  onStageChange: (id: string, newStatus: PipelineStage["status"]) => void;
}

export function CollectionsPipeline({
  stages,
  onStageChange,
}: CollectionsPipelineProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const getStatusColor = (status: PipelineStage["status"]) => {
    switch (status) {
      case "sent": return "border-l-4 border-blue-500";
      case "ready": return "border-l-4 border-emerald-500";
      case "settled": return "border-l-4 border-green-500";
      case "failed": return "border-l-4 border-red-500";
      default: return "border-l-4 border-gray-500";
    }
  };

  const getStatusIcon = (status: PipelineStage["status"]) => {
    switch (status) {
      case "sent": return <FaSyncAlt className="text-blue-500" />;
      case "ready": return <FaBox className="text-emerald-500" />;
      case "settled": return <FaCheckCircle className="text-green-500" />;
      case "failed": return <FaTimesCircle className="text-red-500" />;
    }
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
    setDraggingId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggingId || draggingId === targetId) return;

    const targetStage = stages.find(s => s.id === targetId);
    if (targetStage) {
      onStageChange(draggingId, targetStage.status);
    }

    setDraggingId(null);
  };

  const handleDragEnd = () => setDraggingId(null);

  return (
    <div className="space-y-4">
      {stages.map((stage) => (
        <div
          key={stage.id}
          draggable
          onDragStart={(e) => handleDragStart(e, stage.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, stage.id)}
          onDragEnd={handleDragEnd}
          className={`
            group relative border border-white/10 bg-white/5 rounded-xl p-6
            backdrop-blur-sm shadow-sm transition-all duration-200
            ${getStatusColor(stage.status)}
            ${draggingId === stage.id ? "opacity-60 scale-[0.98]" : "hover:shadow-md"}
            cursor-grab active:cursor-grabbing
          `}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                {getStatusIcon(stage.status)}
                <div>
                  <div className="text-text-primary font-medium text-lg">
                    {stage.label}
                  </div>
                  <p className="text-sm text-text-secondary">{stage.client}</p>
                </div>
              </div>

              <p className="mt-4 text-2xl font-semibold tabular-nums">
                {stage.amount}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2 text-right">
              <span className="text-xs uppercase tracking-widest px-3 py-1 rounded-full bg-white/5 text-text-secondary">
                {stage.status}
              </span>

              {/* Fixed timestamp handling */}
              <div className="text-xs text-text-secondary mt-1">
                {stage.timestamp
                  ? new Date(stage.timestamp).toLocaleString()
                  : "—"}
              </div>
            </div>
          </div>

          {/* Drag Handle */}
          <div className="absolute top-4 right-4 text-text-secondary/50 group-hover:text-text-secondary transition-colors">
            <FaGripVertical size={20} />
          </div>

          {/* Status Quick Actions */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => onStageChange(stage.id, "sent")}
              className="px-4 py-2 text-sm rounded-lg bg-white/5 hover:bg-blue-500/10 hover:text-blue-400 transition-colors"
            >
              Send
            </button>
            <button
              onClick={() => onStageChange(stage.id, "ready")}
              className="px-4 py-2 text-sm rounded-lg bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors"
            >
              Ready
            </button>
            <button
              onClick={() => onStageChange(stage.id, "settled")}
              className="px-4 py-2 text-sm rounded-lg bg-white/5 hover:bg-green-500/10 hover:text-green-400 transition-colors"
            >
              Settle
            </button>
            <button
              onClick={() => onStageChange(stage.id, "failed")}
              className="px-4 py-2 text-sm rounded-lg bg-white/5 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ))}

      {stages.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-white/10 rounded-2xl">
          <FaBox className="text-5xl text-text-secondary/30 mb-4" />
          <p className="text-text-secondary text-lg">No collections in pipeline</p>
          <button className="mt-6 px-6 py-2.5 bg-white text-black rounded-full font-medium hover:bg-white/90 transition">
            Create New Collection
          </button>
        </div>
      )}
    </div>
  );
}