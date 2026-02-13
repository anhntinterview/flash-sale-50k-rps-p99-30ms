export const API_BASE = process.env.NEXT_PUBLIC_API_URL!;

export async function postPurchase(userId: string) {
  console.log(`API_BASE: `,API_BASE);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${API_BASE}/sale/product-001`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Network error");
    }

    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function duplicatePurchase(userId: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(`${API_BASE}/sale/product-001`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId: "user-123" }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Network error");
    }

    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}