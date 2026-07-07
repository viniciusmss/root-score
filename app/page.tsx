"use client";

import { useState, useEffect } from "react";

const ACTIVITIES = [
  { id: "timeleft", label: "Go to a Timeleft dinner", category: "Social" },
  { id: "jc-connects", label: "Attend a JC Connects event", category: "Social" },
  { id: "uncommons", label: "Commander night at The Uncommons", category: "Social" },
  { id: "coffee-shop", label: "Become a regular at a coffee shop", category: "Places" },
  { id: "neighborhood-walk", label: "Walk a new neighborhood end-to-end", category: "Explore" },
  { id: "local-restaurant", label: "Eat at a local spot 3 times", category: "Places" },
  { id: "invite-someone", label: "Invite someone to hang out", category: "Social" },
  { id: "joy-list", label: "Attend a Joy List event", category: "Social" },
  { id: "farmers-market", label: "Visit a local farmers market", category: "Explore" },
  { id: "volunteer", label: "Volunteer for something local", category: "Community" },
  { id: "barber", label: "Find a go-to barber or barista", category: "Places" },
  { id: "neighbor", label: "Learn a neighbor's name", category: "Community" },
];

const LEGACY_KEY = "root-score-completed";
const LOG_KEY = "root-score-log";

type LogEntry = { id: string; date: string }; // date = YYYY-MM-DD local

function getLevel(count: number) {
  if (count === 0) return { name: "Tourist", emoji: "🧳" };
  if (count <= 2) return { name: "Visitor", emoji: "👀" };
  if (count <= 4) return { name: "Newcomer", emoji: "🌱" };
  if (count <= 6) return { name: "Neighbor", emoji: "🏘️" };
  if (count <= 9) return { name: "Local", emoji: "🌳" };
  return { name: "Rooted", emoji: "🌿" };
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ISO-ish week key (weeks start Monday), local time
function weekKey(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const day = (date.getDay() + 6) % 7; // Mon=0
  date.setDate(date.getDate() - day); // back to Monday
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function prevWeekKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d - 7);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Consecutive weeks (ending this week or last week) with at least one logged event.
// The streak isn't broken until a full week passes with nothing logged.
function weeklyStreak(log: LogEntry[]) {
  if (log.length === 0) return 0;
  const weeks = new Set(log.map((e) => weekKey(e.date)));
  let cursor = weekKey(todayStr());
  if (!weeks.has(cursor)) cursor = prevWeekKey(cursor); // grace for the current week
  let streak = 0;
  while (weeks.has(cursor)) {
    streak++;
    cursor = prevWeekKey(cursor);
  }
  return streak;
}

export default function Home() {
  const [log, setLog] = useState<LogEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLog = localStorage.getItem(LOG_KEY);
    if (savedLog) {
      setLog(JSON.parse(savedLog));
    } else {
      // migrate v1: one entry per previously-completed activity, dated today
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const migrated: LogEntry[] = JSON.parse(legacy).map((id: string) => ({ id, date: todayStr() }));
        localStorage.setItem(LOG_KEY, JSON.stringify(migrated));
        setLog(migrated);
      }
    }
    setMounted(true);
  }, []);

  function save(next: LogEntry[]) {
    localStorage.setItem(LOG_KEY, JSON.stringify(next));
    setLog(next);
  }

  // Click = log it today. Click again the same day = undo today's entry.
  function logToday(id: string) {
    const today = todayStr();
    const existsToday = log.some((e) => e.id === id && e.date === today);
    if (existsToday) {
      const idx = log.findIndex((e) => e.id === id && e.date === today);
      save([...log.slice(0, idx), ...log.slice(idx + 1)]);
    } else {
      save([...log, { id, date: today }]);
    }
  }

  const doneIds = new Set(log.map((e) => e.id));
  const counts = new Map<string, number>();
  for (const e of log) counts.set(e.id, (counts.get(e.id) ?? 0) + 1);
  const progress = Math.round((doneIds.size / ACTIVITIES.length) * 100);
  const level = getLevel(doneIds.size);
  const streak = weeklyStreak(log);
  const today = todayStr();
  const recent = [...log].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const labelOf = (id: string) => ACTIVITIES.find((a) => a.id === id)?.label ?? id;

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-lg px-6 py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">Root Score</h1>
          <p className="mt-1 text-stone-500">
            Gamify becoming rooted in your city
          </p>
        </header>

        <div className="mb-4 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-stone-500">Your level</p>
              <p className="text-2xl font-bold">
                {level.emoji} {level.name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-stone-500">Progress</p>
              <p className="text-2xl font-bold">{doneIds.size}/{ACTIVITIES.length}</p>
            </div>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mb-8 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-stone-500">Weekly streak</p>
          <p className="text-xl font-bold">
            {streak > 0 ? `🔥 ${streak} week${streak === 1 ? "" : "s"}` : "🪵 log something this week"}
          </p>
        </div>

        <div className="space-y-2">
          {ACTIVITIES.map((a) => {
            const n = counts.get(a.id) ?? 0;
            const loggedToday = log.some((e) => e.id === a.id && e.date === today);
            return (
              <button
                key={a.id}
                onClick={() => logToday(a.id)}
                title={loggedToday ? "Logged today — tap to undo" : "Tap to log today"}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                  n > 0 ? "bg-emerald-50 text-emerald-800" : "bg-white hover:bg-stone-50"
                } shadow-sm`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm transition-all ${
                    n > 0
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-stone-300"
                  }`}
                >
                  {n > 0 && "✓"}
                </span>
                <span className="flex-1 font-medium">{a.label}</span>
                {n > 1 && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    ×{n}
                  </span>
                )}
                <span className="text-xs text-stone-400">{a.category}</span>
              </button>
            );
          })}
        </div>

        {recent.length > 0 && (
          <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
            <p className="mb-3 text-sm font-medium text-stone-500">Recent</p>
            <ul className="space-y-1.5">
              {recent.map((e, i) => (
                <li key={`${e.id}-${e.date}-${i}`} className="flex justify-between text-sm">
                  <span>{labelOf(e.id)}</span>
                  <span className="tabular-nums text-stone-400">{e.date}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <footer className="mt-12 text-center text-xs text-stone-400">
          Put down roots. Level up. Keep the streak.
        </footer>
      </div>
    </div>
  );
}
