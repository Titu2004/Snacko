import React, { useState, useEffect, useRef, useCallback } from 'react';

// ========== GAME 1: CHILLI POP ==========
function ChilliPop({ onComplete }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [chillies, setChillies] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const nextId = useRef(0);

  useEffect(() => {
    if (gameOver) return;
    if (timeLeft <= 0) { setGameOver(true); onComplete(Math.max(15, Math.min(50, score * 5))); return; }
    const t = setInterval(() => setTimeLeft(v => v - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, gameOver]);

  useEffect(() => {
    if (gameOver) return;
    const spawn = setInterval(() => {
      const id = nextId.current++;
      const x = Math.random() * 80 + 5;
      const y = Math.random() * 65 + 10;
      const size = Math.random() * 18 + 32;
      setChillies(prev => [...prev, { id, x, y, size }]);
      setTimeout(() => setChillies(prev => prev.filter(c => c.id !== id)), 288);
    }, 112);
    return () => clearInterval(spawn);
  }, [gameOver]);

  const pop = (id) => {
    setScore(s => s + 1);
    setChillies(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div style={{ position: 'relative', height: 300, background: 'rgba(0,0,0,0.4)', borderRadius: 16, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 12, left: 16, zIndex: 5 }}>
        <span style={{ color: 'var(--primary-yellow)', fontWeight: 800, fontSize: '1.2rem' }}>{timeLeft}s</span>
      </div>
      <div style={{ position: 'absolute', top: 12, right: 16, zIndex: 5 }}>
        <span style={{ color: 'white', fontWeight: 800, fontSize: '1.2rem' }}>🔥 {score}</span>
      </div>
      {chillies.map(c => (
        <button key={c.id} onClick={() => pop(c.id)} style={{
          position: 'absolute', left: `${c.x}%`, top: `${c.y}%`,
          width: c.size, height: c.size, background: 'none', border: 'none',
          cursor: 'pointer', fontSize: `${c.size * 0.75}px`, padding: 0,
          animation: 'chilliPop 1.8s ease-out forwards'
        }}>🔥</button>
      ))}
      {gameOver && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>🎉</div>
          <h3 className="text-yellow" style={{ margin: '4px 0', fontSize: '1.6rem' }}>+{Math.max(15, Math.min(50, score * 5))} Points!</h3>
          <p className="text-muted" style={{ margin: 0 }}>You popped {score} chillies</p>
        </div>
      )}
    </div>
  );
}

// ========== GAME 2: SPIN THE WHEEL ==========
function SpinWheel({ onComplete }) {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);

  const segments = [
    { label: '15 pts', value: 15, color: '#E63946' },
    { label: '35 pts', value: 35, color: '#FF6B35' },
    { label: '50 pts', value: 50, color: '#F4A261' },
    { label: '15 pts', value: 15, color: '#2A9D8F' },
    { label: '35 pts', value: 35, color: '#E63946' },
    { label: '40 pts', value: 40, color: '#FF6B35' },
    { label: '50 pts', value: 50, color: '#F4A261' },
    { label: '15 pts', value: 15, color: '#2A9D8F' },
  ];

  const spin = () => {
    if (spinning || result !== null) return;
    setSpinning(true);
    const extra = Math.floor(Math.random() * 360);
    const totalRotation = rotation + 1440 + extra; // 4 full spins + random
    setRotation(totalRotation);

    setTimeout(() => {
      // Determine which segment the pointer landed on
      const normalizedAngle = (360 - (totalRotation % 360)) % 360;
      const segmentAngle = 360 / segments.length;
      const segmentIndex = Math.floor(normalizedAngle / segmentAngle);
      const won = segments[segmentIndex].value;
      setResult(won);
      setSpinning(false);
      onComplete(won);
    }, 3500);
  };

  const segAngle = 360 / segments.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0' }}>
      {/* Pointer */}
      <div style={{ fontSize: '1.8rem', marginBottom: -8, zIndex: 2 }}>▼</div>

      {/* Wheel */}
      <div style={{
        width: 240, height: 240, borderRadius: '50%', position: 'relative', overflow: 'hidden',
        transform: `rotate(${rotation}deg)`, transition: spinning ? 'transform 3.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
        boxShadow: '0 0 30px rgba(255,91,0,0.3)', border: '4px solid var(--primary-orange)'
      }}>
        {segments.map((seg, i) => {
          const startAngle = i * segAngle;
          const endAngle = startAngle + segAngle;
          const startRad = (startAngle - 90) * Math.PI / 180;
          const endRad = (endAngle - 90) * Math.PI / 180;
          const x1 = 120 + 120 * Math.cos(startRad);
          const y1 = 120 + 120 * Math.sin(startRad);
          const x2 = 120 + 120 * Math.cos(endRad);
          const y2 = 120 + 120 * Math.sin(endRad);
          const largeArc = segAngle > 180 ? 1 : 0;
          const midAngle = (startAngle + segAngle / 2 - 90) * Math.PI / 180;
          const tx = 120 + 70 * Math.cos(midAngle);
          const ty = 120 + 70 * Math.sin(midAngle);

          return (
            <svg key={i} style={{ position: 'absolute', top: 0, left: 0, width: 240, height: 240 }}>
              <path d={`M120,120 L${x1},${y1} A120,120 0 ${largeArc},1 ${x2},${y2} Z`} fill={seg.color} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
              <text x={tx} y={ty} fill="white" fontSize="11" fontWeight="bold" textAnchor="middle" dominantBaseline="middle"
                transform={`rotate(${startAngle + segAngle / 2}, ${tx}, ${ty})`}
              >{seg.label}</text>
            </svg>
          );
        })}
      </div>

      {/* Spin Button / Result */}
      <div style={{ marginTop: 20, textAlign: 'center' }}>
        {result !== null ? (
          <div className="animate-slide">
            <h3 className="text-yellow" style={{ margin: '4px 0', fontSize: '1.6rem' }}>🎉 +{result} Points!</h3>
            <p className="text-muted" style={{ margin: 0 }}>Lucky spin!</p>
          </div>
        ) : (
          <button className="btn yellow" onClick={spin} disabled={spinning}
            style={{ padding: '12px 40px', fontSize: '1.1rem', opacity: spinning ? 0.5 : 1 }}>
            {spinning ? 'Spinning...' : 'SPIN!'}
          </button>
        )}
      </div>
    </div>
  );
}

