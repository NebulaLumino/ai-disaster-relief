"use client";

import { useState } from "react";

export default function DisasterReliefPage() {
  const [mode, setMode] = useState<"input" | "triage" | "sitrep">("input");
  const [input, setInput] = useState("");
  const [incident, setIncident] = useState("");
  const [resourceRequests, setResourceRequests] = useState("");
  const [inventory, setInventory] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const body: Record<string, unknown> = { mode, incident, resourceRequests, inventory, input };
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Processing failed");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🆘</span>
            <h1 className="text-3xl font-bold text-white">AI Disaster Relief Resource Coordinator</h1>
          </div>
          <p className="text-gray-400 text-lg">Triage resource requests, coordinate donations and volunteers, generate situational reports, and track supply chains during emergencies.</p>
        </div>

        <div className="bg-gray-900/60 border border-red-900/40 rounded-2xl p-8 mb-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Mode</label>
            <div className="flex gap-3 flex-wrap">
              {[
                { key: "input", label: "💡 General Assistance" },
                { key: "triage", label: "🔺 Triage Resource Requests" },
                { key: "sitrep", label: "📊 Generate Situational Report" },
              ].map(({ key, label }) => (
                <button key={key} onClick={() => setMode(key as typeof mode)} className={`px-4 py-2 rounded-xl font-semibold transition-all ${mode === key ? "bg-red-600 text-white" : "bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-red-400 mb-2">Incident Description</label>
            <textarea value={incident} onChange={(e) => setIncident(e.target.value)} placeholder="e.g., Hurricane affecting Gulf Coast, Category 3, cities of Houston and Galveston most impacted..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-y min-h-[80px]" />
          </div>

          {mode === "triage" && (
            <div>
              <label className="block text-sm font-medium text-orange-400 mb-2">Resource Requests (one per line)</label>
              <textarea value={resourceRequests} onChange={(e) => setResourceRequests(e.target.value)} placeholder="50,000 liters of drinking water needed for Houston shelters&#10;50 hospital beds required for Galveston medical station&#10;50,000 N95 masks for first responders&#10;200 portable generators for senior housing facilities" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-y min-h-[120px]" />
            </div>
          )}

          {mode === "sitrep" && (
            <>
              <div>
                <label className="block text-sm font-medium text-orange-400 mb-2">Current Inventory</label>
                <textarea value={inventory} onChange={(e) => setInventory(e.target.value)} placeholder="Water: 30,000L in stock, 20,000L incoming&#10;Generators: 80 units, 40 distributed&#10;Medical supplies: 500 kits available" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-y min-h-[80px]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-orange-400 mb-2">Resource Requests</label>
                <textarea value={resourceRequests} onChange={(e) => setResourceRequests(e.target.value)} placeholder="Current resource requests and fulfillment status..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-y min-h-[80px]" />
              </div>
            </>
          )}

          {mode === "input" && (
            <div>
              <label className="block text-sm font-medium text-red-400 mb-2">Your Question</label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask anything about disaster relief coordination — resource matching, volunteer deployment, supply chain gaps..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 resize-y min-h-[100px]" />
            </div>
          )}

          <button onClick={handleGenerate} disabled={loading} className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-lg">
            {loading ? "Processing..." : mode === "triage" ? "Triage & Prioritize Requests" : mode === "sitrep" ? "Generate Situational Report" : "Get Coordination Advice"}
          </button>
          {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3">{error}</p>}
        </div>

        {result && (
          <div className="space-y-6">
            {/* Triage Results */}
            {result.triageResults && Array.isArray(result.triageResults) && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Triage Results</h2>
                <div className="space-y-3">
                  {(result.triageResults as Array<Record<string, unknown>>).map((r, i) => (
                    <div key={i} className={`rounded-xl px-5 py-4 ${r.priorityTier === "critical" ? "bg-red-950/40 border border-red-800/40" : r.priorityTier === "high" ? "bg-orange-950/40 border border-orange-800/40" : "bg-gray-800/40 border border-gray-700/40"}`}>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-black text-white">#{i + 1}</span>
                        <span className={`text-sm px-2 py-0.5 rounded font-bold ${r.priorityTier === "critical" ? "bg-red-900/60 text-red-300" : r.priorityTier === "high" ? "bg-orange-900/60 text-orange-300" : "bg-gray-700 text-gray-300"}`}>
                          {r.priorityTier as string}
                        </span>
                        <span className="text-gray-500 text-xs ml-auto">Score: {r.priorityScore as number}</span>
                      </div>
                      <div className="text-gray-200 text-sm mb-2">{r.request as string}</div>
                      <div className="text-gray-400 text-xs italic">{r.rationale as string}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Situational Report */}
            {result.situationalReport && typeof result.situationalReport === "object" && (
              <div className="bg-gray-900/60 border border-red-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-red-400 mb-4">📊 Situational Report</h2>
                <div className="space-y-3">
                  {Object.entries(result.situationalReport as Record<string, unknown>).filter(([k]) => k !== "overallStatus").map(([key, val]) => (
                    <div key={key} className="text-sm">
                      <span className="text-gray-400 capitalize font-medium">{key.replace(/([A-Z])/g, " $1").trim()}: </span>
                      <span className="text-gray-200">{typeof val === "string" ? val : Array.isArray(val) ? val.join(", ") : JSON.stringify(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Supply Chain Analysis */}
            {result.supplyChainAnalysis && typeof result.supplyChainAnalysis === "object" && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Supply Chain Analysis</h2>
                <div className="space-y-4">
                  {Object.entries(result.supplyChainAnalysis as Record<string, string[]>).map(([timeframe, items]) => (
                    <div key={timeframe} className="bg-gray-800/40 rounded-xl px-4 py-3">
                      <div className="text-orange-400 text-sm font-bold mb-2 capitalize">{timeframe.replace(/([A-Z])/g, " $1").trim()} Needs</div>
                      {Array.isArray(items) && items.map((item, i) => (
                        <div key={i} className="text-gray-300 text-sm flex gap-2 mb-1"><span className="text-orange-400">•</span>{item}</div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* General Response */}
            {result.response && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Coordination Advice</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{result.response as string}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
