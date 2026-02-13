"use client";

import { useMemo } from "react";
import PurchaseCard from "@/components/purchase-card";
import ConcurrencyTest from "@/components/concurrency-test";

function generateUserId() {
  return crypto.randomUUID();
}

export default function PurchasePage() {
  const userId = useMemo(() => generateUserId(), []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <PurchaseCard userId={userId} />
      <ConcurrencyTest />
    </div>
  );
}
