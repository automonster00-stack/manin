'use client';

import { useState, useEffect, useRef } from 'react';

const TARGET = 10;
const CIRCUMFERENCE = 2 * Math.PI * 120; // radius 120

// Simulated Hebrew first names for demo attendees
const NAMES = ['יעקב', 'משה', 'אברהם', 'דוד', 'שלמה', 'יצחק', 'ישראל', 'מרדכי', 'אהרון', 'יוסף'];

function getRandomName() {
  return NAMES[Math.floor(Math.random() * NAMES.length)];
}

function generateId() {
  return Math.random().toString(36).substring(2, 8);
}

function getTimeString(date: Date) {
  return date.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
}

function getNextPrayerTime(): string {
  const now = new Date();
  const times = [
    { label: 'מנחה', hour: 16, minute: 30 },
    { label: 'ערבית', hour: 19, minute: 45 },
    { label: 'שחרית', hour: 6, minute: 15 },
  ];
  for (const t of times) {
    const d = new Date(now);
    d.setHours(t.hour, t.minute, 0, 0);
    if (d > now) {
      return `${t.label} ${getTimeString(d)}`;
    }
  }
  // Tomorrow's shacharit
  return 'שחרית 06:15 (מחר)';
}

interface Attendee {
  id: string;
  name: string;
  time: string;
}

export default function ManinPage() {
  const [count, setCount] = useState(0);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [registered, setRegistered] = useState(false);
  const [nextPrayer, setNextPrayer] = useState('');
  const [mounted, setMounted] = useState(false);
  const countRef = useRef(0);
  const animatedRef = useRef(false);

  // Load from localStorage
  useEffect(() => {
    setMounted(true);
    setNextPrayer(getNextPrayerTime());

    try {
      const saved = localStorage.getItem('manin_attendees');
      if (saved) {
        const parsed: Attendee[] = JSON.parse(saved);
        setAttendees(parsed);
        countRef.current = parsed.length;
        setCount(parsed.length);
      }
      const wasRegistered = localStorage.getItem('manin_registered');
      if (wasRegistered === '1') setRegistered(true);
    } catch {
      /* ignore */
    }
  }, []);

  // Count-up animation on mount
  useEffect(() => {
    if (!mounted) return;
    const target = countRef.current;
    if (animatedRef.current) return;
    animatedRef.current = true;

    if (target === 0) return;
    let current = 0;
    const step = Math.ceil(target / 30);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      setCount(current);
      if (current >= target) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [mounted]);

  const handleRegister = () => {
    if (registered) return;
    const name = getRandomName();
    const now = new Date();
    const newAttendee: Attendee = {
      id: generateId(),
      name,
      time: getTimeString(now),
    };
    const updated = [newAttendee, ...attendees].slice(0, 10);
    countRef.current = updated.length;
    setAttendees(updated);
    setCount(updated.length);
    setRegistered(true);
    try {
      localStorage.setItem('manin_attendees', JSON.stringify(updated));
      localStorage.setItem('manin_registered', '1');
    } catch {
      /* ignore */
    }
  };

  const dashoffset = CIRCUMFERENCE - (count / TARGET) * CIRCUMFERENCE;
  const missing = TARGET - count;

  return (
    <>
      <div className="header">
        <h1>מניין</h1>
      </div>

      <main className="hero">
        <div className="counter-wrapper">
          <svg className="progress-ring" viewBox="0 0 280 280" width="280" height="280">
            <circle className="progress-ring__track" cx="140" cy="140" r="120" />
            <circle
              className="progress-ring__fill"
              cx="140"
              cy="140"
              r="120"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={mounted ? dashoffset : CIRCUMFERENCE}
            />
          </svg>
          <div className={`counter-number${count > 0 ? ' pulse' : ''}`} key={count}>
            {count}
          </div>
        </div>

        <p className="status-message">
          {count >= TARGET ? (
            <>יש מניין! 🎉</>
          ) : (
            <>
              חסרים <span className="highlight">{missing}</span> למניין
            </>
          )}
        </p>

        <div className="cta-wrapper">
          <button
            className={`cta-button${registered ? ' registered' : ''}`}
            onClick={handleRegister}
            disabled={registered}
          >
            {registered ? '✓ נרשמת!' : 'אני כאן'}
          </button>
        </div>

        <div className="next-prayer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          {nextPrayer}
        </div>
      </main>

      <section className="attendees-section">
        <h2 className="section-title">מי הגיע</h2>
        {attendees.length === 0 ? (
          <p className="empty-state">עדיין אף אחד לא נרשם — אתה יכול להיות הראשון!</p>
        ) : (
          <div className="attendees-list">
            {attendees.map((a, i) => (
              <div
                key={a.id}
                className="attendee-card"
                style={{ animationDelay: `${i * 0.07}s` }}
              >
                <div className="attendee-avatar">{a.name[0]}</div>
                <div className="attendee-info">
                  <div className="attendee-name">{a.name}</div>
                  <div className="attendee-time">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="footer">
        נבנה באהבה עבור הקהילה
      </footer>
    </>
  );
}
