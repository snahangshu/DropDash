"use client";

import { CheckCircle2, Clock, Mail, XCircle } from "lucide-react";

export type OrderStatus = "PENDING" | "ACCEPTED" | "DELIVERED" | "CANCELLED";

interface OrderStatusTimelineProps {
  status: OrderStatus;
  createdAt?: string;
  acceptedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  deliveryEmail?: string;
}

const formatDate = (iso?: string) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    PENDING: "bg-amber-50 text-amber-800 border-amber-200",
    ACCEPTED: "bg-blue-50 text-blue-800 border-blue-200",
    DELIVERED: "bg-emerald-50 text-emerald-800 border-emerald-200",
    CANCELLED: "bg-red-50 text-red-800 border-red-200",
  };
  const labels: Record<OrderStatus, string> = {
    PENDING: "Pending Review",
    ACCEPTED: "Accepted",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status] || styles.PENDING}`}
    >
      {labels[status] || status}
    </span>
  );
}

export default function OrderStatusTimeline({
  status,
  createdAt,
  acceptedAt,
  deliveredAt,
  cancelledAt,
  deliveryEmail,
}: OrderStatusTimelineProps) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-900">
        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Order Cancelled</p>
          <p className="text-xs text-red-700 mt-0.5">
            {cancelledAt
              ? `Cancelled on ${formatDate(cancelledAt)}.`
              : "This order was cancelled by the admin."}
          </p>
        </div>
      </div>
    );
  }

  const steps = [
    {
      key: "PENDING",
      title: "Order Placed",
      desc: createdAt ? formatDate(createdAt) : "Received by DropDash",
      done: true,
      icon: Clock,
    },
    {
      key: "ACCEPTED",
      title: "Accepted by Admin",
      desc:
        status === "ACCEPTED" || status === "DELIVERED"
          ? acceptedAt
            ? formatDate(acceptedAt)
            : "Confirmed & preparing"
          : "Awaiting confirmation",
      done: status === "ACCEPTED" || status === "DELIVERED",
      icon: CheckCircle2,
    },
    {
      key: "DELIVERED",
      title: "Delivered to Email",
      desc:
        status === "DELIVERED"
          ? deliveredAt
            ? `Sent ${formatDate(deliveredAt)}`
            : deliveryEmail
              ? `Sent to ${deliveryEmail}`
              : "Sent to your email"
          : deliveryEmail
            ? `Will be sent to ${deliveryEmail}`
            : "Sent to your account email",
      done: status === "DELIVERED",
      icon: Mail,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isActive =
          (status === "PENDING" && index === 0) ||
          (status === "ACCEPTED" && index === 1) ||
          (status === "DELIVERED" && index === 2);

        return (
          <div
            key={step.key}
            className={`rounded-lg border p-3.5 transition-colors ${
              step.done
                ? isActive
                  ? "border-deep-navy bg-deep-navy/[0.03]"
                  : "border-emerald-200 bg-emerald-50/40"
                : "border-outline-variant/40 bg-surface"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Icon
                className={`w-4 h-4 ${
                  step.done
                    ? isActive
                      ? "text-deep-navy"
                      : "text-emerald-700"
                    : "text-outline"
                }`}
              />
              <span
                className={`text-xs font-semibold ${
                  step.done ? "text-deep-navy" : "text-outline"
                }`}
              >
                {index + 1}. {step.title}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant pl-6 truncate" title={step.desc}>
              {step.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}
