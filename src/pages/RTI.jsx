import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../firebase/firebase';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const statusOptions = ['draft', 'filed', 'responded'];

function RTI() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user] = useAuthState(auth);
  const [rti, setRti] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchRTI = async () => {
      if (!user) return;
      try {
        const snap = await getDoc(doc(db, 'rtis', id));
        if (snap.exists() && snap.data().userId === user.uid) {
          setRti({ id: snap.id, ...snap.data() });
        } else {
          navigate('/track');
        }
      } catch {
        navigate('/track');
      } finally {
        setLoading(false);
      }
    };
    fetchRTI();
  }, [id, user, navigate]);

  const handleStatusUpdate = async (newStatus) => {
    if (!rti) return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'rtis', rti.id), { status: newStatus });
      setRti({ ...rti, status: newStatus });
    } catch {
      // silent fail
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!rti) return;
    try {
      const res = await axios.post(
        `${API_URL}/api/download-pdf`,
        {
          rti_text: rti.generatedRTI,
          department: rti.department,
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
      // silent fail
    }
  };

  const formatDate = (ts) => {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getDaysRemaining = () => {
    if (!rti?.deadlineDate) return null;
    const deadline = rti.deadlineDate.toDate ? rti.deadlineDate.toDate() : new Date(rti.deadlineDate);
    const now = new Date();
    return Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  if (!rti) return null;

  const daysLeft = getDaysRemaining();

  return (
    <div className="min-h-screen px-4 md:px-8 py-8" style={{ minHeight: 'calc(100vh - 64px)' }}>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <button
          onClick={() => navigate('/track')}
          className="text-sm mb-6 inline-flex items-center gap-1 cursor-pointer"
          style={{ color: 'var(--text2)', background: 'none', border: 'none' }}
        >
          ← Back to Tracker
        </button>

        <div className="flex flex-wrap items-center gap-3 mb-6">
          <span className="badge badge-accent">{rti.department}</span>
          <span className={`badge ${
            rti.status === 'responded' ? 'badge-success' :
            rti.status === 'filed' ? 'badge-warning' : 'badge-accent'
          }`}>
            {rti.status}
          </span>
          {daysLeft !== null && (
            <span className={`badge ${daysLeft < 5 ? 'badge-danger' : daysLeft < 15 ? 'badge-warning' : 'badge-success'}`}>
              {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
            </span>
          )}
        </div>

        {/* Dates */}
        <div className="flex flex-wrap gap-6 mb-6">
          <div>
            <p className="text-xs mb-1" style={{ color: 'var(--text2)' }}>Filed on</p>
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{formatDate(rti.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs mb-1" style={{ color: 'var(--text2)' }}>Deadline</p>
            <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{formatDate(rti.deadlineDate)}</p>
          </div>
        </div>

        {/* RTI Text */}
        <div className="card mb-6">
          <h3 className="font-heading text-sm font-bold mb-4" style={{ color: 'var(--text2)' }}>
            RTI APPLICATION
          </h3>
          <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>
            {rti.generatedRTI}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mb-6">
          <button onClick={handleDownloadPDF} className="btn-primary py-3">
            📄 Download PDF
          </button>
        </div>

        {/* Status Update */}
        <div className="card">
          <h3 className="font-heading text-sm font-bold mb-4" style={{ color: 'var(--text2)' }}>
            UPDATE STATUS
          </h3>
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((s) => (
              <button
                key={s}
                onClick={() => handleStatusUpdate(s)}
                disabled={updating || rti.status === s}
                className={`text-sm py-2 px-4 rounded-lg font-medium transition-colors ${
                  rti.status === s
                    ? 'opacity-50 cursor-default'
                    : 'cursor-pointer'
                }`}
                style={{
                  background: rti.status === s ? 'var(--accent)' : 'var(--bg3)',
                  color: rti.status === s ? '#fff' : 'var(--text2)',
                  border: `1px solid ${rti.status === s ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RTI;
