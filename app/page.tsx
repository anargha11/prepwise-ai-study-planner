"use client";

import { useState } from "react";

export default function Home() {
  const [subject, setSubject] = useState("");
  const [topics, setTopics] = useState("");
  const [examDate, setExamDate] = useState("");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const generatePlan = async () => {
    setLoading(true);

    const generateLocalPlan = (subjectVal: string, topicsVal: string, examDateVal: string) => {
      const topicList = topicsVal
        .split(/,|;|\n/)
        .map(t => t.trim())
        .filter(Boolean);

      const today = new Date();
      let endDate = examDateVal ? new Date(examDateVal) : null;
      let daysLeft = 7;
      if (endDate && !isNaN(endDate.getTime())) {
        const diff = Math.ceil((endDate.setHours(0,0,0,0) - new Date(today).setHours(0,0,0,0)) / (1000 * 60 * 60 * 24));
        daysLeft = Math.max(1, diff);
      }

      // limit study days to sensible range
      const studyDays = Math.min(Math.max(3, daysLeft), 21);
      const perDay = Math.max(1, Math.ceil(topicList.length / studyDays));

      const planBlocks: string[] = [];
      planBlocks.push(`${subjectVal ? subjectVal + ' Study Plan' : 'Study Plan'}:`);
      planBlocks.push(`Duration: ${studyDays} day${studyDays > 1 ? 's' : ''}`);

      for (let d = 0; d < studyDays; d++) {
        const dayDate = new Date();
        dayDate.setDate(today.getDate() + d);
        const dateStr = dayDate.toLocaleDateString();
        const start = d * perDay;
        const slice = topicList.slice(start, start + perDay);

        const estHours = slice.length > 0 ? Math.max(1, Math.round((3 / perDay) * 10) / 10) : 1;

        const lines = [`Day ${d + 1}: ${dateStr} - ~${estHours} hrs`];
        if (slice.length) {
          slice.forEach((t, i) => lines.push(`- ${t} (${Math.max(0.5, Math.round((estHours / slice.length) * 10) / 10)} hrs)`));
        } else {
          lines.push('- Revision and practice questions');
        }

        planBlocks.push(lines.join('\n'));
      }

      planBlocks.push('Revision: Last day - quick recap of all topics.');
      return planBlocks.join('\n\n');
    };

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          topics,
          examDate,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.plan) {
          setPlan(data.plan);
        } else {
          setPlan(generateLocalPlan(subject, topics, examDate));
        }
      } else {
        setPlan(generateLocalPlan(subject, topics, examDate));
      }
    } catch (error) {
      setPlan(generateLocalPlan(subject, topics, examDate));
    }

    setLoading(false);
  };

  const formatPlan = (text: string | null) => {
    if (!text) return null;
    const blocks = text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
    return blocks.map((block, i) => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length === 0) return null;
      const first = lines[0];
      const isHeading = /^(Day|Week|Section|Topic|Revision)\b/i.test(first) || first.endsWith(':');

      if (isHeading) {
        return (
          <div key={i} className="mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-100">{first.replace(/:$/, '')}</h3>
            {lines.slice(1).map((ln, j) => (
              <p key={j} className="text-sm text-slate-700 dark:text-slate-200 mt-1">{ln}</p>
            ))}
          </div>
        );
      }

      if (lines.every(l => /^(\d+\.|-|\*)\s+/.test(l))) {
        return (
          <ul key={i} className="list-disc list-inside text-slate-700 dark:text-slate-200 mb-3">
            {lines.map((ln, j) => (
              <li key={j}>{ln.replace(/^(\d+\.|-|\*)\s+/, '')}</li>
            ))}
          </ul>
        );
      }

      return (
        <p key={i} className="text-sm text-slate-700 dark:text-slate-200 mb-3">{block}</p>
      );
    });
  };

  
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-xl shadow p-8">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">📚 PrepWise AI</h1>
        <p className="text-sm text-slate-500 dark:text-slate-300 mb-6">Smart AI study planner — quick, simple, effective</p>

        <form onSubmit={(e) => { e.preventDefault(); generatePlan(); }} className="space-y-4">
          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300">Subject</label>
            <input
              type="text"
              placeholder="Enter subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 block w-full p-3 border border-slate-200 rounded-lg bg-white dark:bg-slate-700"
            />
          </div>

          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300">Topics</label>
            <textarea
              rows={4}
              placeholder="Enter topics (comma separated)"
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              className="mt-1 block w-full p-3 border border-slate-200 rounded-lg bg-white dark:bg-slate-700"
            />
          </div>

          <div>
            <label className="text-sm text-slate-600 dark:text-slate-300">Exam Date</label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="mt-1 block w-full p-3 border border-slate-200 rounded-lg bg-white dark:bg-slate-700"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold disabled:opacity-60"
            >
              {loading ? "Generating..." : "Generate Study Plan"}
            </button>

            <button
              type="button"
              onClick={() => { setSubject(""); setTopics(""); setExamDate(""); setPlan(""); }}
              className="px-4 py-3 border rounded-lg text-sm text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>

          <div className="mt-4">
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-lg p-4 min-h-[120px]">
              {plan ? (
                <div className="prose dark:prose-invert max-w-none">{formatPlan(plan)}</div>
              ) : (
                <p className="text-sm text-slate-400">Output will appear here after you generate the plan.</p>
              )}
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}