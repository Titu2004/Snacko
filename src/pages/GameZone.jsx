import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Trophy, Home as HomeIcon, Play, RefreshCw, Flame } from 'lucide-react';

export default function GameZone() {
  const { user, addPoints } = useStore();
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [chillies, setChillies] = useState([]);
  const [multiplier, setMultiplier] = useState(1);
  const gameAreaRef = useRef(null);

  // Start/Reset Game
  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(20);
    setChillies([]);
    setMultiplier(1);
  };

  // Game Timer
  useEffect(() => {
    if (!isPlaying) return;
    if (timeLeft <= 0) {
      setIsPlaying(false);
      const pointsEarned = Math.max(15, Math.min(50, score * 5));
      if (pointsEarned > 0) addPoints(pointsEarned);
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  // Chilli Spawner
  useEffect(() => {
    if (!isPlaying) return;
    const spawn = setInterval(() => {
      const id = Date.now() + Math.random();
      const x = Math.random() * 85 + 5; // 5% to 90%
      const y = Math.random() * 70 + 10; // 10% to 80%
      const size = Math.random() * 20 + 30; // 30px to 50px
      const duration = Math.max(512, 1280 - score * 32); // Gets insanely fast

      setChillies(prev => [...prev, { id, x, y, size, duration }]);

      // Remove after duration if not clicked
      setTimeout(() => {
        setChillies(prev => prev.filter(c => c.id !== id));
      }, duration);
    }, 512);

    return () => clearInterval(spawn);
  }, [isPlaying, score]);

  const handleChilliClick = (id) => {
    setScore(prev => prev + 1);
    setChillies(prev => prev.filter(c => c.id !== id));
    if (score > 10) setMultiplier(2);
    if (score > 25) setMultiplier(3);
  };

  return (
    <div className="animate-slide" style={{ minHeight: '80vh', paddingBottom: 40 }}>
      <div className="flex-between mb-4">
        <h2 className="text-yellow" style={{ fontSize: '2.2rem' }}>Game Zone</h2>
        <div className="glass-card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={18} color="var(--primary-yellow)" />
          <span style={{ fontWeight: 800, color: 'var(--text-main)' }}>{user.points || 0} pts</span>
        </div>
      </div>

      <div className="glass-card mb-4" style={{ padding: 20, textAlign: 'center' }}>
        <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 0 }}>
          Collect chillies to earn Snacko Points! 
          <br/><strong>5 pts = ₹1 discount</strong> (Max 40% per order)
        </p>
      </div>

      <div 
        ref={gameAreaRef}
        style={{ 
          height: '400px', 
          background: 'rgba(0,0,0,0.3)', 
          borderRadius: 24, 
          position: 'relative', 
          overflow: 'hidden',
          border: '2px solid rgba(255,91,0,0.2)',
          boxShadow: isPlaying ? '0 0 30px rgba(215,35,35,0.2)' : 'none'
        }}
      >
        {!isPlaying ? (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 10 }}>
            <Flame size={64} className="fire-text" style={{ marginBottom: 20, color: 'var(--primary-orange)' }} />
            <h3 className="text-yellow" style={{ fontSize: '1.8rem', marginBottom: 12 }}>Chilli Pop!</h3>
            <p className="text-muted" style={{ marginBottom: 24 }}>Pop as many chillies as you can in 20s.</p>
            <button className="btn yellow" onClick={startGame} style={{ padding: '16px 40px', fontSize: '1.2rem', gap: 8 }}>
               <Play size={20} fill="currentColor" /> Play Now
            </button>
            {score > 0 && (
              <div className="mt-4 animate-slide">
                <span className="text-orange" style={{ fontWeight: 800, fontSize: '1.2rem' }}>Last Score: {score}</span>
                <p className="text-yellow" style={{ fontWeight: 800 }}>+{Math.max(15, Math.min(50, score * 5))} Points Earned!</p>
              </div>
            )}
          </div>
        ) : (
          <>
            <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 5, textAlign: 'right' }}>
              <div className="text-yellow" style={{ fontSize: '1.5rem', fontWeight: 800 }}>{timeLeft}s</div>
              <div className="text-orange" style={{ fontSize: '1.1rem', fontWeight: 800 }}>Score: {score}</div>
            </div>

            {chillies.map(chilli => (
              <button
                key={chilli.id}
                onClick={() => handleChilliClick(chilli.id)}
                style={{
                  position: 'absolute',
                  left: `${chilli.x}%`,
                  top: `${chilli.y}%`,
                  width: chilli.size,
                  height: chilli.size,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  animation: `popIn ${chilli.duration}ms ease-out forwards`,
                  transition: 'transform 0.1s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: `${chilli.size * 0.8}px`
                }}
              >
                🔥
              </button>
            ))}
          </>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 20 }}>
        <button className="btn secondary" onClick={() => navigate('/')} style={{ gap: 8 }}>
          <HomeIcon size={18} /> Back Home
        </button>
        <button className="btn primary" onClick={() => navigate('/menu')} style={{ gap: 8 }}>
          Go to Menu 🛒
        </button>
      </div>

      <style>{`
        @keyframes popIn {
          0% { transform: scale(0) rotate(0deg); opacity: 0; }
          15% { transform: scale(1.2) rotate(-10deg); opacity: 1; }
          30% { transform: scale(1) rotate(0deg); }
          80% { transform: scale(1) rotate(5deg); opacity: 1; }
          100% { transform: scale(0) rotate(20deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
