import { Link, useNavigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { useState } from 'react';

function Navbar() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 h-16 flex items-center justify-between px-6 border-b"
         style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 no-underline">
        <div className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold"
             style={{ background: 'var(--accent)', color: '#fff' }}>
          R
        </div>
        <span className="font-heading text-xl font-bold" style={{ color: 'var(--text)' }}>
          RTI<span style={{ color: 'var(--accent)' }}>saathi</span>
        </span>
      </Link>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center gap-6">
        {user && (
          <>
            <Link to="/chat" className="text-sm font-medium hover:opacity-80"
                  style={{ color: 'var(--text2)' }}>
              File RTI
            </Link>
            <Link to="/track" className="text-sm font-medium hover:opacity-80"
                  style={{ color: 'var(--text2)' }}>
              Track
            </Link>
          </>
        )}

        {user ? (
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                 style={{ background: 'var(--accent)', color: '#fff' }}>
              {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4">
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login">
            <button className="btn-primary text-sm py-2 px-5">Login</button>
          </Link>
        )}
      </div>

      {/* Mobile Hamburger */}
      <button
        className="md:hidden flex flex-col gap-1 p-2"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        <span className="block w-5 h-0.5 rounded" style={{ background: 'var(--text)' }} />
        <span className="block w-5 h-0.5 rounded" style={{ background: 'var(--text)' }} />
        <span className="block w-5 h-0.5 rounded" style={{ background: 'var(--text)' }} />
      </button>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="absolute top-16 left-0 right-0 border-b p-4 flex flex-col gap-3 md:hidden"
             style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
          {user && (
            <>
              <Link to="/chat" onClick={() => setMenuOpen(false)}
                    className="text-sm font-medium py-2" style={{ color: 'var(--text2)' }}>
                File RTI
              </Link>
              <Link to="/track" onClick={() => setMenuOpen(false)}
                    className="text-sm font-medium py-2" style={{ color: 'var(--text2)' }}>
                Track
              </Link>
            </>
          )}
          {user ? (
            <button onClick={() => { handleLogout(); setMenuOpen(false); }}
                    className="btn-secondary text-sm py-2 px-4 w-full">
              Logout
            </button>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)}>
              <button className="btn-primary text-sm py-2 px-5 w-full">Login</button>
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
