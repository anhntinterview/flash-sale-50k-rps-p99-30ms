"use client";

import { useDuplicatePurchase, usePurchase } from "@/hooks/use-purchase";

interface Props {
  userId: string;
}

export default function PurchaseCard({ userId }: Props) {
  const { purchase, loading, message, orderId } = usePurchase(userId);
  const { dPurchase, dLoading, dMessage } = useDuplicatePurchase(userId);

  return (
    <div className="flex flex-col justify-center items-center">
      <div className="max-w-md mx-auto mt-20 p-6 border rounded-xl shadow">
        <h1 className="text-2xl font-bold mb-4">
          Flash Sale - Product 001
        </h1>

        <button
          onClick={purchase}
          disabled={loading}
          className={`w-full py-3 rounded-lg text-white font-semibold ${
            loading ? "bg-gray-400" : "bg-red-500 hover:bg-red-600"
          }`}
        >
          {loading ? "Processing..." : "Buy Now"}
        </button>

        {message && (
          <div className="mt-4 text-center">
            <p className="font-medium">{message}</p>
            {orderId && (
              <p className="text-sm text-gray-500">
                Order ID: {orderId}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="max-w-md mx-auto mt-20 p-6 border rounded-xl shadow">
        <h1 className="text-2xl font-bold mb-4">
          Flash Sale - Product 001 - Duplicate User
        </h1>

        <button
          onClick={dPurchase}
          disabled={dLoading}
          className={`w-full py-3 rounded-lg text-white font-semibold ${
            dLoading ? "bg-gray-400" : "bg-red-500 hover:bg-red-600"
          }`}
        >
          {dLoading ? "Processing..." : "Buy Now"}
        </button>

        {dMessage && (
          <div className="mt-4 text-center">
            <p className="font-medium">{dMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}
