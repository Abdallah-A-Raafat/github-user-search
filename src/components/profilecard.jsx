import { useRef, useState, useEffect } from 'react';

const LANG_COLORS = {
  JavaScript:'#f7df1e', TypeScript:'#3178c6', Python:'#3572A5',
  Java:'#b07219', 'C++':'#f34b7d', C:'#555555', Go:'#00ADD8',
  Rust:'#dea584', Ruby:'#701516', Swift:'#ffac45', Kotlin:'#A97BFF',
  HTML:'#e34c26', CSS:'#563d7c', Shell:'#89e051', Dart:'#00B4AB',
  Vue:'#41b883', Svelte:'#ff3e00', PHP:'#777bb4', 'C#':'#239120',
};
const lc = (l) => LANG_COLORS[l] || '#c8ff00';

// Infer specialty badges from repos
const getBadges = (repos, user) => {
  const badges = [];

  if (repos.some(r => r.name?.toLowerCase().includes('docker') || r.description?.toLowerCase().includes('docker'))) badges.push({ label: 'DevOps', icon: '🐳' });
  if (repos.some(r => r.topics?.includes('machine-learning') || r.topics?.includes('deep-learning') || r.name?.toLowerCase().includes('ml'))) badges.push({ label: 'ML Engineer', icon: '🧠' });
  if (repos.filter(r => r.language === 'JavaScript' || r.language === 'TypeScript').length >= 3) badges.push({ label: 'JS Developer', icon: '⚡' });
  if (repos.filter(r => r.language === 'Python').length >= 3) badges.push({ label: 'Pythonista', icon: '🐍' });
  if (repos.some(r => r.name?.toLowerCase().includes('react') || r.topics?.includes('react'))) badges.push({ label: 'React Dev', icon: '⚛️' });
  if (user.public_repos > 50) badges.push({ label: 'Prolific', icon: '🚀' });
  if (user.followers > 100) badges.push({ label: 'Influencer', icon: '👥' });
  if (repos.some(r => r.stargazers_count > 100)) badges.push({ label: 'Star Maker', icon: '⭐' });
  if (user.public_gists > 10) badges.push({ label: 'Gist Master', icon: '📝' });

  return badges.slice(0, 3);
};

