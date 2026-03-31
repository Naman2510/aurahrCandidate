"use client";

import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface EyelineProctorProps {
  onViolation?: (count: number) => void;
}

export default function EyelineProctor({ onViolation }: EyelineProctorProps) {
  const router = useRouter();
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isEyelineLost, setIsEyelineLost] = useState(false);
  const [timer, setTimer] = useState(10);
  const [violationCount, setViolationCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const requestRef = useRef<number>(null);

  // Initialize detector
  useEffect(() => {
    async function loadModels() {
      // Use a known CDN for models to avoid manual file management in public/
      const MODEL_URL = "https://justadudewhohacks.github.io/face-api.js/models";
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      ]);
      setIsModelLoaded(true);
    }
    loadModels();
  }, []);

  // Set up camera
  useEffect(() => {
    async function setupCamera() {
      if (!videoRef.current) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: false,
        });
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
        };
      } catch (err) {
        console.error("Camera access denied for Proctoring:", err);
      }
    }
    setupCamera();
  }, []);

  // Detection loop
  useEffect(() => {
    if (!isModelLoaded || !videoRef.current) return;

    async function detect() {
      if (!videoRef.current || !isModelLoaded) return;

      const result = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      if (result) {
        const landmarks = result.landmarks;
        const nose = landmarks.getNose();
        const leftEye = landmarks.getLeftEye();
        const rightEye = landmarks.getRightEye();

        // Calculate face center vs eye center
        const eyeCenter = (leftEye[0].x + rightEye[3].x) / 2;
        const faceCenter = nose[0].x;
        
        // Simple gaze/orientation check
        const offset = Math.abs(eyeCenter - faceCenter);
        const threshold = (rightEye[3].x - leftEye[0].x) * 0.15; // 15% of eye width as allowed deviation

        // If offset is too large, the head is likely turned
        const isLookingAway = offset > threshold;
        
        setIsEyelineLost(isLookingAway);
      } else {
        // No face detected
        setIsEyelineLost(true);
      }

      requestRef.current = requestAnimationFrame(detect);
    }

    detect();
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isModelLoaded]);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isEyelineLost) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setViolationCount((c) => {
               const next = c + 1;
               if (onViolation) onViolation(next);
               
               // SESSION TERMINATION: Redirect after 3 warnings
               if (next >= 3) {
                  setTimeout(() => router.push("/"), 2000);
               }
               
               return next;
            });
            return 10; // reset
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setTimer(10);
    }
    return () => clearInterval(interval);
  }, [isEyelineLost, onViolation]);

  return (
    <div className="relative">
      {/* Hidden processing area */}
      <video ref={videoRef} className="hidden" playsInline muted />

      {/* Warning UI */}
      <AnimatePresence>
        {isEyelineLost && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md"
          >
            <div className={`shadow-2xl rounded-2xl p-6 border transition-all duration-500 flex items-center space-x-6 ${violationCount >= 3 ? 'bg-black border-red-500' : violationCount > 0 ? 'bg-orange-600 border-orange-400/50 shadow-orange-500/40' : 'bg-red-600 border-red-400/50 shadow-red-500/40'}`}>
              <div className={`p-3 rounded-full animate-pulse ${violationCount >= 3 ? 'bg-red-500/20' : 'bg-white/20'}`}>
                <AlertCircle className={`w-8 h-8 ${violationCount >= 3 ? 'text-red-500' : 'text-white'}`} />
              </div>
              <div className="flex-1">
                <div className={`font-bold text-2xl uppercase tracking-tighter mb-1 ${violationCount >= 3 ? 'text-red-500' : 'text-white'}`}>
                  {violationCount >= 3 ? "Session Terminated" : violationCount > 0 ? "Violation Recorded" : "Eyeline Lost"}
                </div>
                <p className="text-white/90 text-sm font-medium leading-tight">
                  {violationCount >= 3 
                    ? "Maximum integrity violations reached. You are being disqualified from this session."
                    : violationCount > 0 
                      ? `Warning ${violationCount}/3 given. Frequent focus loss may lead to session termination.`
                      : "Please keep your focus on the screen. Interview will be flagged in " + timer + "s."}
                </p>
                {violationCount > 0 && (
                   <div className={`mt-2 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded inline-block ${violationCount >= 3 ? 'bg-red-500/20 text-red-500' : 'bg-black/10 text-white/50'}`}>
                     {violationCount >= 3 ? "Immediate Disqualification" : "Integrity Score Impacted"}
                   </div>
                )}
              </div>
              {violationCount < 3 && (
                <div className="bg-black/20 w-16 h-16 rounded-full flex items-center justify-center border-2 border-white/30 backdrop-blur-sm">
                  <span className="text-white font-black text-2xl tabular-nums">
                    {timer}s
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
