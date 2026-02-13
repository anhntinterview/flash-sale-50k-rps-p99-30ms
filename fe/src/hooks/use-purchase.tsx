"use client";

import { useState, useCallback } from "react";
import { API_BASE, duplicatePurchase, postPurchase } from "@/lib/api";

export function useConcurrencyTest() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const runTest = async (count: number = 10) => {
    if(running) return

    setRunning(true);
    setResult(null);

    const start = performance.now()

    try {
      const requests = Array.from({length: count}).map((_,i) => fetch(`${API_BASE}/sale/product-001`, {
        method: 'POST',
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({userId: `concurrent-${i}-${Date.now()}`})
      }).then((res) => res.json()))

      const responses = await Promise.allSettled(requests)

      const success = responses.filter((r: any) => r.status === "fulfilled" && r.value?.message === "Success").length

      const failed = responses.length - success;
      
      const end = performance.now()

      setResult({
        total: count,
        success,
        failed,
        durationMs: Math.round(end-start)
      })
    } catch (e) {
      console.error(e);
    } finally {
      setRunning(false);
    }

  }
  return { runTest, running, result };
}

export function useDuplicatePurchase(userId: string) {
  const [dLoading, setLoading] = useState(false);
  const [dMessage, setMessage] = useState<string | null>(null);

  const dPurchase = useCallback(async () => {
    if (dLoading) return;

    setLoading(true);
    setMessage(null);

    try {
      const data = await duplicatePurchase(userId);
      setMessage(data.message);

    } catch (err) {
      setMessage("System busy. Try again.");
    } finally {
      setLoading(false);
    }
  }, [userId, dLoading]);

  return {
    dPurchase,
    dLoading,
    dMessage,
  };
}

export function usePurchase(userId: string) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const purchase = useCallback(async () => {
    if (loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const data = await postPurchase(userId);

      setMessage(data.message);

      if (data.orderId) {
        setOrderId(data.orderId);
      }
    } catch (err) {
      setMessage("System busy. Try again.");
    } finally {
      setLoading(false);
    }
  }, [userId, loading]);

  return {
    purchase,
    loading,
    message,
    orderId,
  };
}