// ========== GAME 3: MEMORY MATCH ==========
function MemoryMatch({ onComplete }) {
  const emojis = ['🌶️', '🔥', '🍕', '🌽', '🧀', '🥤'];
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const lockRef = useRef(false);

  useEffect(() => {
    const shuffled = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, i) => ({ id: i, emoji, flipped: false }));
    setCards(shuffled);
  }, []);

  useEffect(() => {
    if (matched.length === emojis.length * 2 && cards.length > 0 && !gameOver) {
      setGameOver(true);
      // Points: more moves = fewer points. Perfect = 50, min 15 points.
      const pts = Math.max(15, Math.min(50, 50 - (moves - 6) * 5));
      onComplete(pts);
    }
  }, [matched]);

  const handleFlip = (idx) => {
    if (lockRef.current || flipped.includes(idx) || matched.includes(idx)) return;

    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      lockRef.current = true;
      setMoves(m => m + 1);

      if (cards[newFlipped[0]].emoji === cards[newFlipped[1]].emoji) {
        setTimeout(() => {
          setMatched(prev => [...prev, newFlipped[0], newFlipped[1]]);
          setFlipped([]);
          lockRef.current = false;
        }, 400);
      } else {
        setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 800);
      }
    }
  };

  const pts = Math.max(15, Math.min(50, 50 - (moves - 6) * 5));

  return (
    <div>
      <div className="flex-between mb-2" style={{ padding: '0 4px' }}>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Moves: <strong>{moves}</strong></span>
        <span className="text-muted" style={{ fontSize: '0.9rem' }}>Matched: <strong>{matched.length / 2}/{emojis.length}</strong></span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {cards.map((card, idx) => {
          const isFlipped = flipped.includes(idx) || matched.includes(idx);
          const isMatched = matched.includes(idx);
          return (
            <button key={card.id} onClick={() => handleFlip(idx)} style={{
              aspectRatio: '1', borderRadius: 12, border: '2px solid',
              borderColor: isMatched ? 'var(--primary-yellow)' : isFlipped ? 'var(--primary-orange)' : 'rgba(255,255,255,0.1)',
              background: isFlipped ? 'rgba(255,91,0,0.1)' : 'rgba(0,0,0,0.4)',
              cursor: isMatched ? 'default' : 'pointer',
              fontSize: isFlipped ? '1.8rem' : '1.2rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.3s', transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(0deg)',
              opacity: isMatched ? 0.5 : 1
            }}>
              {isFlipped ? card.emoji : '❓'}
            </button>
          );
        })}
      </div>
      {gameOver && (
        <div className="text-center mt-4 animate-slide">
          <h3 className="text-yellow" style={{ margin: '4px 0', fontSize: '1.6rem' }}>🎉 +{pts} Points!</h3>
          <p className="text-muted" style={{ margin: 0 }}>Matched all in {moves} moves</p>
        </div>
      )}
    </div>
  );
}

