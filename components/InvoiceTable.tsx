"use client";

import { useState } from "react";
import { FaEdit, FaTrash2, FaSync } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MenuItem } from "@/components/ui/menu";
import { useRouter } from "next/navigation";

interface Invoice {
  id: string;
  client: string;
  amount: string;
  status: "draft" | "sent" | "paid" | "overdue";
  date: string;
  dueDate: string;
  currency: string;
}

export default function InvoiceTable({
  invoices,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  invoices: Invoice[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: Invoice["status"]) => void;
}) {
  const router = useRouter();

  const handleStatusChange = (id: string, newStatus: Invoice["status"]) => {
    onStatusChange(id, newStatus);
  };

  return (
    <div className="space-y-4">
      {invoices.map((invoice) => (
        <div
          key={invoice.id}
          className="border border-white/10 bg-white/5 rounded-lg p-6 backdrop-blur-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <div className="text-text-primary font-medium">#{(invoice.id as string).slice(-6)}</div>
              <p className="text-sm text-text-secondary">{invoice.client}</p>
              <p className="mt-1 text-lg font-medium">{invoice.amount} {invoice.currency}</p>
              <p className="text-xs text-text-secondary mt-2">
                {new Date(invoice.date).toLocaleDateString()} –{" "}
                <span className="font-medium">{invoice.dueDate}</span>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
              <MenuItem.Group as="div" className="relative inline-block text-left">
                <MenuItem
                  as="button"
                  className="text-text-primary hover:text-text-primary/80"
                  onClick={() => onEdit(invoice.id)}
                >
                  Edit
                </MenuItem>
              </MenuItem.Group>

              <MenuItem.Group as="div">
                <MenuItem
                  as="button"
                  className="text-text-primary hover:text-text-primary/80"
                  onClick={() => onStatusChange(invoice.id, "paid")}
                >
                  Mark Paid
                </MenuItem>
              </MenuItem.Group>

              <MenuItem.Group as="div">
                <MenuItem
                  as="button"
                  className="text-red-500 hover:text-red-600"
                  onClick={() => onDelete(invoice.id)}
                >
                  Delete
                </MenuItem>
              </MenuItem.Group>
            </div>
          </div>
        </div>
      ))}

      {/* Empty state */}
      {invoices.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-text-secondary text-lg">No invoices found</p>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => router.push("/invoices/new")}
          >
            Create New Invoice
          </Button>
        </div>
      )}
    </div>
  );
}