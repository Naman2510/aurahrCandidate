"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Camera, Mic, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { useSearchParams } from "next/navigation";

interface MediaCheckProps {
  onComplete: () => void;
}

export default function MediaCheck({ onComplete }: MediaCheckProps) {
  const searchParams = useSearchParams();
  const isMock = searchParams.get("mock") === "true";
  const [cameraStatus, setCameraStatus] = useState<"idle" | "requesting" | "ready" | "error">(isMock ? "ready" : "idle");
  const [micStatus, setMicStatus] = useState<"idle" | "requesting" | "ready" | "error">(isMock ? "ready" : "idle");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const requestPermissions = async () => {
    setCameraStatus("requesting");
    setMicStatus("requesting");
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setStream(mediaStream);
      setCameraStatus("ready");
      setMicStatus("ready");

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      // Mic level animation simulation
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(mediaStream);
      const analyzer = audioContext.createAnalyser();
      source.connect(analyzer);
      analyzer.fftSize = 256;
      const dataArray = new Uint8Array(analyzer.frequencyBinCount);

      const updateMicLevel = () => {
        analyzer.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        setMicLevel(average);
        requestAnimationFrame(updateMicLevel);
      };
      updateMicLevel();

    } catch (err) {
      setCameraStatus("error");
      setMicStatus("error");
    }
  };

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="w-full max-w-2xl bg-white rounded-3xl border border-[#D8D2C8] p-8 shadow-xl"
    >
      <div className="flex items-center space-x-3 mb-8">
        <div className="bg-[#B8972E]/10 p-2 rounded-xl">
          <Camera className="w-5 h-5 text-[#B8972E]" />
        </div>
        <h2 className="text-2xl font-serif text-[#1A1814]">Hardware Verification</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <div className="space-y-4">
          <div className="relative aspect-video bg-[#1A1814] rounded-2xl overflow-hidden border border-[#D8D2C8] shadow-inner flex items-center justify-center">
            {cameraStatus === "ready" ? (
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera className="w-12 h-12 text-[#3D3A34]/30" />
            )}
            
            <div className="absolute top-4 left-4 flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${cameraStatus === "ready" ? "bg-emerald-500" : "bg-red-500"} animate-pulse`} />
              <span className="text-[10px] font-mono font-bold text-white/70 uppercase">Live Camera Feed</span>
            </div>
          </div>
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-[#3D3A34]/50 uppercase tracking-widest">Video Input</span>
            {cameraStatus === "ready" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : cameraStatus === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-500" />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col justify-between">
          <div className="space-y-6">
            <div className="bg-[#FAF7F2] border border-[#D8D2C8] rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-[#3D3A34]/40 uppercase tracking-widest">Microphone Sensitivity</span>
                <Mic className="w-4 h-4 text-[#B8972E]" />
              </div>
              <div className="flex items-end space-x-1 h-12">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 bg-[#B8972E] rounded-full"
                    animate={{ height: `${Math.min(micLevel * (0.5 + Math.random()), 100)}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  />
                ))}
              </div>
            </div>
            
            <p className="text-sm text-[#3D3A34]/60 leading-relaxed">
              Speak clearly to test your level. Background noise is automatically filtered during the session.
            </p>
          </div>

          <div className="mt-8 flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-[#3D3A34]/50 uppercase tracking-widest">Audio Profile</span>
            {micStatus === "ready" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : micStatus === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-500" />
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {cameraStatus === "ready" || isMock ? (
          <button
            onClick={onComplete}
            className="w-full bg-[#1A1814] text-[#FAF7F2] py-4 rounded-full font-bold transition-all flex items-center justify-center hover:opacity-90"
          >
            {isMock ? "Bypass Hardware (Mock Active)" : "Hardware Ready"} <CheckCircle2 className="ml-2 w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={requestPermissions}
            disabled={cameraStatus === "requesting"}
            className="w-full bg-[#B8972E] text-white py-4 rounded-full font-bold transition-all flex items-center justify-center hover:bg-[#B8972E]/90 disabled:opacity-50"
          >
            {cameraStatus === "requesting" ? (
              <RefreshCw className="mr-2 w-5 h-5 animate-spin" />
            ) : (
              <Camera className="mr-2 w-5 h-5" />
            )}
            {cameraStatus === "error" ? "Retry Permissions" : "Enable Camera & mic"}
          </button>
        )}
      </div>
    </motion.div>
  );
}
