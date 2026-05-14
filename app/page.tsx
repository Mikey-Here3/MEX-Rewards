"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Animated counter component
function AnimatedCounter({ target, label }: { target: number; label: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <div className="glass-card p-6 text-center">
      <div className="stat-number gradient-text">{count.toLocaleString()}</div>
      <div style={{ color: "var(--color-text-muted)", marginTop: "4px", fontSize: "0.9rem" }}>{label}</div>
    </div>
  );
}

// Feature card component
function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="glass-card p-6">
      <div style={{ fontSize: "2rem", marginBottom: "12px" }}>{icon}</div>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "8px" }}>{title}</h3>
      <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: 1.6 }}>{desc}</p>
    </div>
  );
}

export default function HomePage() {
  const [stats, setStats] = useState({ totalUsers: 0, totalCheckIns: 0, totalReferrals: 0 });

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStats({
            totalUsers: data.data.totalUsers,
            totalCheckIns: data.data.totalCheckIns,
            totalReferrals: data.data.totalReferrals,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div style={{ minHeight: "100vh" }}>
      <div className="gradient-bg" />

      {/* Navigation */}
      <nav style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "20px 40px", maxWidth: "1200px", margin: "0 auto",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "1.5rem" }}>💎</span>
          <span style={{ fontSize: "1.3rem", fontWeight: 800 }} className="gradient-text">MEX Rewards</span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <Link href="/leaderboard" className="nav-link">Leaderboard</Link>
          <Link href="/dashboard" className="nav-link">Dashboard</Link>
          <a href="https://t.me/MEXRewardsBot" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
            🚀 Open Bot
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        maxWidth: "1200px", margin: "0 auto", padding: "80px 40px",
        textAlign: "center",
      }}>
        <div className="float" style={{ fontSize: "4rem", marginBottom: "20px" }}>💎</div>
        <h1 style={{ fontSize: "3.5rem", fontWeight: 900, lineHeight: 1.1, marginBottom: "20px" }}>
          Earn Rewards.<br />
          <span className="gradient-text">Grow Together.</span>
        </h1>
        <p style={{
          fontSize: "1.2rem", color: "var(--color-text-muted)", maxWidth: "600px",
          margin: "0 auto 40px", lineHeight: 1.7,
        }}>
          Join the MEX community on Telegram. Complete tasks, invite friends, and earn points
          that will unlock exclusive rewards when the MEX token launches.
        </p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
          <a href="https://t.me/MEXRewardsBot" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ fontSize: "1.1rem", padding: "16px 40px" }}>
            🚀 Start Earning Now
          </a>
          <Link href="/leaderboard" className="btn-secondary" style={{ fontSize: "1.1rem", padding: "16px 40px" }}>
            🏆 View Leaderboard
          </Link>
        </div>
      </section>

      {/* Live Stats */}
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 40px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "30px" }}>
          <div className="pulse" style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--color-success)" }} />
          <span style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "2px" }}>Live Stats</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px" }}>
          <AnimatedCounter target={stats.totalUsers} label="Community Members" />
          <AnimatedCounter target={stats.totalCheckIns} label="Total Check-ins" />
          <AnimatedCounter target={stats.totalReferrals} label="Referrals Made" />
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 40px 80px" }}>
        <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 800, marginBottom: "40px" }}>
          How It <span className="gradient-text">Works</span>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px" }}>
          <FeatureCard icon="📝" title="Register" desc="Send /start to @MEXRewardsBot on Telegram to create your account and get your unique referral code." />
          <FeatureCard icon="🎁" title="Daily Check-in" desc="Claim +2 points every 24 hours with /daily. Consistency is rewarded — build streaks for bigger gains." />
          <FeatureCard icon="👥" title="Invite Friends" desc="Share your referral link. You earn +20 points per invite, and your friends get +5 bonus points." />
          <FeatureCard icon="📋" title="Complete Tasks" desc="Follow socials, join groups, and complete community tasks to earn bonus points." />
          <FeatureCard icon="🏆" title="Climb Ranks" desc="Compete on the leaderboard. Top earners will receive exclusive rewards when MEX token launches." />
          <FeatureCard icon="🚀" title="Future Rewards" desc="Your points today will convert to MEX tokens tomorrow. Early adopters get the biggest advantage." />
        </div>
      </section>

      {/* CTA */}
      <section style={{
        maxWidth: "800px", margin: "0 auto", padding: "0 40px 100px", textAlign: "center",
      }}>
        <div className="glass-card glow-purple" style={{ padding: "60px 40px" }}>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "16px" }}>
            Ready to Start <span className="gradient-text">Earning?</span>
          </h2>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "30px", fontSize: "1.1rem" }}>
            Join thousands of community members building the future of MEX together.
          </p>
          <a href="https://t.me/MEXRewardsBot" target="_blank" rel="noopener noreferrer"
            className="btn-primary" style={{ fontSize: "1.1rem", padding: "16px 48px" }}>
            💎 Join MEX Rewards Bot
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid var(--color-border)", padding: "30px 40px",
        textAlign: "center", color: "var(--color-text-muted)", fontSize: "0.85rem",
      }}>
        <p>© 2024 MEX Rewards. Building community first. 💎</p>
      </footer>
    </div>
  );
}
