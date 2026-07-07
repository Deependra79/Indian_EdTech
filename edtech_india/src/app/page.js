"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getArticles } from "@/services/db";
import BlogCard from "@/components/BlogCard";
import styles from "./page.module.css";

const CATEGORIES = ["All", "Technology", "Design", "Business", "Lifestyle"];

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Fetch articles from the database layer
    // (Only includes published articles on the homepage, but we allow drafts in the dashboard)
    const data = getArticles(activeCategory, searchQuery, false);
    setArticles(data);
    setIsLoaded(true);
  }, [activeCategory, searchQuery]);

  // Format date nicely
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  // Find the featured (most recent) article for the Hero display
  const featuredArticle = articles.length > 0 ? articles[0] : null;
  const gridArticles = articles.length > 1 ? articles.slice(1) : [];

  const handleResetFilters = () => {
    setActiveCategory("All");
    setSearchQuery("");
  };

  return (
    <div className="container" style={{ minHeight: "70vh" }}>
      {/* Featured Hero Article */}
      {isLoaded && featuredArticle && activeCategory === "All" && searchQuery === "" && (
        <section className={styles.heroSection}>
          <div className={`glass ${styles.heroCard}`}>
            <div className={styles.heroImageWrapper}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={featuredArticle.coverImage} 
                alt={featuredArticle.title} 
                className={styles.heroImage} 
              />
            </div>
            
            <div className={styles.heroContent}>
              <div className={styles.heroMeta}>
                <span className={styles.heroCategory}>{featuredArticle.category}</span>
                <span className={styles.heroReadTime}>{featuredArticle.readTime}</span>
              </div>
              
              <Link href={`/posts/${featuredArticle.id}`}>
                <h1 className={styles.heroTitle}>{featuredArticle.title}</h1>
              </Link>
              
              <p className={styles.heroExcerpt}>{featuredArticle.excerpt}</p>
              
              <div className={styles.heroAuthor}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={featuredArticle.author.avatar} 
                  alt={featuredArticle.author.name} 
                  className={styles.heroAvatar} 
                />
                <div>
                  <div className={styles.heroAuthorName}>{featuredArticle.author.name}</div>
                  <div className={styles.heroDate}>{formatDate(featuredArticle.date)}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Feed Controls: Category Pills & Search */}
      <section className={styles.controlsRow}>
        <div className={styles.categoryPills}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`${styles.pill} ${activeCategory === cat ? styles.activePill : ""}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className={styles.searchWrapper}>
          <svg
            className={styles.searchIcon}
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search articles, tags..."
            className={`input-field ${styles.searchInput}`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </section>

      {/* Article Grid / Empty State */}
      <section style={{ marginBottom: "4rem" }}>
        {isLoaded && articles.length === 0 ? (
          <div className={`glass ${styles.emptyState}`}>
            <h2 className={styles.emptyTitle}>No articles found</h2>
            <p className={styles.emptyText}>
              We couldn't find any articles matching your filters. Try resetting search or choosing a different category.
            </p>
            <button className="btn-primary" onClick={handleResetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {activeCategory === "All" && searchQuery === "" && articles.length > 1 && (
              <h2 className={styles.sectionTitle}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-primary)" }}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>
                <span>Latest Publications</span>
              </h2>
            )}
            
            <div className={styles.grid}>
              {/* Show everything in the grid if search/category is applied, otherwise skip featured article */}
              {activeCategory !== "All" || searchQuery !== "" ? (
                articles.map((art) => <BlogCard key={art.id} article={art} />)
              ) : (
                <>
                  {featuredArticle && <div className="hide-on-desktop-maybe-grid" style={{ display: "none" }}></div>}
                  {gridArticles.map((art) => <BlogCard key={art.id} article={art} />)}
                  {articles.length === 1 && (
                    // Fallback to show the only article in grid if it was just 1 item (e.g. single item matched)
                    <BlogCard article={featuredArticle} />
                  )}
                </>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
