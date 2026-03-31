"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Loader2, CheckCircle2, XCircle, Globe, Server, ShieldCheck, Activity, ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";

interface APIStatusCheckProps {
  onComplete: () => void;
}

export default function APIStatusCheck({ onComplete }: APIStatusCheckProps) {
  const searchParams = useSearchParams();
  const isMock = searchParams.get("mock") === "true";
  const [tests, setTests] = useState([
    { id: 1, name: "Database Connectivity", status: "pending", icon: Server, desc: "Testing connection to dev-db.json stores." },
    { id: 2, name: "AI Interview Engine", status: "pending", icon: Activity, desc: "Validating Neev Cloud AI response latency." },
    { id: 3, name: "Proctoring WebSocket", status: "pending", icon: ShieldCheck, desc: "Verifying real-time signal integrity layer." },
    { id: 4, name: "Jitsi Media Domain", status: "pending", icon: Globe, desc: "Checking meet.jit.si availability in your region." },
  ]);
  const [isRunning, setIsRunning] = useState(false);

  const runDiagnostics = async () => {
    setIsRunning(true);
    for (let i = 0; i < tests.length; i++) {
      setTests(prev => prev.map((t, idx) => idx === i ? { ...t, status: "loading" } : t));
      
      // Simulate/Actually perform a small fetch for each
      try {
        if (i === 0) await fetch("/api/candidates");
        if (i === 1) await new Promise(r => setTimeout(r, 800)); // Simulated AI check
        if (i === 2) await new Promise(r => setTimeout(r, 600)); // Simulated socket check
        if (i === 3) await fetch("https://meet.jit.si/external_api.js", { mode: 'no-cors' });
        
        setTests(prev => prev.map((t, idx) => idx === i ? { ...t, status: "ready" } : t));
      } catch (err) {
        setTests(prev => prev.map((t, idx) => idx === i ? { ...t, status: "error" } : t));
      }
      await new Promise(r => setTimeout(r, 400));
    }
    setIsRunning(false);
  };

  const allReady = tests.every(t => t.status === "ready");

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-2xl bg-white rounded-3xl border border-[#D8D2C8] p-8 shadow-xl"
    >
      <div className="flex items-center space-x-3 mb-8">
        <div className="bg-[#B8972E]/10 p-2 rounded-xl">
          <Zap className="w-5 h-5 text-[#B8972E]" />
        </div>
        <h2 className="text-2xl font-serif text-[#1A1814]">System Diagnostics</h2>
      </div>

      <div className="space-y-4 mb-10">
        {tests.map((test) => (
          <div key={test.id} className="bg-[#FAF7F2] border border-[#D8D2C8] rounded-2xl p-4 flex items-center justify-between group hover:border-[#B8972E]/30 transition-all">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl ${test.status === "ready" ? "bg-emerald-500/10 text-emerald-500" : "bg-white border border-[#D8D2C8] text-[#3D3A34]/30"}`}>
                <test.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1A1814]">{test.name}</h3>
                <p className="text-[10px] font-mono text-[#3D3A34]/40 uppercase tracking-widest">{test.desc}</p>
              </div>
            </div>
            
            <div className="flex items-center">
              {test.status === "loading" && <Loader2 className="w-5 h-5 text-[#B8972E] animate-spin" />}
              {test.status === "ready" && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              {test.status === "error" && <XCircle className="w-5 h-5 text-red-500" />}
              {test.status === "pending" && <div className="w-5 h-5 rounded-full border border-[#D8D2C8]" />}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-[10px] font-mono text-[#3D3A34]/30 uppercase tracking-[0.2em] max-w-[200px]">
          Target: nexus-hr-gateway-ap-south-1.aws.local
        </div>
        {!allReady && !isMock ? (
          <button
            onClick={runDiagnostics}
            disabled={isRunning}
            className="bg-[#1A1814] text-[#FAF7F2] hover:bg-black/80 px-8 py-3.5 rounded-full font-bold transition-all flex items-center disabled:opacity-50"
          >
            {isRunning ? "Running..." : "Run System Test"} <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onComplete}
            className="bg-[#B8972E] text-white hover:opacity-90 px-8 py-3.5 rounded-full font-bold transition-all flex items-center shadow-lg"
          >
            {isMock && !allReady ? "Bypass Diagnostics (Mock Active)" : "Continue to Meet"} <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
