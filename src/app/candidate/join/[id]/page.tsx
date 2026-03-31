"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import CandidatePortal from "@/components/candidate/CandidatePortal";
import { Loader2 } from "lucide-react";

export default function JoinInterviewPage() {
  const params = useParams();
  const id = params.id as string;
  const [candidate, setCandidate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCandidate() {
      try {
        const res = await fetch(`/api/candidates/${id}`);
        const data = await res.json();
        if (data.success) {
          setCandidate(data.candidate);
        } else {
          setError(data.error || "Candidate not found");
        }
      } catch (err) {
        setError("Failed to load candidate details");
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchCandidate();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#B8972E]" />
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-serif text-[#1A1814] mb-4">Invalid Invitation</h1>
          <p className="text-[#3D3A34]/70 mb-8">{error || "The link you followed may be expired or incorrect."}</p>
          <a href="/" className="bg-[#1A1814] text-[#FAF7F2] px-6 py-3 rounded-full font-medium">Return Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] selection:bg-[#B8972E]/30 overflow-x-hidden">
      <CandidatePortal candidate={candidate} />
    </div>
  );
}
