"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AnalyticsSummary } from "@/types";

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: string; color: string }) {
  return (
    <div className="glass-card" style={{ padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", marginBottom: "8px" }}>{label}</div>
          <div style={{ fontSize: "2rem", fontWeight: 800, color }}>{typeof value === "number" ? value.toLocaleString() : value}</div>
        </div>
        <div style={{ fontSize: "2rem", opacity: 0.6 }}>{icon}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setAnalytics(data.data);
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
          <Link href="/leaderboard" className="nav-link">Leaderboard</Link>
        </div>
      </nav>

      {/* Header */}
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 40px 20px" }}>
        <h1 style={{ fontSize: "2.2rem", fontWeight: 900, marginBottom: "8px" }}>
          📊 <span className="gradient-text">Admin Dashboard</span>
        </h1>
        <p style={{ color: "var(--color-text-muted)" }}>Real-time community analytics</p>
      </section>

      {/* Stats Grid */}
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "30px 40px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-muted)" }}>
            <div className="pulse" style={{ fontSize: "2rem" }}>⏳</div>
            <p>Loading analytics...</p>
          </div>
        ) : analytics ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "30px" }}>
              <StatCard label="Total Users" value={analytics.totalUsers} icon="👥" color="var(--color-primary-light)" />
              <StatCard label="Active Today" value={analytics.activeUsersToday} icon="🟢" color="var(--color-success)" />
              <StatCard label="Active This Week" value={analytics.activeUsersWeek} icon="📅" color="var(--color-accent)" />
              <StatCard label="Total Referrals" value={analytics.totalReferrals} icon="🔗" color="var(--color-warning)" />
              <StatCard label="Total Check-ins" value={analytics.totalCheckIns} icon="✅" color="#10b981" />
              <StatCard label="Tasks Completed" value={analytics.totalTaskCompletions} icon="📋" color="#f472b6" />
            </div>

            {/* Growth Chart (simple bar chart) */}
            <div className="glass-card" style={{ padding: "30px" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "20px" }}>📈 Growth (Last 30 Days)</h3>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height: "200px", overflow: "hidden" }}>
                {analytics.growthData.slice(-30).map((day, i) => {
                  const maxUsers = Math.max(...analytics.growthData.map((d) => d.users), 1);
                  const height = Math.max((day.users / maxUsers) * 180, 4);
                  return (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                      <div style={{
                        width: "100%", maxWidth: "20px", height: `${height}px`,
                        background: "linear-gradient(to top, var(--color-primary), var(--color-accent))",
                        borderRadius: "4px 4px 0 0", minHeight: "4px",
                        transition: "height 0.5s ease",
                      }} title={`${day.date}: ${day.users} new users`} />
                    </div>
                  );
                })}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px", fontSize: "0.7rem", color: "var(--color-text-muted)" }}>
                <span>30 days ago</span>
                <span>Today</span>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "60px", color: "var(--color-text-muted)" }}>
            <p>Failed to load analytics. Make sure the database is connected.</p>
          </div>
        )}
      </section>
    </div>
  );
}
