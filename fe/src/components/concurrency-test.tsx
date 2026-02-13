
"use client";

import { useConcurrencyTest } from "@/hooks/use-purchase";

export default function ConcurrencyTest() {
  const { runTest, running, result } = useConcurrencyTest();

  return (
    <div className="mt-8 p-4 border rounded">
      <button
        onClick={() => runTest(10)}
        disabled={running}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        {running ? "Running..." : "Run 10 Concurrent Requests"}
      </button>

      {result && (
        <pre className="mt-4 bg-gray-100 p-3 text-sm">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
