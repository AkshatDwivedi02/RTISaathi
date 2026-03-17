import { Link } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase/firebase';

const features = [
  {
    icon: '⚡',
    title: 'Instant Generation',
    desc: 'AI generates a full RTI application in seconds from your plain-language complaint.',
  },
  {
    icon: '🏛️',
    title: 'Dept Mapping',
    desc: 'Automatically identifies the correct government department to file your RTI with.',
  },
  {
    icon: '📄',
    title: 'PDF Download',
    desc: 'Download a professionally formatted, print-ready PDF of your RTI application.',
  },
  {
    icon: '📅',
    title: '30-Day Tracker',
    desc: 'Track your RTI status with automatic 30-day deadline countdown alerts.',
  },
];

const steps = [
  {
    num: '01',
    title: 'Describe Your Problem',
    desc: 'Tell us in your own words what information you need from the government.',
  },
  {
    num: '02',
    title: 'AI Generates RTI',
    desc: 'Our AI drafts a legally formatted RTI application and maps the right department.',
  },
  {
    num: '03',
    title: 'Download & File',
    desc: 'Download the PDF, print it, and file it at the relevant government office.',
  },
];

function Home() {
  const [user] = useAuthState(auth);

  return (
    <div className="min-h-screen">
      {/* ── Hero ────────────────────────────────────── */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 md:py-32">
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold leading-tight max-w-3xl mb-6"
            style={{ color: 'var(--text)' }}>
          File an RTI in{' '}
          <span style={{ color: 'var(--accent)' }}>2 minutes.</span>
          <br />
          Not 2 weeks.
        </h1>
        <p className="text-lg md:text-xl max-w-xl mb-10" style={{ color: 'var(--text2)' }}>
          RTISaathi uses AI to convert your everyday complaint into a legally valid RTI application 
          under the RTI Act 2005 — ready to print and file.
        </p>
        <Link to={user ? '/chat' : '/register'}>
          <button className="btn-primary text-base py-3 px-8">
            File RTI Now →
          </button>
        </Link>
      </section>

      {/* ── Features ────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="font-heading text-2xl md:text-3xl font-bold text-center mb-12"
            style={{ color: 'var(--text)' }}>
          Everything you need to file an RTI
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card text-center">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-heading text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="font-heading text-2xl md:text-3xl font-bold text-center mb-12"
            style={{ color: 'var(--text)' }}>
          How it works
        </h2>
        <div className="flex flex-col md:flex-row gap-8">
          {steps.map((s) => (
            <div key={s.num} className="flex-1 card">
              <div className="font-heading text-3xl font-extrabold mb-3"
                   style={{ color: 'var(--accent)' }}>
                {s.num}
              </div>
              <h3 className="font-heading text-lg font-bold mb-2" style={{ color: 'var(--text)' }}>
                {s.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────── */}
      <footer className="text-center py-8 border-t" style={{ borderColor: 'var(--border)' }}>
        <p className="text-sm" style={{ color: 'var(--text2)' }}>
          © 2025 RTISaathi. Empowering citizens with the Right to Information.
        </p>
      </footer>
    </div>
  );
}

export default Home;
