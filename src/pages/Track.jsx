import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../firebase/firebase';

function Track() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [rtis, setRtis] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRTIs = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'rtis'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setRtis(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error('Error fetching RTIs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRTIs();
  }, [user]);

  const getDaysRemaining = (deadlineDate) => {
    if (!deadlineDate) return null;
    const deadline = deadlineDate.toDate ? deadlineDate.toDate() : new Date(deadlineDate);
    const now = new Date();
    return Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
  };

  const formatDate = (ts) => {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'responded':
        return 'badge-success';
      case 'filed':
        return 'badge-warning';
      default:
        return 'badge-accent';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 md:px-8 py-8" style={{ minHeight: 'calc(100vh - 64px)' }}>
      <div className="max-w-4xl mx-auto">
        <h1 className="font-heading text-2xl md:text-3xl font-bold mb-2" style={{ color: 'var(--text)' }}>
          My RTI Applications
        </h1>
        <p className="text-sm mb-8" style={{ color: 'var(--text2)' }}>
          Track all your filed RTI applications and their deadlines.
        </p>

        {rtis.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-20 text-center">
            <div className="text-4xl mb-4">📋</div>
            <p className="font-heading text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>
              No RTIs yet
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--text2)' }}>
              File your first RTI application to start tracking.
            </p>
            <button onClick={() => navigate('/chat')} className="btn-primary py-2 px-6">
              File RTI Now →
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {rtis.map((rti) => {
              const daysLeft = getDaysRemaining(rti.deadlineDate);
              const isOverdue = daysLeft !== null && daysLeft <= 0;
              const isUrgent = daysLeft !== null && daysLeft > 0 && daysLeft < 5;

              return (
                <div
                  key={rti.id}
                  onClick={() => navigate(`/rti/${rti.id}`)}
                  className="card cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/rti/${rti.id}`)}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Department */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="badge badge-accent">{rti.department}</span>
                        <span className={`badge ${getStatusBadge(rti.status)}`}>
                          {rti.status}
                        </span>
                      </div>

                      {/* Complaint snippet */}
                      <p className="text-sm truncate" style={{ color: 'var(--text)' }}>
                        {rti.complaintText}
                      </p>

                      {/* Date */}
                      <p className="text-xs mt-2" style={{ color: 'var(--text2)' }}>
                        Filed: {formatDate(rti.createdAt)}
                      </p>
                    </div>

                    {/* Days Remaining */}
                    {daysLeft !== null && (
                      <div className="flex-shrink-0 text-right">
                        <div
                          className="text-2xl font-heading font-bold"
                          style={{
                            color: isOverdue
                              ? 'var(--danger)'
                              : isUrgent
                              ? 'var(--warning)'
                              : 'var(--success)',
                          }}
                        >
                          {isOverdue ? 'Overdue' : daysLeft}
                        </div>
                        {!isOverdue && (
                          <p className="text-xs" style={{ color: 'var(--text2)' }}>
                            days left
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Track;