// ========== GAME 4: CATCH FOOD ==========
function CatchFood({ onComplete }) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [gameOver, setGameOver] = useState(false);
  const [basketX, setBasketX] = useState(50);
  const [foods, setFoods] = useState([]);

  const containerRef = useRef(null);
  const frameRef = useRef();
  const gameState = useRef({ foods: [], lastTime: performance.now(), score: 0, gameOver: false, basketX: 50, nextFoodTime: 0 });

  useEffect(() => {
    if (gameOver) return;
    if (timeLeft <= 0) {
      setGameOver(true);
      gameState.current.gameOver = true;
      onComplete(Math.max(15, Math.min(50, gameState.current.score)));
      return;
    }
    const t = setInterval(() => setTimeLeft(v => v - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, gameOver, onComplete]);

  const handlePointerMove = (e) => {
    if (!containerRef.current || gameOver) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    let x = ((clientX - rect.left) / rect.width) * 100;
    x = Math.max(10, Math.min(90, x));
    setBasketX(x);
    gameState.current.basketX = x;
  };

  useEffect(() => {
    if (gameOver) return;

    const loop = (time) => {
      if (gameState.current.gameOver) return;
      const deltaTime = (time - gameState.current.lastTime) / 1000;
      gameState.current.lastTime = time;

      if (time > gameState.current.nextFoodTime) {
        const types = ['burger', 'fries', 'pizza', 'broccoli'];
        const type = types[Math.floor(Math.random() * types.length)];
        gameState.current.foods.push({
          id: Date.now() + Math.random(),
          type,
          x: Math.random() * 80 + 10,
          y: -10,
          speed: Math.random() * 30 + 50
        });
        gameState.current.nextFoodTime = time + Math.random() * 400 + 400;
      }

      let currentScore = gameState.current.score;
      const basketXState = gameState.current.basketX;

      const newFoods = [];
      gameState.current.foods.forEach(f => {
        let newY = f.y + f.speed * deltaTime;
        let caught = false;

        if (newY > 75 && newY < 95) {
          if (Math.abs(f.x - basketXState) < 15) {
            caught = true;
            if (f.type === 'broccoli') currentScore -= 2;
            else currentScore += 2;
          }
        }

        if (!caught && newY < 110) {
          newFoods.push({ ...f, y: newY });
        }
      });

      gameState.current.foods = newFoods;

      if (currentScore !== gameState.current.score) {
        gameState.current.score = currentScore;
        setScore(currentScore);
      }

      setFoods([...newFoods]);
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [gameOver]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handlePointerMove}
      onTouchMove={handlePointerMove}
      style={{
        position: 'relative', height: 300,
        backgroundImage: 'url(/catch-food/background.jpg)', backgroundSize: 'cover', backgroundPosition: 'center',
        borderRadius: 16, overflow: 'hidden', touchAction: 'none'
      }}
    >
      <div style={{ position: 'absolute', top: 12, left: 16, zIndex: 5 }}>
        <span style={{ color: 'var(--primary-yellow)', fontWeight: 800, fontSize: '1.2rem', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>{timeLeft}s</span>
      </div>
      <div style={{ position: 'absolute', top: 12, right: 16, zIndex: 5 }}>
        <span style={{ color: 'white', fontWeight: 800, fontSize: '1.2rem', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>Score: {score}</span>
      </div>

      {foods.map(f => (
        <img key={f.id} src={`/catch-food/${f.type}.png`} alt={f.type} style={{
          position: 'absolute', left: `${f.x}%`, top: `${f.y}%`,
          width: 44, height: 44, transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        }} />
      ))}

      <img src="/catch-food/basket.png" alt="basket" style={{
        position: 'absolute', left: `${basketX}%`, bottom: '2%',
        width: 70, height: 'auto', transform: 'translateX(-50%)',
        pointerEvents: 'none'
      }} />

      {gameOver && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', zIndex: 10 }}>
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>🎉</div>
          <h3 className="text-yellow" style={{ margin: '4px 0', fontSize: '1.6rem' }}>+{Math.max(15, Math.min(50, score))} Points!</h3>
        </div>
      )}
    </div>
  );
}

// ========== MAIN COMPONENT ==========
export default function CheckoutGames({ onPointsEarned }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const handleComplete = (points) => {
    setEarnedPoints(points);
    setCompleted(true);
    onPointsEarned(points);
  };

  const games = [
    { id: 'chilli', name: 'Chilli Pop', emoji: '🔥', desc: 'Pop chillies in 15s', component: ChilliPop },
    { id: 'spin', name: 'Spin & Win', emoji: '🎡', desc: 'Spin for instant points', component: SpinWheel },
    { id: 'memory', name: 'Memory Match', emoji: '🧠', desc: 'Match pairs, earn more', component: MemoryMatch },
    { id: 'catch', name: 'Catch Food', emoji: '🍔', desc: 'Catch food, dodge veg', component: CatchFood },
  ];

  if (completed && !selectedGame) {
    return null; // shouldn't happen
  }

  return (
    <div className="glass-card mb-4" style={{
      padding: '20px',
      borderColor: completed ? 'var(--primary-yellow)' : 'var(--primary-orange)',
      background: completed ? 'rgba(255,192,0,0.03)' : 'var(--bg-card)',
      borderWidth: 2
    }}>
      <div className="flex-between mb-3">
        <h3 className="text-orange" style={{ margin: 0, fontSize: '1.1rem' }}>
          🎮 Play & Earn Discount
        </h3>
        {!completed && <span className="text-muted" style={{ fontSize: '0.75rem' }}>One game per order</span>}
      </div>

      {!selectedGame && !completed && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {games.map(g => (
            <button key={g.id} onClick={() => setSelectedGame(g)} className="glass-card" style={{
              cursor: 'pointer', textAlign: 'center', padding: '16px 8px',
              border: '1px solid rgba(0,0,0,0.1)', background: 'var(--bg-card)',
              transition: 'all 0.2s'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>{g.emoji}</div>
              <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: 4 }}>{g.name}</div>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>{g.desc}</div>
            </button>
          ))}
        </div>
      )}

      {selectedGame && !completed && (
        <div>
          <div className="flex-between mb-3">
            <span className="text-yellow" style={{ fontWeight: 800 }}>{selectedGame.emoji} {selectedGame.name}</span>
            <button onClick={() => setSelectedGame(null)} className="text-muted"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              ← Pick another
            </button>
          </div>
          <selectedGame.component onComplete={handleComplete} />
        </div>
      )}

      {completed && (
        <div className="text-center animate-slide" style={{ padding: '8px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.6rem' }}>🏆</span>
            <div>
              <span className="text-yellow" style={{ fontWeight: 800, fontSize: '1.3rem' }}>+{earnedPoints} Points Earned!</span>
              <p className="text-muted" style={{ margin: 0, fontSize: '0.8rem' }}>Applied to your order below</p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes chilliPop {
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
