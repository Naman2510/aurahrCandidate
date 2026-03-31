"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, 
  Camera, 
  Mic, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  Video, 
  AlertCircle 
} from "lucide-react";
import MediaCheck from "./MediaCheck";
import APIStatusCheck from "./APIStatusCheck";
import JoinMeeting from "./JoinMeeting";

interface CandidatePortalProps {
  candidate: any;
}

export default function CandidatePortal({ candidate }: CandidatePortalProps) {
  const [step, setStep] = useState(1);
  const [mediaReady, setMediaReady] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  const steps = [
    { id: 1, name: "Welcome", icon: CheckCircle2 },
    { id: 2, name: "Media Check", icon: Camera },
    { id: 3, name: "System Check", icon: Zap },
    { id: 4, name: "Join Meeting", icon: Video },
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 md:py-20 min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-16">
        <div className="font-serif text-2xl font-bold text-[#1A1814]">
          Nexus<span className="text-[#B8972E]">HR</span>
          <span className="ml-4 pl-4 border-l border-[#D8D2C8] text-sm font-sans font-medium text-[#3D3A34]/50 uppercase tracking-widest">
            Candidate Portal
          </span>
        </div>
        <div className="hidden md:flex items-center space-x-8">
          {steps.map((s) => (
            <div 
              key={s.id} 
              className={`flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                step >= s.id ? "text-[#B8972E]" : "text-[#3D3A34]/30"
              }`}
            >
              <s.icon className="w-4 h-4" />
              <span>{s.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-2xl text-center"
            >
              <span className="inline-block px-3 py-1 bg-[#B8972E]/10 text-[#B8972E] text-[10px] font-bold uppercase tracking-widest rounded-full mb-6">
                Invitation Accepted
              </span>
              <h1 className="text-4xl md:text-6xl font-serif text-[#1A1814] mb-6">
                Ready to meet, <span className="italic text-[#B8972E]">{candidate.name.split(' ')[0]}</span>?
              </h1>
              <p className="text-lg text-[#3D3A34]/70 mb-12 max-w-lg mx-auto leading-relaxed">
                You've been invited to interview for the <span className="font-bold text-[#1A1814]">{candidate.role}</span> position. Before we start, let's make sure your setup is perfect.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 text-left">
                <div className="bg-white/50 backdrop-blur-sm border border-[#D8D2C8] rounded-2xl p-6 shadow-sm">
                  <ShieldCheck className="w-8 h-8 text-[#B8972E] mb-4" />
                  <h3 className="font-bold text-[#1A1814] mb-2">Proctored Session</h3>
                  <p className="text-sm text-[#3D3A34]/60">AI signals track focus and tab activity to ensure interview integrity.</p>
                </div>
                <div className="bg-white/50 backdrop-blur-sm border border-[#D8D2C8] rounded-2xl p-6 shadow-sm">
                  <Mic className="w-8 h-8 text-[#B8972E] mb-4" />
                  <h3 className="font-bold text-[#1A1814] mb-2">Technical Check</h3>
                  <p className="text-sm text-[#3D3A34]/60">We'll verify your microphone, camera, and API connectivity.</p>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                className="bg-[#1A1814] text-[#FAF7F2] hover:bg-black/80 px-10 py-4 rounded-full font-bold text-lg transition-all flex items-center mx-auto shadow-xl"
              >
                Start Preparation <ArrowRight className="ml-3 w-5 h-5" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <MediaCheck 
              onComplete={() => {
                setMediaReady(true);
                setStep(3);
              }} 
            />
          )}

          {step === 3 && (
            <APIStatusCheck 
              onComplete={() => {
                setApiReady(true);
                setStep(4);
              }} 
            />
          )}

          {step === 4 && (
            <JoinMeeting candidate={candidate} />
          )}
        </AnimatePresence>
      </div>

      {/* Footer info */}
      <div className="mt-20 pt-8 border-t border-[#D8D2C8] flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-[#3D3A34]/40 uppercase tracking-widest gap-4">
        <div>Powered by AuraHR Intelligence Engine</div>
        <div className="flex items-center space-x-6">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
            System Secure
          </div>
          <div>Support: +91 1800-Nexus-HR</div>
        </div>
      </div>
    </div>
  );
}
