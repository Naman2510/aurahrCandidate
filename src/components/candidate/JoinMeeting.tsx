"use client";

import React from "react";
import { motion } from "framer-motion";
import JitsiRoom from "@/components/JitsiRoom";
import { Video, ShieldCheck, Info } from "lucide-react";
import EyelineProctor from "./EyelineProctor";

interface JoinMeetingProps {
  candidate: any;
}

export default function JoinMeeting({ candidate }: JoinMeetingProps) {
  // Candidate joins the same room name format as recruiter
  const roomName = `AuraHR-PROCTOR-${candidate.id}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="w-full max-w-5xl"
    >
      <div className="bg-white rounded-3xl border border-[#D8D2C8] overflow-hidden shadow-2xl flex flex-col md:flex-row h-[600px]">
        {/* Sidebar Info */}
        <div className="w-full md:w-80 bg-[#FAF7F2] border-r border-[#D8D2C8] p-8 flex flex-col">
          <div className="flex items-center space-x-2 text-[#B8972E] mb-6">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest font-mono">Secure Session</span>
          </div>
          
          <h2 className="text-2xl font-serif text-[#1A1814] mb-4">Interview Live</h2>
          <p className="text-sm text-[#3D3A34]/60 mb-8 leading-relaxed">
            You are now connected to the meeting with NexusHR recruiters. 
          </p>

          <div className="space-y-6 flex-1">
            <div className="bg-white/50 border border-[#D8D2C8] rounded-2xl p-4">
              <div className="text-[10px] font-bold text-[#3D3A34]/40 uppercase tracking-widest mb-2">Role</div>
              <div className="text-sm font-bold text-[#1A1814]">{candidate.role}</div>
            </div>
            <div className="bg-white/50 border border-[#D8D2C8] rounded-2xl p-4">
              <div className="text-[10px] font-bold text-[#3D3A34]/40 uppercase tracking-widest mb-2">Interviewee</div>
              <div className="text-sm font-bold text-[#1A1814]">{candidate.name}</div>
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-[#D8D2C8]">
            <div className="flex items-start space-x-3 bg-red-500/5 p-4 rounded-xl border border-red-500/10">
              <Info className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-red-600 font-medium">
                AI Proctoring is active. Switching tabs or browsers will be flagged in the final integrity report.
              </p>
            </div>
          </div>
        </div>

        {/* Meeting Area */}
        <div className="flex-1 bg-black relative">
          <EyelineProctor onViolation={(count) => {
             console.log(`Eyeline violation ${count} detected for ${candidate.name}`);
             // Future: Send to backend
          }} />
          <JitsiRoom 
            roomName={roomName} 
            candidateName={candidate.name} 
          />
          
          <div className="absolute top-4 right-4 z-50">
            <div className="flex items-center space-x-2 bg-red-600/90 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-lg animate-pulse">
              <div className="w-1.5 h-1.5 bg-white rounded-full" />
              Recording Live
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
