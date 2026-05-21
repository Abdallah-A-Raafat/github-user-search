import { useState, useMemo } from 'react';
import ProfileCard from './profilecard';
import { fetchUsers, fetchUserData, fetchUserRepos } from '../services/githubService';

// ── Language colors ─────────────────────────────────────────────
const LANG_COLORS = {
  JavaScript:'#f7df1e', TypeScript:'#3178c6', Python:'#3572A5',
  Java:'#b07219', 'C++':'#f34b7d', C:'#555555', Go:'#00ADD8',
  Rust:'#dea584', Ruby:'#701516', Swift:'#ffac45', Kotlin:'#A97BFF',
  HTML:'#e34c26', CSS:'#563d7c', Shell:'#89e051', Dart:'#00B4AB',
  Vue:'#41b883', Svelte:'#ff3e00', PHP:'#777bb4', 'C#':'#239120',
};
const lc = (l) => LANG_COLORS[l] || '#c8ff00';

// ── Shared styles ───────────────────────────────────────────────
const inputStyle = {
  background: 'var(--ink-3)', border: '1px solid var(--wire-2)',
  color: 'var(--chalk)', borderRadius: '8px', padding: '10px 14px',
  fontSize: '14px', width: '100%', fontFamily: 'Inter, sans-serif',
  transition: 'border-color 0.2s',
};
const labelStyle = {
  display: 'block', fontSize: '11px', fontWeight: '500',
  letterSpacing: '0.08em', textTransform: 'uppercase',
  color: 'var(--chalk-3)', marginBottom: '6px', fontFamily: 'Inter, sans-serif',
};

// ── Skeleton ────────────────────────────────────────────────────
const Skeleton = ({ className }) => (
  <div className={`animate-pulse-slow rounded ${className}`}
    style={{ background: 'var(--wire-2)' }} />
);

