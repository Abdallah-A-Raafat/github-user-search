import Search from './components/Search';

function App() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--ink)' }}>
      {/* Header */}
      <header style={{ borderBottom: '1px solid var(--wire)' }}>
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span style={{
              fontFamily: 'DM Serif Display, serif',
              fontSize: '22px',
              color: 'var(--chalk)',
            }}>
              GitHub<span style={{ color: 'var(--acid)' }}>.</span>Explorer
            </span>
          </div>
          <a
            href="https://github.com/Abdallah-A-Raafat"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs font-medium px-4 py-2 rounded transition-all duration-200"
            style={{
              border: '1px solid var(--wire-2)',
              color: 'var(--chalk-2)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd"/>
            </svg>
            Built by Abdallah
          </a>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <p className="text-xs font-medium tracking-widest mb-4 flex items-center justify-center gap-3"
          style={{ color: 'var(--acid)', fontFamily: 'Inter, sans-serif', letterSpacing: '0.12em' }}>
          <span className="inline-block w-6 h-px" style={{ background: 'var(--acid)' }} />
          GITHUB USER EXPLORER
          <span className="inline-block w-6 h-px" style={{ background: 'var(--acid)' }} />
        </p>
        <h1 style={{
          fontFamily: 'DM Serif Display, serif',
          fontSize: 'clamp(36px, 6vw, 72px)',
          color: 'var(--chalk)',
          lineHeight: 1.1,
          letterSpacing: '-0.01em',
        }}>
          Find any developer<br />
          <span style={{ color: 'var(--acid)' }}>on GitHub.</span>
        </h1>
        <p className="mt-4 text-base max-w-md mx-auto" style={{ color: 'var(--chalk-3)', fontFamily: 'Inter, sans-serif' }}>
          Search by username, location, or repo count. Explore profiles and repositories instantly.
        </p>
      </div>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-6 pb-20">
        <Search />
      </main>
    </div>
  );
}

export default App;