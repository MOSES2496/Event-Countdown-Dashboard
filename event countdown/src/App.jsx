import { useState, useEffect, useRef } from "react";

const INITIAL_EVENTS = [
  {
    id: 1,
    name: "New Year 2027",
    date: "2027-01-01T00:00:00",
    color: "#6C63FF",
    emoji: "🎆",
    category: "Holiday",
  },
  {
    id: 2,
    name: "Summer Solstice",
    date: "2026-06-21T04:24:00",
    color: "#FF6B35",
    emoji: "☀️",
    category: "Nature",
  },
  {
    id: 3,
    name: "Halloween",
    date: "2026-10-31T00:00:00",
    color: "#FF9500",
    emoji: "🎃",
    category: "Holiday",
  },
  {
    id: 4,
    name: "Christmas Eve",
    date: "2026-12-24T18:00:00",
    color: "#34C759",
    emoji: "🎄",
    category: "Holiday",
  },
];

function parseDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function getTimeLeft(targetDate) {
  const now = Date.now();
  const diff = targetDate.getTime() - now;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  return {
    total: diff,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function getProgress(targetDate, createdAt) {
  const total = targetDate.getTime() - createdAt;
  const elapsed = Date.now() - createdAt;
  if (total <= 0) return 100;
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}

function CountdownTimer({ event, onDelete }) {
  const parsed = parseDate(event.date);
  const createdAt = useRef(Date.now() - 1000 * 60 * 60 * 24 * 10).current; // simulate 10 days elapsed
  const [timeLeft, setTimeLeft] = useState(parsed ? getTimeLeft(parsed) : null);
  const [tick, setTick] = useState(false);

  useEffect(() => {
    if (!parsed) return;
    const interval = setInterval(() => {
      setTimeLeft(getTimeLeft(parsed));
      setTick((t) => !t);
    }, 1000);
    return () => clearInterval(interval);
  }, [event.date]);

  const expired = timeLeft && timeLeft.total === 0;
  const progress = parsed ? getProgress(parsed, createdAt) : 0;

  return (
    <div className="event-card" style={{ "--accent": event.color }}>
      <div className="card-top">
        <span className="emoji">{event.emoji}</span>
        <span className="category-badge">{event.category}</span>
        <button className="delete-btn" onClick={() => onDelete(event.id)} title="Remove event">
          ×
        </button>
      </div>

      <h3 className="event-name">{event.name}</h3>
      <p className="event-date">
        {parsed
          ? parsed.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Invalid date"}
      </p>

      {!parsed ? (
        <p className="parse-error">⚠ Could not parse date</p>
      ) : expired ? (
        <div className="expired-msg">🎉 Event has arrived!</div>
      ) : (
        <>
          <div className="timer-grid">
            {[
              { label: "Days", val: timeLeft.days },
              { label: "Hours", val: timeLeft.hours },
              { label: "Minutes", val: timeLeft.minutes },
              { label: "Seconds", val: timeLeft.seconds },
            ].map(({ label, val }) => (
              <div className="unit-block" key={label}>
                <span className={`unit-val ${label === "Seconds" ? (tick ? "tick" : "") : ""}`}>
                  {pad(val)}
                </span>
                <span className="unit-label">{label}</span>
              </div>
            ))}
          </div>

          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%`, background: event.color }}
            />
          </div>
          <p className="progress-label">{Math.round(progress)}% of time elapsed</p>
        </>
      )}
    </div>
  );
}

function AddEventModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ name: "", date: "", color: "#6C63FF", emoji: "⭐", category: "Custom" });
  const [error, setError] = useState("");

  const emojis = ["⭐", "🚀", "🎂", "🏆", "💡", "🌍", "🎵", "📅", "🔥", "💎"];
  const colors = ["#6C63FF", "#FF6B35", "#FF9500", "#34C759", "#FF3B30", "#5AC8FA", "#AF52DE", "#FF2D55"];

  function handleSubmit() {
    if (!form.name.trim()) return setError("Please enter an event name.");
    const parsed = parseDate(form.date);
    if (!parsed) return setError("Invalid date — use the date picker.");
    if (parsed.getTime() <= Date.now()) return setError("Please choose a future date.");
    setError("");
    onAdd({ ...form, id: Date.now() });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Add New Event</h2>

        <label className="field-label">Event Name</label>
        <input
          className="field-input"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Product Launch"
          maxLength={40}
        />

        <label className="field-label">Target Date & Time</label>
        <input
          className="field-input"
          type="datetime-local"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />

        <label className="field-label">Category</label>
        <input
          className="field-input"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          placeholder="e.g. Work, Holiday..."
          maxLength={20}
        />

        <label className="field-label">Icon</label>
        <div className="emoji-picker">
          {emojis.map((e) => (
            <button
              key={e}
              className={`emoji-btn ${form.emoji === e ? "selected" : ""}`}
              onClick={() => setForm({ ...form, emoji: e })}
            >
              {e}
            </button>
          ))}
        </div>

        <label className="field-label">Color</label>
        <div className="color-picker">
          {colors.map((c) => (
            <button
              key={c}
              className={`color-swatch ${form.color === c ? "selected" : ""}`}
              style={{ background: c }}
              onClick={() => setForm({ ...form, color: c })}
            />
          ))}
        </div>

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-add" onClick={handleSubmit}>Add Event</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("All");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  function handleAdd(event) {
    setEvents((prev) => [...prev, event]);
  }

  function handleDelete(id) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }

  const categories = ["All", ...Array.from(new Set(events.map((e) => e.category)))];
  const filtered = filter === "All" ? events : events.filter((e) => e.category === filter);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'Space Grotesk', sans-serif;
          background: #0A0A0F;
          color: #E8E8F0;
          min-height: 100vh;
        }

        .app {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem;
        }

        /* Header */
        .header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 2.5rem;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .header-left {}

        .logo-line {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin-bottom: 0.25rem;
        }

        .logo-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #6C63FF;
          box-shadow: 0 0 12px #6C63FF;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .logo-label {
          font-family: 'Space Mono', monospace;
          font-size: 0.7rem;
          letter-spacing: 0.15em;
          color: #6C63FF;
          text-transform: uppercase;
        }

        h1.title {
          font-size: clamp(1.8rem, 4vw, 2.8rem);
          font-weight: 700;
          color: #FFFFFF;
          letter-spacing: -0.03em;
          line-height: 1.1;
        }

        .subtitle {
          color: #6B6B80;
          font-size: 0.9rem;
          margin-top: 0.4rem;
          font-family: 'Space Mono', monospace;
        }

        .btn-new {
          background: #6C63FF;
          color: #fff;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 10px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: background 0.2s, transform 0.15s;
          white-space: nowrap;
        }
        .btn-new:hover { background: #5a52e0; transform: translateY(-1px); }
        .btn-new:active { transform: translateY(0); }

        /* Filter bar */
        .filter-bar {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-bottom: 2rem;
        }

        .filter-btn {
          background: transparent;
          border: 1px solid #2A2A3A;
          color: #9090A8;
          padding: 0.4rem 1rem;
          border-radius: 20px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.82rem;
          cursor: pointer;
          transition: all 0.18s;
        }
        .filter-btn:hover { border-color: #6C63FF; color: #E8E8F0; }
        .filter-btn.active {
          background: #6C63FF22;
          border-color: #6C63FF;
          color: #A9A5FF;
          font-weight: 600;
        }

        /* Live clock */
        .live-clock {
          font-family: 'Space Mono', monospace;
          font-size: 0.78rem;
          color: #4A4A5A;
          margin-bottom: 2rem;
          letter-spacing: 0.05em;
        }
        .live-clock span { color: #6C63FF; }

        /* Grid */
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.25rem;
        }

        /* Event Card */
        .event-card {
          background: #13131E;
          border: 1px solid #1E1E2E;
          border-radius: 16px;
          padding: 1.4rem;
          position: relative;
          overflow: hidden;
          transition: border-color 0.2s, transform 0.2s;
        }
        .event-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: var(--accent);
          opacity: 0.9;
        }
        .event-card:hover {
          border-color: var(--accent);
          transform: translateY(-3px);
        }

        .card-top {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.9rem;
        }

        .emoji {
          font-size: 1.5rem;
          line-height: 1;
        }

        .category-badge {
          font-size: 0.7rem;
          font-family: 'Space Mono', monospace;
          color: var(--accent);
          background: color-mix(in srgb, var(--accent) 15%, transparent);
          padding: 0.2rem 0.55rem;
          border-radius: 20px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .delete-btn {
          margin-left: auto;
          background: transparent;
          border: none;
          color: #3A3A4A;
          font-size: 1.3rem;
          cursor: pointer;
          line-height: 1;
          padding: 0.1rem 0.3rem;
          border-radius: 4px;
          transition: color 0.15s, background 0.15s;
        }
        .delete-btn:hover { color: #FF3B30; background: #FF3B3010; }

        .event-name {
          font-size: 1.15rem;
          font-weight: 700;
          color: #FFFFFF;
          letter-spacing: -0.02em;
          margin-bottom: 0.25rem;
          line-height: 1.3;
        }

        .event-date {
          font-size: 0.72rem;
          font-family: 'Space Mono', monospace;
          color: #5A5A6E;
          margin-bottom: 1.1rem;
          letter-spacing: 0.03em;
        }

        /* Timer grid */
        .timer-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0.4rem;
          margin-bottom: 1rem;
        }

        .unit-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: #0D0D18;
          border: 1px solid #1E1E2E;
          border-radius: 10px;
          padding: 0.5rem 0.2rem;
        }

        .unit-val {
          font-family: 'Space Mono', monospace;
          font-size: 1.35rem;
          font-weight: 700;
          color: var(--accent);
          line-height: 1;
          transition: transform 0.1s;
        }
        .unit-val.tick { transform: scale(1.08); }

        .unit-label {
          font-size: 0.6rem;
          color: #4A4A5A;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-top: 0.25rem;
        }

        /* Progress bar */
        .progress-bar-track {
          background: #1A1A28;
          border-radius: 4px;
          height: 4px;
          overflow: hidden;
          margin-bottom: 0.4rem;
        }
        .progress-bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 1s linear;
          opacity: 0.8;
        }
        .progress-label {
          font-size: 0.68rem;
          color: #4A4A5A;
          font-family: 'Space Mono', monospace;
          text-align: right;
        }

        .expired-msg {
          text-align: center;
          font-size: 1.1rem;
          font-weight: 600;
          color: #34C759;
          padding: 1rem 0;
          letter-spacing: -0.01em;
        }

        .parse-error {
          color: #FF3B30;
          font-size: 0.82rem;
          font-family: 'Space Mono', monospace;
          padding: 0.75rem 0;
        }

        /* Empty state */
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #3A3A4A;
          grid-column: 1 / -1;
        }
        .empty-icon { font-size: 2.5rem; margin-bottom: 1rem; }
        .empty-text { font-size: 1rem; }

        /* Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.75);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 1rem;
        }

        .modal {
          background: #13131E;
          border: 1px solid #2A2A3A;
          border-radius: 18px;
          padding: 2rem;
          width: 100%;
          max-width: 420px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-title {
          font-size: 1.3rem;
          font-weight: 700;
          color: #FFFFFF;
          margin-bottom: 1.5rem;
          letter-spacing: -0.02em;
        }

        .field-label {
          display: block;
          font-size: 0.75rem;
          font-family: 'Space Mono', monospace;
          color: #6B6B80;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: 0.4rem;
          margin-top: 1rem;
        }
        .field-label:first-of-type { margin-top: 0; }

        .field-input {
          width: 100%;
          background: #0D0D18;
          border: 1px solid #2A2A3A;
          border-radius: 8px;
          color: #E8E8F0;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.9rem;
          padding: 0.6rem 0.9rem;
          outline: none;
          transition: border-color 0.15s;
        }
        .field-input:focus { border-color: #6C63FF; }
        .field-input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          filter: invert(0.5);
        }

        .emoji-picker {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        .emoji-btn {
          background: #0D0D18;
          border: 1px solid #2A2A3A;
          border-radius: 8px;
          font-size: 1.2rem;
          width: 40px; height: 40px;
          cursor: pointer;
          transition: border-color 0.15s;
        }
        .emoji-btn.selected { border-color: #6C63FF; background: #6C63FF22; }
        .emoji-btn:hover { border-color: #6C63FF; }

        .color-picker {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .color-swatch {
          width: 28px; height: 28px;
          border-radius: 50%;
          border: 2px solid transparent;
          cursor: pointer;
          transition: transform 0.15s, border-color 0.15s;
        }
        .color-swatch:hover { transform: scale(1.15); }
        .color-swatch.selected {
          border-color: #FFFFFF;
          transform: scale(1.15);
          box-shadow: 0 0 0 2px #0D0D18;
        }

        .modal-error {
          color: #FF3B30;
          font-size: 0.8rem;
          font-family: 'Space Mono', monospace;
          margin-top: 1rem;
        }

        .modal-actions {
          display: flex;
          gap: 0.75rem;
          margin-top: 1.5rem;
        }

        .btn-cancel {
          flex: 1;
          background: transparent;
          border: 1px solid #2A2A3A;
          color: #6B6B80;
          padding: 0.7rem;
          border-radius: 9px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.9rem;
          cursor: pointer;
          transition: border-color 0.15s;
        }
        .btn-cancel:hover { border-color: #6B6B80; color: #E8E8F0; }

        .btn-add {
          flex: 2;
          background: #6C63FF;
          border: none;
          color: #fff;
          padding: 0.7rem;
          border-radius: 9px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.15s;
        }
        .btn-add:hover { background: #5a52e0; }

        @media (max-width: 480px) {
          .header { flex-direction: column; align-items: flex-start; }
          .btn-new { width: 100%; justify-content: center; }
          .timer-grid { gap: 0.25rem; }
          .unit-val { font-size: 1.1rem; }
        }
      `}</style>

      <div className="app">
        <div className="header">
          <div className="header-left">
            <div className="logo-line">
              <div className="logo-dot" />
              <span className="logo-label">Live Countdown</span>
            </div>
            <h1 className="title">Event Dashboard</h1>
            <p className="subtitle">
              {events.length} event{events.length !== 1 ? "s" : ""} tracked
            </p>
          </div>
          <button className="btn-new" onClick={() => setShowModal(true)}>
            + Add Event
          </button>
        </div>

        <p className="live-clock">
          System time:{" "}
          <span>
            {now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
            {" · "}
            {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </p>

        <div className="filter-bar">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${filter === cat ? "active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p className="empty-text">No events in this category.</p>
            </div>
          ) : (
            filtered.map((event) => (
              <CountdownTimer key={event.id} event={event} onDelete={handleDelete} />
            ))
          )}
        </div>
      </div>

      {showModal && (
        <AddEventModal onAdd={handleAdd} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}