// ── Language Bar Chart ──────────────────────────────────────────
const LangChart = ({ repos }) => {
  const langMap = useMemo(() => {
    const map = {};
    repos.forEach(r => { if (r.language) map[r.language] = (map[r.language] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 7);
  }, [repos]);

  if (!langMap.length) return null;
  const total = langMap.reduce((s, [, v]) => s + v, 0);

  return (
    <div>
      <h3 className="text-xs tracking-widest uppercase font-semibold mb-3"
        style={{ color: 'var(--chalk-3)', fontFamily: 'Inter, sans-serif' }}>
        Language Breakdown
      </h3>
      <div className="flex h-2 rounded-full overflow-hidden mb-3 gap-px">
        {langMap.map(([lang, count]) => (
          <div key={lang} title={`${lang}: ${Math.round((count/total)*100)}%`}
            style={{ width: `${(count/total)*100}%`, background: lc(lang) }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {langMap.map(([lang, count]) => (
          <span key={lang} className="flex items-center gap-1.5 text-xs"
            style={{ color: 'var(--chalk-2)', fontFamily: 'Inter, sans-serif' }}>
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: lc(lang) }} />
            {lang}
            <span style={{ color: 'var(--chalk-3)' }}>{Math.round((count/total)*100)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ── Repo Card ───────────────────────────────────────────────────
const RepoCard = ({ repo }) => (
  <a href={repo.html_url} target="_blank" rel="noopener noreferrer"
    className="block p-4 rounded-lg transition-all duration-200 group"
    style={{ background: 'var(--ink)', border: '1px solid var(--wire)' }}
    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--acid)'}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--wire)'}
  >
    <div className="flex items-start justify-between gap-2 mb-1.5">
      <span className="text-sm font-semibold group-hover:underline truncate"
        style={{ color: 'var(--acid)', fontFamily: 'Inter, sans-serif' }}>
        {repo.name}
      </span>
      <svg className="w-3 h-3 flex-shrink-0 mt-0.5" style={{ color: 'var(--chalk-3)' }}
        viewBox="0 0 16 16" fill="none">
        <path d="M3 13L13 3M13 3H6M13 3V10" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
    {repo.description && (
      <p className="text-xs leading-relaxed mb-2 line-clamp-2"
        style={{ color: 'var(--chalk-3)', fontFamily: 'Inter, sans-serif' }}>
        {repo.description}
      </p>
    )}
    <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--chalk-3)' }}>
      {repo.language && (
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: lc(repo.language) }} />
          {repo.language}
        </span>
      )}
      <span>⭐ {repo.stargazers_count}</span>
      <span>🍴 {repo.forks_count}</span>
      {repo.open_issues_count > 0 && <span>🐛 {repo.open_issues_count}</span>}
    </div>
  </a>
);

// ── Stat Box ────────────────────────────────────────────────────
const Stat = ({ label, value }) => (
  <div className="text-center px-2 py-3 rounded-lg" style={{ background: 'var(--wire)' }}>
    <div className="text-lg font-bold"
      style={{ color: 'var(--acid)', fontFamily: 'DM Serif Display, serif' }}>
      {(value || 0).toLocaleString()}
    </div>
    <div className="text-xs mt-0.5"
      style={{ color: 'var(--chalk-3)', fontFamily: 'Inter, sans-serif' }}>{label}</div>
  </div>
);

// ── User Detail Slide-over ──────────────────────────────────────
const UserDetail = ({ user, repos, loading, onClose, onCompare, compareMode }) => {
  const [repoSort, setRepoSort] = useState('updated');
  const [copied, setCopied]     = useState(false);
  const [showCard, setShowCard] = useState(false);

  const sortedRepos = useMemo(() => {
    if (!repos.length) return [];
    return [...repos].sort((a, b) => {
      if (repoSort === 'stars') return b.stargazers_count - a.stargazers_count;
      if (repoSort === 'forks') return b.forks_count - a.forks_count;
      return new Date(b.updated_at) - new Date(a.updated_at);
    }).slice(0, 8);
  }, [repos, repoSort]);

  const copyUsername = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.login);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-start justify-end"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}>
        <div className="h-full w-full max-w-md overflow-y-auto animate-slide-in"
          style={{ background: 'var(--ink-2)', borderLeft: '1px solid var(--wire-2)' }}
          onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 sticky top-0 z-10"
          style={{ background: 'var(--ink-2)', borderBottom: '1px solid var(--wire)' }}>
          <span className="text-xs tracking-widest uppercase"
            style={{ color: 'var(--chalk-3)', fontFamily: 'Inter, sans-serif' }}>Profile</span>
          <div className="flex items-center gap-2">
            {!compareMode && user && (
              <button onClick={() => onCompare(user)}
                className="text-xs px-3 py-1.5 rounded font-medium transition-all duration-200"
                style={{ background: 'var(--wire)', color: 'var(--chalk-2)',
                  fontFamily: 'Inter, sans-serif', border: '1px solid var(--wire-2)', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.background='var(--acid)'; e.currentTarget.style.color='var(--ink)'; }}
                onMouseLeave={e => { e.currentTarget.style.background='var(--wire)'; e.currentTarget.style.color='var(--chalk-2)'; }}>
                + Compare
              </button>
            )}
            <button onClick={onClose} style={{ color:'var(--chalk-3)', background:'none', border:'none', cursor:'pointer', padding:'4px' }}
              onMouseEnter={e => e.currentTarget.style.color='var(--chalk)'}
              onMouseLeave={e => e.currentTarget.style.color='var(--chalk-3)'}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="space-y-4">
              <div className="flex gap-4">
                <Skeleton className="w-20 h-20 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-full" />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">{[...Array(4)].map((_,i)=><Skeleton key={i} className="h-16"/>)}</div>
              <Skeleton className="h-10 w-full" />
              {[...Array(3)].map((_,i)=><Skeleton key={i} className="h-20"/>)}
            </div>
          ) : user ? (
            <div className="space-y-5">
              {/* Avatar + name */}
              <div className="flex gap-4 items-start">
                <img src={user.avatar_url} alt={user.login}
                  className="w-20 h-20 rounded-full flex-shrink-0"
                  style={{ border: '2px solid var(--wire-2)' }} />
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl leading-tight truncate"
                    style={{ color: 'var(--chalk)', fontFamily: 'DM Serif Display, serif' }}>
                    {user.name || user.login}
                  </h2>
                  <button onClick={copyUsername}
                    className="text-sm mb-1.5 flex items-center gap-1.5"
                    style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif',
                      background:'none', border:'none', cursor:'pointer', padding:0 }}>
                    @{user.login}
                    <span style={{ color: copied ? 'var(--acid)' : 'var(--chalk-3)', fontSize:'10px' }}>
                      {copied ? '✓ copied' : '⎘'}
                    </span>
                  </button>
                  {user.bio && (
                    <p className="text-sm leading-relaxed"
                      style={{ color:'var(--chalk-2)', fontFamily:'Inter, sans-serif' }}>
                      {user.bio}
                    </p>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-2">
                <Stat label="Repos"     value={user.public_repos} />
                <Stat label="Followers" value={user.followers} />
                <Stat label="Following" value={user.following} />
                <Stat label="Gists"     value={user.public_gists} />
              </div>

              {/* Meta */}
              <div className="flex flex-col gap-1.5">
                {[
                  user.location         && { icon:'📍', text: user.location },
                  user.company          && { icon:'🏢', text: user.company },
                  user.created_at       && { icon:'📅', text:`Joined ${new Date(user.created_at).toLocaleDateString('en-US',{month:'long',year:'numeric'})}` },
                  user.blog             && { icon:'🔗', text: user.blog, href: user.blog.startsWith('http') ? user.blog : `https://${user.blog}` },
                  user.twitter_username && { icon:'𝕏',  text:`@${user.twitter_username}`, href:`https://twitter.com/${user.twitter_username}` },
                ].filter(Boolean).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm"
                    style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
                    <span>{item.icon}</span>
                    {item.href
                      ? <a href={item.href} target="_blank" rel="noopener noreferrer"
                          className="truncate hover:underline" style={{ color:'var(--acid)' }}>
                          {item.text}
                        </a>
                      : <span className="truncate">{item.text}</span>
                    }
                  </div>
                ))}
              </div>

              {/* GitHub CTA */}
              <a href={user.html_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded text-sm font-semibold transition-all duration-200 hover:opacity-90"
                style={{ background:'var(--acid)', color:'var(--ink)', fontFamily:'Inter, sans-serif' }}>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd"/>
                </svg>
                View on GitHub
              </a>

              {/* Generate Card button */}
              <button
                onClick={() => setShowCard(true)}
                className="flex items-center justify-center gap-2 w-full py-3 rounded text-sm font-semibold transition-all duration-200"
                style={{ background:'var(--ink-3)', border:'1px solid var(--acid)', color:'var(--acid)', fontFamily:'Inter, sans-serif', cursor:'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(200,255,0,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'var(--ink-3)'; }}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Generate Profile Card
              </button>

              {/* Language chart */}
              {repos.length > 0 && (
                <div className="p-4 rounded-lg" style={{ background:'var(--ink-3)', border:'1px solid var(--wire)' }}>
                  <LangChart repos={repos} />
                </div>
              )}

              {/* Repos with sort tabs */}
              {repos.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs tracking-widest uppercase font-semibold"
                      style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
                      Repositories
                    </h3>
                    <div className="flex gap-1">
                      {['updated','stars','forks'].map(s => (
                        <button key={s} onClick={() => setRepoSort(s)}
                          className="text-xs px-2 py-1 rounded capitalize"
                          style={{
                            fontFamily:'Inter, sans-serif', cursor:'pointer',
                            background: repoSort===s ? 'var(--acid)' : 'var(--wire)',
                            color: repoSort===s ? 'var(--ink)' : 'var(--chalk-3)',
                            border:'none', transition:'all 0.15s',
                          }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    {sortedRepos.map(repo => <RepoCard key={repo.id} repo={repo} />)}
                  </div>
                </div>
              )}
            </div>
          ) : null}
          </div>
        </div>
      </div>

      {/* Profile Card modal */}
      {showCard && user && (
        <ProfileCard user={user} repos={repos} onClose={() => setShowCard(false)} />
      )}
    </>
  );
};

// ── Compare Panel ───────────────────────────────────────────────
const ComparePanel = ({ userA, userB, reposA, reposB, onClose }) => {
  if (!userA || !userB) return null;

  const fields = [
    { label:'Repositories', key:'public_repos' },
    { label:'Followers',    key:'followers' },
    { label:'Following',    key:'following' },
    { label:'Gists',        key:'public_gists' },
  ];

  const topLang = (repos) => {
    const map = {};
    repos.forEach(r => { if (r.language) map[r.language] = (map[r.language]||0)+1; });
    return Object.entries(map).sort((a,b)=>b[1]-a[1])[0]?.[0] || '—';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background:'rgba(0,0,0,0.8)', backdropFilter:'blur(4px)' }}
      onClick={onClose}>
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden animate-fade-up"
        style={{ background:'var(--ink-2)', border:'1px solid var(--wire-2)' }}
        onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom:'1px solid var(--wire)' }}>
          <h2 style={{ fontFamily:'DM Serif Display, serif', fontSize:'22px', color:'var(--chalk)' }}>
            Head-to-Head
          </h2>
          <button onClick={onClose}
            style={{ color:'var(--chalk-3)', background:'none', border:'none', cursor:'pointer' }}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* User avatars */}
        <div className="grid grid-cols-3 gap-4 px-6 pt-5 pb-4"
          style={{ borderBottom:'1px solid var(--wire)' }}>
          <div className="text-center">
            <img src={userA.avatar_url} alt={userA.login}
              className="w-14 h-14 rounded-full mx-auto mb-2"
              style={{ border:'2px solid var(--acid)' }} />
            <p className="text-sm font-semibold" style={{ color:'var(--chalk)', fontFamily:'Inter, sans-serif' }}>
              {userA.login}
            </p>
          </div>
          <div className="flex items-center justify-center">
            <span style={{ fontFamily:'DM Serif Display, serif', fontSize:'28px', color:'var(--acid)' }}>VS</span>
          </div>
          <div className="text-center">
            <img src={userB.avatar_url} alt={userB.login}
              className="w-14 h-14 rounded-full mx-auto mb-2"
              style={{ border:'2px solid var(--wire-2)' }} />
            <p className="text-sm font-semibold" style={{ color:'var(--chalk)', fontFamily:'Inter, sans-serif' }}>
              {userB.login}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="px-6 py-5 space-y-4">
          {fields.map(({ label, key }) => {
            const a = userA[key]||0, b = userB[key]||0, max = Math.max(a,b,1);
            return (
              <div key={key}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm font-semibold"
                    style={{ color: a>=b ? 'var(--acid)':'var(--chalk-2)', fontFamily:'Inter, sans-serif' }}>
                    {a.toLocaleString()}
                  </span>
                  <span className="text-xs uppercase tracking-wider"
                    style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
                    {label}
                  </span>
                  <span className="text-sm font-semibold"
                    style={{ color: b>a ? 'var(--acid)':'var(--chalk-2)', fontFamily:'Inter, sans-serif' }}>
                    {b.toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-1 h-1.5">
                  <div className="flex-1 flex justify-end overflow-hidden rounded-l-full"
                    style={{ background:'var(--wire)' }}>
                    <div className="h-full rounded-l-full transition-all duration-700"
                      style={{ width:`${(a/max)*100}%`, background: a>=b ? 'var(--acid)':'var(--chalk-3)' }} />
                  </div>
                  <div className="flex-1 overflow-hidden rounded-r-full" style={{ background:'var(--wire)' }}>
                    <div className="h-full rounded-r-full transition-all duration-700"
                      style={{ width:`${(b/max)*100}%`, background: b>a ? 'var(--acid)':'var(--chalk-3)' }} />
                  </div>
                </div>
              </div>
            );
          })}

          {/* Top language row */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="text-center p-3 rounded-lg" style={{ background:'var(--wire)' }}>
              <span className="flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: lc(topLang(reposA)) }} />
                <span className="text-xs font-medium" style={{ color:'var(--chalk)', fontFamily:'Inter, sans-serif' }}>
                  {topLang(reposA)}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-center">
              <span className="text-xs uppercase tracking-wider"
                style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
                Top Lang
              </span>
            </div>
            <div className="text-center p-3 rounded-lg" style={{ background:'var(--wire)' }}>
              <span className="flex items-center justify-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: lc(topLang(reposB)) }} />
                <span className="text-xs font-medium" style={{ color:'var(--chalk)', fontFamily:'Inter, sans-serif' }}>
                  {topLang(reposB)}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main Search ─────────────────────────────────────────────────
const Search = () => {
  const [username, setUsername]             = useState('');
  const [location, setLocation]             = useState('');
  const [minRepos, setMinRepos]             = useState('');
  const [isLoading, setIsLoading]           = useState(false);
  const [users, setUsers]                   = useState([]);
  const [error, setError]                   = useState(null);
  const [page, setPage]                     = useState(1);
  const [totalCount, setTotalCount]         = useState(0);
  const [selectedUser, setSelectedUser]     = useState(null);
  const [userDetails, setUserDetails]       = useState(null);
  const [userRepos, setUserRepos]           = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [compareUser, setCompareUser]       = useState(null);
  const [compareTarget, setCompareTarget]   = useState(null);
  const [compareRepos, setCompareRepos]     = useState([]);
  const [showCompare, setShowCompare]       = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); setError(null); setUsers([]); setTotalCount(0);
    setPage(1); setSelectedUser(null); setUserDetails(null); setUserRepos([]);
    try {
      if (username && !location && !minRepos) {
        try {
          const direct = await fetchUserData(username);
          if (direct) { setUsers([direct]); setTotalCount(1); setIsLoading(false); return; }
        } catch { /* fall through */ }
      }
      const data = await fetchUsers({ username, location, minRepos, page: 1 });
      setUsers(data.items || []); setTotalCount(data.total_count || 0);
    } catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  };

  const handleUserSelect = async (user) => {
    setSelectedUser(user); setLoadingDetails(true);
    setUserDetails(null); setUserRepos([]);
    try {
      let detailed = user;
      if (!user.bio && !user.blog) detailed = await fetchUserData(user.login);
      setUserDetails(detailed);
      const repos = await fetchUserRepos(user.login);
      setUserRepos(repos);
    } catch { /* silently handle */ }
    finally { setLoadingDetails(false); }
  };

  const handleCompare = (user) => {
    setCompareUser(user);
    setSelectedUser(null); setUserDetails(null); setUserRepos([]);
  };

  const handleCompareTarget = async (user) => {
    if (!compareUser) return;
    setLoadingDetails(true);
    try {
      const [detA, reposA, detB, reposB] = await Promise.all([
        fetchUserData(compareUser.login),
        fetchUserRepos(compareUser.login),
        fetchUserData(user.login),
        fetchUserRepos(user.login),
      ]);
      setCompareUser(detA); setCompareRepos(reposA);
      setCompareTarget(detB); setUserRepos(reposB);
      setShowCompare(true);
    } catch { /* silently handle */ }
    finally { setLoadingDetails(false); }
  };

  const handlePageChange = async (newPage) => {
    setIsLoading(true); setError(null); setUsers([]); setPage(newPage);
    try {
      const data = await fetchUsers({ username, location, minRepos, page: newPage });
      setUsers(data.items || []); setTotalCount(data.total_count || 0);
    } catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  };

  const isDisabled = isLoading || (!username && !location && !minRepos);

  return (
    <>
      {/* Compare mode banner */}
      {compareUser && !showCompare && (
        <div className="mb-4 px-4 py-3 rounded-lg flex items-center justify-between"
          style={{ background:'rgba(200,255,0,0.08)', border:'1px solid rgba(200,255,0,0.3)' }}>
          <div className="flex items-center gap-3">
            <img src={compareUser.avatar_url} alt={compareUser.login} className="w-7 h-7 rounded-full"/>
            <span className="text-sm" style={{ color:'var(--chalk-2)', fontFamily:'Inter, sans-serif' }}>
              Comparing <span style={{ color:'var(--acid)', fontWeight:600 }}>@{compareUser.login}</span> — now click another user
            </span>
          </div>
          <button onClick={() => setCompareUser(null)}
            className="text-xs px-2 py-1 rounded"
            style={{ color:'var(--chalk-3)', background:'var(--wire)', border:'none', cursor:'pointer', fontFamily:'Inter, sans-serif' }}>
            Cancel
          </button>
        </div>
      )}

      {/* Search form */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <label style={labelStyle}>Username</label>
            <input type="text" value={username} placeholder="e.g. torvalds"
              onChange={e => setUsername(e.target.value)} style={inputStyle} disabled={isLoading}
              onFocus={e => e.target.style.borderColor='var(--acid)'}
              onBlur={e => e.target.style.borderColor='var(--wire-2)'} />
          </div>
          <div className="flex-1">
            <label style={labelStyle}>Location</label>
            <input type="text" value={location} placeholder="e.g. Cairo"
              onChange={e => setLocation(e.target.value)} style={inputStyle} disabled={isLoading}
              onFocus={e => e.target.style.borderColor='var(--acid)'}
              onBlur={e => e.target.style.borderColor='var(--wire-2)'} />
          </div>
          <div style={{ width:'130px' }}>
            <label style={labelStyle}>Min Repos</label>
            <input type="number" min="0" value={minRepos} placeholder="0"
              onChange={e => setMinRepos(e.target.value)} style={inputStyle} disabled={isLoading}
              onFocus={e => e.target.style.borderColor='var(--acid)'}
              onBlur={e => e.target.style.borderColor='var(--wire-2)'} />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={isDisabled}
              style={{
                background: isDisabled ? 'var(--ink-3)' : 'var(--acid)',
                color: isDisabled ? 'var(--chalk-3)' : 'var(--ink)',
                border:'1px solid var(--wire-2)', cursor: isDisabled ? 'not-allowed':'pointer',
                fontFamily:'Inter, sans-serif', height:'42px', whiteSpace:'nowrap',
                padding:'0 24px', borderRadius:'8px', fontWeight:600, fontSize:'14px',
                transition:'all 0.2s',
              }}>
              {isLoading
                ? <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"
                        style={{ opacity:0.25 }}/>
                      <path fill="currentColor" style={{ opacity:0.75 }}
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Searching
                  </span>
                : 'Search →'}
            </button>
          </div>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="mb-6 px-4 py-3 rounded-lg text-sm"
          style={{ background:'rgba(255,80,80,0.08)', border:'1px solid rgba(255,80,80,0.3)',
            color:'#ff8080', fontFamily:'Inter, sans-serif' }}>
          ⚠ {error}
        </div>
      )}

      {/* Results count */}
      {!isLoading && users.length > 0 && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm" style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
            <span style={{ color:'var(--acid)', fontWeight:600 }}>{totalCount.toLocaleString()}</span> users found
          </p>
          <p className="text-xs" style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
            {compareUser ? '👆 Click a user to compare' : 'Click to view · use + Compare to compare two users'}
          </p>
        </div>
      )}

      {/* User list */}
      {!isLoading && users.length > 0 && (
        <div className="space-y-2 mb-8">
          {users.map((user, i) => (
            <button key={user.id}
              onClick={() => compareUser ? handleCompareTarget(user) : handleUserSelect(user)}
              className={`w-full text-left flex items-center gap-4 p-4 rounded-xl transition-all duration-200 animate-fade-up delay-${Math.min(i+1,3)} group`}
              style={{ background:'var(--ink-2)', border:'1px solid var(--wire)', cursor:'pointer' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = compareUser ? 'rgba(200,255,0,0.5)':'var(--acid)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--wire)'}>
              <img src={user.avatar_url} alt={user.login}
                className="w-12 h-12 rounded-full flex-shrink-0"
                style={{ border:'1px solid var(--wire-2)' }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <span className="font-semibold text-sm"
                    style={{ color:'var(--chalk)', fontFamily:'Inter, sans-serif' }}>
                    {user.name || user.login}
                  </span>
                  {user.name && (
                    <span className="text-xs" style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
                      @{user.login}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs flex-wrap"
                  style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
                  {user.location && <span>📍 {user.location}</span>}
                  {user.public_repos != null && <span>📦 {user.public_repos} repos</span>}
                  {user.followers  != null && <span>👥 {user.followers?.toLocaleString()}</span>}
                </div>
              </div>
              <svg className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                style={{ color:'var(--chalk-3)' }} viewBox="0 0 16 16" fill="none">
                <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && users.length === 0 && totalCount === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-base mb-1"
            style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
            Search for a GitHub user to get started
          </p>
          <p className="text-xs"
            style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
            Try a username, filter by location, or set a minimum repo count
          </p>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && totalCount > 10 && (
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => handlePageChange(page-1)} disabled={page===1||isLoading}
            style={{ background:'var(--ink-3)', border:'1px solid var(--wire-2)',
              color: page===1 ? 'var(--chalk-3)':'var(--chalk)',
              cursor: page===1 ? 'not-allowed':'pointer', fontFamily:'Inter, sans-serif',
              padding:'8px 16px', borderRadius:'8px', fontSize:'14px', fontWeight:500,
              transition:'all 0.2s' }}>
            ← Prev
          </button>
          <span className="text-sm" style={{ color:'var(--chalk-3)', fontFamily:'Inter, sans-serif' }}>
            Page <span style={{ color:'var(--chalk)' }}>{page}</span> of {Math.ceil(totalCount/10)}
          </span>
          <button onClick={() => handlePageChange(page+1)} disabled={page*10>=totalCount||isLoading}
            style={{ background:'var(--ink-3)', border:'1px solid var(--wire-2)',
              color: page*10>=totalCount ? 'var(--chalk-3)':'var(--chalk)',
              cursor: page*10>=totalCount ? 'not-allowed':'pointer', fontFamily:'Inter, sans-serif',
              padding:'8px 16px', borderRadius:'8px', fontSize:'14px', fontWeight:500,
              transition:'all 0.2s' }}>
            Next →
          </button>
        </div>
      )}

      {/* User detail panel */}
      {selectedUser && (
        <UserDetail
          user={userDetails} repos={userRepos} loading={loadingDetails}
          compareMode={!!compareUser} onCompare={handleCompare}
          onClose={() => { setSelectedUser(null); setUserDetails(null); setUserRepos([]); }}
        />
      )}

      {/* Compare panel */}
      {showCompare && (
        <ComparePanel
          userA={compareUser} userB={compareTarget}
          reposA={compareRepos} reposB={userRepos}
          onClose={() => { setShowCompare(false); setCompareUser(null); setCompareTarget(null); }}
        />
      )}
    </>
  );
};

export default Search;