"use client";

import { useState, useEffect } from "react";

const ACTIVITIES = [
  { id: "timeleft", label: "Go to a Timeleft dinner", category: "Social" },
  { id: "jc-connects", label: "Attend a JC Connects event", category: "Social" },
  { id: "bjj", label: "Train BJJ with someone new", category: "Social" },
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

const STORAGE_KEY = "root-score-completed";

function getLevel(count: number) {
  if (count === 0) return { name: "Tourist", emoji: "🧳" };
  if (count <= 2) return { name: "Visitor", emoji: "👀" };
  if (count <= 4) return { name: "Newcomer", emoji: "🌱" };
  if (count <= 6) return { name: "Neighbor", emoji: "🏘️" };
  if (count <= 9) return { name: "Local", emoji: "🌳" };
  return { name: "Rooted", emoji: "🌿" };
}

export default function Home() {
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setCompleted(new Set(JSON.parse(saved)));
    setMounted(true);
  }, []);

  function toggle(id: string) {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }

  const progress = Math.round((completed.size / ACTIVITIES.length) * 100);
  const level = getLevel(completed.size);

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

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-stone-500">Your level</p>
              <p className="text-2xl font-bold">
                {level.emoji} {level.name}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-stone-500">Progress</p>
              <p className="text-2xl font-bold">{completed.size}/{ACTIVITIES.length}</p>
            </div>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          {ACTIVITIES.map((a) => (
            <button
              key={a.id}
              onClick={() => toggle(a.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                completed.has(a.id)
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-white hover:bg-stone-50"
              } shadow-sm`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-sm transition-all ${
                  completed.has(a.id)
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-stone-300"
                }`}
              >
                {completed.has(a.id) && "✓"}
              </span>
              <span className="flex-1 font-medium">{a.label}</span>
              <span className="text-xs text-stone-400">{a.category}</span>
            </button>
          ))}
        </div>

        <footer className="mt-12 text-center text-xs text-stone-400">
          Put down roots. Level up.
        </footer>
      </div>
    </div>
  );
}