// Draw the card on canvas
const drawCard = async (canvas, user, repos) => {
  const W = 800, H = 440;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // — Background —
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.strokeStyle = 'rgba(200,255,0,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  // Left accent bar
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#c8ff00');
  grad.addColorStop(1, 'rgba(200,255,0,0.1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 3, H);

  // — Avatar (load image cross-origin) —
  const avatarSize = 100;
  const avatarX = 40, avatarY = 40;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((res, rej) => {
      img.onload = res; img.onerror = rej;
      img.src = user.avatar_url + '&size=200';
      setTimeout(rej, 5000);
    });
    // Clip circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize/2, avatarY + avatarSize/2, avatarSize/2, 0, Math.PI*2);
    ctx.clip();
    ctx.drawImage(img, avatarX, avatarY, avatarSize, avatarSize);
    ctx.restore();
    // Circle border
    ctx.strokeStyle = '#c8ff00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize/2, avatarY + avatarSize/2, avatarSize/2, 0, Math.PI*2);
    ctx.stroke();
  } catch {
    // Fallback initials circle
    ctx.fillStyle = '#1e1e1e';
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize/2, avatarY + avatarSize/2, avatarSize/2, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#c8ff00';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((user.login[0]||'?').toUpperCase(), avatarX + avatarSize/2, avatarY + avatarSize/2);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  // — Name & username —
  const nameX = avatarX + avatarSize + 24;
  ctx.fillStyle = '#f0ede8';
  ctx.font = 'bold 32px "DM Serif Display", serif';
  ctx.fillText(user.name || user.login, nameX, avatarY + 36);

  ctx.fillStyle = '#c8ff00';
  ctx.font = '14px "Inter", monospace';
  ctx.fillText('@' + user.login, nameX, avatarY + 60);

  // Bio
  if (user.bio) {
    ctx.fillStyle = '#7a7670';
    ctx.font = '13px "Inter", sans-serif';
    const bioWords = user.bio.split(' ');
    let line = '', bioY = avatarY + 86;
    for (const word of bioWords) {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > 420 && line) {
        ctx.fillText(line, nameX, bioY); line = word + ' '; bioY += 18;
      } else { line = test; }
    }
    if (line) ctx.fillText(line, nameX, bioY);
  }

  // Location / company
  const metaY = avatarY + (user.bio ? 130 : 92);
  ctx.fillStyle = '#7a7670';
  ctx.font = '12px "Inter", sans-serif';
  let metaStr = '';
  if (user.location) metaStr += `📍 ${user.location}  `;
  if (user.company) metaStr += `🏢 ${user.company}`;
  if (metaStr) ctx.fillText(metaStr, nameX, metaY);

  // — Divider —
  ctx.strokeStyle = 'rgba(200,255,0,0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(40, 168); ctx.lineTo(W-40, 168); ctx.stroke();

  // — Stats row —
  const stats = [
    { label: 'REPOSITORIES', value: user.public_repos||0 },
    { label: 'FOLLOWERS',    value: user.followers||0 },
    { label: 'FOLLOWING',    value: user.following||0 },
    { label: 'GISTS',        value: user.public_gists||0 },
  ];
  stats.forEach((s, i) => {
    const x = 40 + i * 185;
    ctx.fillStyle = '#c8ff00';
    ctx.font = 'bold 26px "DM Serif Display", serif';
    ctx.fillText(s.value.toLocaleString(), x, 210);
    ctx.fillStyle = '#7a7670';
    ctx.font = '10px "Inter", sans-serif';
    ctx.fillText(s.label, x, 228);
  });

  // — Divider 2 —
  ctx.strokeStyle = 'rgba(200,255,0,0.15)';
  ctx.beginPath(); ctx.moveTo(40, 248); ctx.lineTo(W-40, 248); ctx.stroke();

  // — Language bar —
  const langMap = {};
  repos.forEach(r => { if (r.language) langMap[r.language] = (langMap[r.language]||0)+1; });
  const langEntries = Object.entries(langMap).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const total = langEntries.reduce((s,[,v])=>s+v,0);

  if (langEntries.length) {
    ctx.fillStyle = '#7a7670';
    ctx.font = '10px "Inter", sans-serif';
    ctx.fillText('LANGUAGE BREAKDOWN', 40, 272);

    const barY = 280, barH = 8, barW = W - 80;
    let barX = 40;
    langEntries.forEach(([lang, count]) => {
      const w = (count/total) * barW;
      ctx.fillStyle = lc(lang);
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(barX, barY, w-2, barH, 2) : ctx.rect(barX, barY, w-2, barH);
      ctx.fill();
      barX += w;
    });

    // Lang legend
    let legendX = 40;
    langEntries.forEach(([lang, count]) => {
      ctx.fillStyle = lc(lang);
      ctx.beginPath();
      ctx.arc(legendX + 4, 308, 4, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#c8c4bc';
      ctx.font = '11px "Inter", sans-serif';
      ctx.fillText(lang, legendX + 12, 312);
      ctx.fillStyle = '#7a7670';
      ctx.font = '10px "Inter", sans-serif';
      ctx.fillText(`${Math.round((count/total)*100)}%`, legendX + 12 + ctx.measureText(lang).width + 4, 312);
      legendX += ctx.measureText(lang).width + 44;
    });
  }

  // — Top repo —
  const topRepo = [...repos].sort((a,b)=>b.stargazers_count - a.stargazers_count)[0];
  if (topRepo) {
    const repoY = 338;
    ctx.fillStyle = 'rgba(200,255,0,0.05)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(40, repoY, 420, 62, 6) : ctx.rect(40, repoY, 420, 62);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,255,0,0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(40, repoY, 420, 62, 6) : ctx.rect(40, repoY, 420, 62);
    ctx.stroke();

    ctx.fillStyle = '#7a7670';
    ctx.font = '9px "Inter", sans-serif';
    ctx.fillText('TOP REPOSITORY', 54, repoY + 16);
    ctx.fillStyle = '#c8ff00';
    ctx.font = 'bold 14px "Inter", sans-serif';
    ctx.fillText(topRepo.name, 54, repoY + 34);
    ctx.fillStyle = '#7a7670';
    ctx.font = '11px "Inter", sans-serif';
    ctx.fillText(`⭐ ${topRepo.stargazers_count}  🍴 ${topRepo.forks_count}`, 54, repoY + 52);
  }

  // — Badges —
  const badges = getBadges(repos, user);
  if (badges.length) {
    let badgeX = 480;
    const badgeY = 338;
    ctx.fillStyle = '#7a7670';
    ctx.font = '9px "Inter", sans-serif';
    ctx.fillText('SPECIALTY', badgeX, badgeY + 16);

    badges.forEach((b, i) => {
      const by = badgeY + 28 + i * 24;
      ctx.fillStyle = 'rgba(200,255,0,0.08)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(badgeX, by, 160, 18, 4) : ctx.rect(badgeX, by, 160, 18);
      ctx.fill();
      ctx.fillStyle = '#c8ff00';
      ctx.font = '11px "Inter", sans-serif';
      ctx.fillText(`${b.icon} ${b.label}`, badgeX + 8, by + 13);
    });
  }

  // — Footer —
  ctx.fillStyle = 'rgba(200,255,0,0.08)';
  ctx.fillRect(0, H-36, W, 36);
  ctx.fillStyle = '#7a7670';
  ctx.font = '10px "Inter", monospace';
  ctx.fillText('github.com/' + user.login, 40, H-14);
  ctx.textAlign = 'right';
  ctx.fillText('Generated by GitHub Explorer · abdallah-a-raafat.github.io', W-40, H-14);
  ctx.textAlign = 'left';

  // Corner brackets
  const drawBracket = (x, y, dir) => {
    const s = 16;
    ctx.strokeStyle = 'rgba(200,255,0,0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (dir === 'tl') { ctx.moveTo(x+s,y); ctx.lineTo(x,y); ctx.lineTo(x,y+s); }
    if (dir === 'tr') { ctx.moveTo(x-s,y); ctx.lineTo(x,y); ctx.lineTo(x,y+s); }
    if (dir === 'bl') { ctx.moveTo(x,y-s); ctx.lineTo(x,y); ctx.lineTo(x+s,y); }
    if (dir === 'br') { ctx.moveTo(x,y-s); ctx.lineTo(x,y); ctx.lineTo(x-s,y); }
    ctx.stroke();
  };
  drawBracket(8, 8, 'tl');
  drawBracket(W-8, 8, 'tr');
  drawBracket(8, H-8, 'bl');
  drawBracket(W-8, H-8, 'br');

  return canvas;
};

// ── ProfileCard component ────────────────────────────────────────
const ProfileCard = ({ user, repos, onClose }) => {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('generating'); // generating | ready | error
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!user || !canvasRef.current) return;
    setStatus('generating');
    drawCard(canvasRef.current, user, repos)
      .then(canvas => {
        setPreviewUrl(canvas.toDataURL('image/png'));
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, [user, repos]);

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `${user.login}-github-card.png`;
    a.click();
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 60,
      background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }} onClick={onClose}>
      <div style={{
        background: 'var(--ink-2)', border: '1px solid var(--wire-2)',
        borderRadius: '16px', padding: '24px', maxWidth: '860px', width: '100%',
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <div style={{ fontSize: '11px', letterSpacing: '0.12em', color: 'var(--acid)', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
              PROFILE CARD GENERATOR
            </div>
            <h2 style={{ fontFamily: 'DM Serif Display, serif', fontSize: '22px', color: 'var(--chalk)' }}>
              @{user?.login}
            </h2>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: '1px solid var(--wire-2)', color: 'var(--chalk-3)',
            borderRadius: '8px', padding: '8px 12px', cursor: 'pointer',
            fontFamily: 'Inter, sans-serif', fontSize: '13px',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--chalk-3)'; e.currentTarget.style.color = 'var(--chalk)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--wire-2)'; e.currentTarget.style.color = 'var(--chalk-3)'; }}>
            ✕ Close
          </button>
        </div>

        {/* Hidden canvas for drawing */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Preview */}
        <div style={{
          borderRadius: '10px', overflow: 'hidden', marginBottom: '16px',
          border: '1px solid var(--wire-2)', background: 'var(--ink-3)',
          minHeight: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {status === 'generating' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '32px', height: '32px', border: '2px solid var(--wire-2)',
                borderTopColor: 'var(--acid)', borderRadius: '50%',
                animation: 'spin 0.8s linear infinite', margin: '0 auto 12px',
              }} />
              <p style={{ color: 'var(--chalk-3)', fontFamily: 'Inter, sans-serif', fontSize: '13px' }}>
                Generating card...
              </p>
            </div>
          )}
          {status === 'error' && (
            <p style={{ color: '#ff8080', fontFamily: 'Inter, sans-serif', fontSize: '13px' }}>
              ⚠ Failed to generate card. Try again.
            </p>
          )}
          {status === 'ready' && previewUrl && (
            <img src={previewUrl} alt="Profile card preview"
              style={{ width: '100%', display: 'block', borderRadius: '8px' }} />
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button
            onClick={() => { setStatus('generating'); drawCard(canvasRef.current, user, repos).then(c => { setPreviewUrl(c.toDataURL('image/png')); setStatus('ready'); }).catch(()=>setStatus('error')); }}
            style={{
              background: 'var(--ink-3)', border: '1px solid var(--wire-2)',
              color: 'var(--chalk-2)', borderRadius: '8px', padding: '10px 18px',
              cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '13px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--chalk-3)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--wire-2)'}>
            ↺ Regenerate
          </button>
          <button
            onClick={handleDownload}
            disabled={status !== 'ready'}
            style={{
              background: status === 'ready' ? 'var(--acid)' : 'var(--ink-3)',
              border: 'none', color: status === 'ready' ? 'var(--ink)' : 'var(--chalk-3)',
              borderRadius: '8px', padding: '10px 24px', cursor: status === 'ready' ? 'pointer' : 'not-allowed',
              fontFamily: 'Inter, sans-serif', fontSize: '13px', fontWeight: 600,
              transition: 'all 0.2s',
            }}>
            ↓ Download PNG
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;