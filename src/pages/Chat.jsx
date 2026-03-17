import { useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const examplePrompts = [
  "My road hasn't been repaired in 2 years",
  "I want to know how my school's mid-day meal budget was spent",
  "My ration card application has been pending for 6 months",
];

const languages = ['English', 'Hindi', 'Tamil', 'Bengali'];

function Chat() {
  const [user] = useAuthState(auth);
  const [complaint, setComplaint] = useState('');
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!complaint.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    setSaved(false);

    try {
      const res = await axios.post(`${API_URL}/api/generate-rti`, {
        complaint,
        language,
        name: user?.displayName || user?.email || 'Citizen',
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate RTI. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!result) return;
    try {
      const res = await axios.post(
        `${API_URL}/api/download-pdf`,
        {
          rti_text: result.rti_text,
          department: result.department,
          name: user?.displayName || user?.email || 'Citizen',
        },
        { responseType: 'blob' }
      );
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'RTI_Application.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download PDF.');
    }
  };

  const handleSave = async () => {
    if (!result || !user) return;
    try {
      const now = new Date();
      const deadline = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      await addDoc(collection(db, 'rtis'), {
        userId: user.uid,
        complaintText: complaint,
        language,
        department: result.department,
        generatedRTI: result.rti_text,
        confidence: result.confidence,
        status: 'draft',
        createdAt: serverTimestamp(),
        deadlineDate: Timestamp.fromDate(deadline),
      });
      setSaved(true);
    } catch {
      setError('Failed to save RTI.');
    }
  };

  return (
    <div className="min-h-screen px-4 md:px-8 py-8" style={{ minHeight: 'calc(100vh - 64px)' }}>
      <div className="max-w-7xl mx-auto">
        <h1 className="font-heading text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--text)' }}>
          File an RTI Application
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text2)' }}>
          Describe your problem and our AI will draft a legally formatted RTI for you.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* ── Left Panel: Input ──────────────────── */}
          <div className="flex flex-col gap-6">
            {/* Example Chips */}
            <div>
              <label className="block text-xs font-medium mb-3" style={{ color: 'var(--text2)' }}>
                Try an example
              </label>
              <div className="flex flex-wrap gap-2">
                {examplePrompts.map((p) => (
                  <button
                    key={p}
                    onClick={() => setComplaint(p)}
                    className="text-xs px-3 py-2 rounded-lg transition-colors cursor-pointer"
                    style={{
                      background: 'var(--bg3)',
                      border: '1px solid var(--border)',
                      color: 'var(--text2)',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.borderColor = 'var(--accent)';
                      e.target.style.color = 'var(--text)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.borderColor = 'var(--border)';
                      e.target.style.color = 'var(--text2)';
                    }}
                  >
                    "{p}"
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text2)' }}>
                Your complaint
              </label>
              <textarea
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Describe your problem in plain language..."
                rows={8}
                className="input-field resize-none"
                style={{ minHeight: '160px' }}
              />
            </div>

            {/* Language Selector */}
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text2)' }}>
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="input-field cursor-pointer"
                style={{ appearance: 'none' }}
              >
                {languages.map((l) => (
                  <option key={l} value={l} style={{ background: 'var(--bg3)', color: 'var(--text)' }}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading || !complaint.trim()}
              className="btn-primary py-3"
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Generating...
                </>
              ) : (
                'Generate RTI →'
              )}
            </button>

            {error && (
              <p className="text-sm px-3 py-2 rounded-lg"
                 style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </p>
            )}
          </div>

          {/* ── Right Panel: Output ─────────────────── */}
          <div>
            {loading && (
              <div className="card flex flex-col items-center justify-center py-20">
                <div className="spinner spinner-lg mb-4" />
                <p className="text-sm" style={{ color: 'var(--text2)' }}>
                  AI is generating your RTI application...
                </p>
              </div>
            )}

            {!loading && !result && (
              <div className="card flex flex-col items-center justify-center py-20 text-center">
                <div className="text-4xl mb-4">📝</div>
                <p className="font-heading text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>
                  Your RTI will appear here
                </p>
                <p className="text-sm max-w-xs" style={{ color: 'var(--text2)' }}>
                  Describe your problem on the left and click "Generate RTI" to get started.
                </p>
              </div>
            )}

            {!loading && result && (
              <div className="flex flex-col gap-4">
                {/* Department + Confidence */}
                <div className="flex flex-wrap items-center gap-3">
                  <span className="badge badge-accent">{result.department}</span>
                  <span className={`badge ${
                    result.confidence === 'High' ? 'badge-success' :
                    result.confidence === 'Medium' ? 'badge-warning' : 'badge-danger'
                  }`}>
                    {result.confidence} Confidence
                  </span>
                </div>

                {/* RTI Preview */}
                <div className="card" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  <h3 className="font-heading text-sm font-bold mb-4" style={{ color: 'var(--text2)' }}>
                    GENERATED RTI APPLICATION
                  </h3>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
                    {result.rti_text}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button onClick={handleDownloadPDF} className="btn-primary py-3 flex-1 min-w-[160px]">
                    📄 Download PDF
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saved}
                    className={`py-3 flex-1 min-w-[160px] ${saved ? 'btn-secondary opacity-60' : 'btn-secondary'}`}
                  >
                    {saved ? '✓ Saved' : '💾 Save to My RTIs'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Chat;
