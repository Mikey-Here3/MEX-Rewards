"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface LeaderboardUser {
  rank: number;
  username: string;
  firstName: string;
  points: number;
}

function getRankEmoji(rank: number): string {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
}

function getRankColor(rank: number): string {
  if (rank === 1) return "linear-gradient(135deg, #ffd700, #ffaa00)";
  if (rank === 2) return "linear-gradient(135deg, #c0c0c0, #a0a0a0)";
  if (rank === 3) return "linear-gradient(135deg, #cd7f32, #b87333)";
  return "transparent";
}

export default function LeaderboardPage() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setUsers(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: "100vh" }}>
      <div className="gradient-bg" />

      {/* Navigation */}
      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 40px", maxWidth: "1200px", margin: "0 auto" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <span style={{ fontSize: "1.5rem" }}>💎</span>
          <span style={{ fontSize: "1.3rem", fontWeight: 800 }} className="gradient-text">MEX Rewards</span>
        </Link>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/dashboard" className="nav-link">Dashboard</Link>
        </div>
      </nav>

      {/* Header */}
      <section style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px", textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 900, marginBottom: "12px" }}>
          🏆 <span className="gradient-text">Leaderboard</span>
        </h1>
        <p style={{ color: "var(--color-text-muted)", fontSize: "1.05rem" }}>
          Top community members ranked by points
        </p>
      </section>

      {/* Leaderboard */}
      <section style={{ maxWidth: "700px", margin: "0 auto", padding: "0 20px 80px" }}>
        <div className="glass-card" style={{ padding: "8px", overflow: "hidden" }}>
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center", color: "var(--color-text-muted)" }}>
              <div className="pulse" style={{ fontSize: "2rem", marginBottom: "12px" }}>⏳</div>
              Loading leaderboard...
            </div>
          ) : users.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center", color: "var(--color-text-muted)" }}>
              <div style={{ fontSize: "2rem", marginBottom: "12px" }}>🏜️</div>
              No users yet. Be the first to join!
            </div>
          ) : (
            users.map((user) => (
              <div key={user.rank} className="leaderboard-row" style={{
                background: user.rank <= 3 ? "rgba(139, 92, 246, 0.06)" : "transparent",
              }}>
                {/* Rank badge */}
                <div style={{
                  width: "44px", height: "44px", borderRadius: "12px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 800, fontSize: user.rank <= 3 ? "1.3rem" : "0.9rem",
                  background: user.rank <= 3 ? getRankColor(user.rank) : "rgba(139, 92, 246, 0.1)",
                  color: user.rank <= 3 ? "#000" : "var(--color-text-muted)",
                  flexShrink: 0,
                }}>
                  {getRankEmoji(user.rank)}
                </div>

                {/* User info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                    {user.firstName || "Anonymous"}
                  </div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: "0.8rem" }}>
                    @{user.username || "—"}
                  </div>
                </div>

                {/* Points */}
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--color-primary-light)" }}>
                    {user.points.toLocaleString()}
                  </div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: "0.75rem" }}>points</div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
