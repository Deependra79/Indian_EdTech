"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getArticles, deleteArticle } from "@/services/db";
import styles from "./admin.module.css";

export default function AdminDashboard() {
  const [articles, setArticles] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Stats calculation
  const totalArticles = articles.length;
  const publishedCount = articles.filter(a => !a.isDraft).length;
  const draftCount = articles.filter(a => a.isDraft).length;
  const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);
  const totalLikes = articles.reduce((sum, a) => sum + (a.likes || 0), 0);

  useEffect(() => {
    // Load all articles (including drafts)
    const data = getArticles("All", "", true);
    setArticles(data);
    setIsLoaded(true);
  }, []);

  const handleDelete = (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      const success = deleteArticle(id);
      if (success) {
        setArticles(articles.filter(art => art.id !== id));
      }
    }
  };

  // Mock performance chart data (views over last 7 days)
  const chartData = [
    { label: "Mon", value: 120 },
    { label: "Tue", value: 185 },
    { label: "Wed", value: 240 },
    { label: "Thu", value: 160 },
    { label: "Fri", value: 290 },
    { label: "Sat", value: 380 },
    { label: "Sun", value: 410 }
  ];
  const maxChartValue = Math.max(...chartData.map(d => d.value));

  // Format date nicely
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  if (!isLoaded) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <p>Loading writer studio dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginBottom: "4rem" }}>
      {/* Dashboard Actions Header */}
      <div className={styles.dashboardHeader}>
        <div className={styles.titleWrapper}>
          <h1 className={styles.title}>Writer Studio</h1>
          <p className={styles.subtitle}>Create, edit, publish, and track your content performance.</p>
        </div>
        <Link href="/admin/new" className="btn-primary">
          <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            <span>Create New Article</span>
          </span>
        </Link>
      </div>

      {/* Stats Cards Grid */}
      <section className={styles.statsGrid}>
        <div className={`glass ${styles.statCard}`}>
          <div className={styles.statIcon}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Articles</span>
            <span className={styles.statValue}>{totalArticles}</span>
          </div>
        </div>

        <div className={`glass ${styles.statCard}`}>
          <div className={`${styles.statIcon} ${styles.statIconSecondary}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Views</span>
            <span className={styles.statValue}>{totalViews.toLocaleString()}</span>
          </div>
        </div>

        <div className={`glass ${styles.statCard}`}>
          <div className={styles.statIcon}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-secondary)" }}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Likes</span>
            <span className={styles.statValue}>{totalLikes.toLocaleString()}</span>
          </div>
        </div>

        <div className={`glass ${styles.statCard}`}>
          <div className={`${styles.statIcon} ${styles.statIconSecondary}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20a2 2 0 0 0 .81-3.37L15 11l-5.81 5.63a2 2 0 0 0-.25 2.53l.36.47A2 2 0 0 0 10.87 20H20Z"/><path d="M14 6.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"/><path d="M3 20H4Z"/><path d="m11.83 12.33 1.13-1.07Z"/></svg>
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Status (Pub/Drf)</span>
            <span className={styles.statValue}>{publishedCount} / {draftCount}</span>
          </div>
        </div>
      </section>

      {/* Performance Graph Section */}
      <section className={`glass ${styles.chartCard}`}>
        <h2 className={styles.chartTitle}>Audience Analytics (Views Trend)</h2>
        <div className={styles.chartContainer}>
          {chartData.map((d, index) => {
            const pct = (d.value / maxChartValue) * 100;
            return (
              <div key={index} className={styles.chartColumn}>
                <div className={styles.chartBarWrapper}>
                  <div 
                    className={styles.chartBar} 
                    style={{ height: `${pct}%` }}
                  >
                    <span className={styles.chartBarValue}>{d.value}</span>
                  </div>
                </div>
                <span className={styles.chartLabel}>{d.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Articles Management Table */}
      <section className={`glass ${styles.tableCard}`}>
        <h2 style={{ fontSize: "1.25rem", margin: "0.5rem 0.5rem 1.5rem 0.5rem", fontWeight: "750" }}>
          Manage Publications
        </h2>
        {articles.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>
            No articles found. Click "Create New Article" to write your first post!
          </p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Views</th>
                <th>Likes</th>
                <th>Date</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((art) => (
                <tr key={art.id}>
                  <td>
                    <Link href={`/posts/${art.id}`} className={styles.tableTitle} title="View article reader page">
                      {art.title}
                    </Link>
                  </td>
                  <td>
                    <span style={{ fontSize: "0.9rem" }}>{art.category}</span>
                  </td>
                  <td>
                    <span className={`${styles.statusPill} ${art.isDraft ? styles.statusDraft : styles.statusPublished}`}>
                      {art.isDraft ? "Draft" : "Published"}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: "600" }}>
                      {art.views || 0}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontFamily: "var(--font-display)", fontWeight: "600" }}>
                      {art.likes || 0}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      {formatDate(art.date)}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionBtns} style={{ justifyContent: "flex-end" }}>
                      <Link 
                        href={`/admin/edit/${art.id}`} 
                        className={`${styles.actionBtn} ${styles.editBtn}`}
                        title="Edit Article"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                      </Link>
                      <button 
                        onClick={() => handleDelete(art.id, art.title)} 
                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                        title="Delete Article"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
