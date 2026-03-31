import { NextResponse } from 'next/server';
import { getStructuredAIResponse } from '@/lib/neev';
import { getDb, saveDb } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { candidateId } = await req.json();

    if (!candidateId) {
      return NextResponse.json({ error: "Candidate ID is required" }, { status: 400 });
    }

    const db = await getDb();
    const candidate = db.candidates.find(c => c.id === candidateId);

    if (!candidate) {
      return NextResponse.json({ error: "Candidate not found" }, { status: 404 });
    }

    const assessments = candidate.assessments || [];
    if (assessments.length === 0) {
      return NextResponse.json({ error: "No interview data found for this candidate" }, { status: 400 });
    }

    const interviewData = assessments.map(a => `Q: ${a.question}\nA: ${a.answer}\nScore: ${a.technicalScore}% (Sentiment: ${a.sentiment})`).join('\n\n');

    const prompt = `
      You are a senior recruitment lead at NexusHR. 
      Summarize the interview for **${candidate.name}** for the role of **${candidate.role}**.
      
      Interview Logs:
      ${interviewData}
      
      Provide:
      1. Overall Score (0-100)
      2. Comprehensive Summary (approx 100 words)
      3. Key Strengths (list)
      4. Areas for Improvement (list)
      5. Final Recommendation: Hire / No Hire / Further Discussion.
    `;

    interface FinalReport {
      overallScore: number;
      summary: string;
      strengths: string[];
      improvementAreas: string[];
      recommendation: string;
    }

    let report = await getStructuredAIResponse<FinalReport>(prompt, 
      "You are a critical but fair recruitment lead. Return JSON."
    );

    // Mock fallback
    if (!report) {
      const avgScore = Math.round(assessments.reduce((acc, a) => acc + a.technicalScore, 0) / assessments.length);
      report = {
        overallScore: avgScore,
        summary: `The candidate demonstrated a solid understanding of the role. Their technical proficiency in specific areas was notable, particularly in how they structured their responses. While there is room for growth in some deep-dive scenarios, they show strong potential.`,
        strengths: ["Clear communication", "Practical technical knowledge"],
        improvementAreas: ["Could go deeper into architectural patterns"],
        recommendation: avgScore >= 80 ? "Hire" : "Further Discussion"
      };
    }

    // Update candidate in DB
    candidate.aiInterviewScore = report.overallScore;
    candidate.aiSummary = report.summary;
    candidate.status = 'Screened';
    
    await saveDb(db);

    return NextResponse.json({ success: true, report });

  } catch (error: any) {
    console.error("AI Finalize Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
