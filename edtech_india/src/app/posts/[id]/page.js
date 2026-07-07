"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  getArticleById, 
  getArticles, 
  likeArticle, 
  incrementViews, 
  getComments, 
  addComment, 
  deleteComment 
} from "@/services/db";
import BlogCard from "@/components/BlogCard";
import styles from "./post.module.css";

export default function PostPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const { user, triggerLogin } = useAuth();

  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  // Likes state
  const [likesCount, setLikesCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  
  // Comments state
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  
  // UI States
  const [copied, setCopied] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const art = getArticleById(id);
    if (!art) {
      // If article not found, redirect to home
      router.push("/");
      return;
    }

    setArticle(art);
    setLikesCount(art.likes);
    incrementViews(id);

    // Get related articles (same category, excluding current one, up to 2 items)
    const allRelated = getArticles(art.category, "", false)
      .filter(item => item.id !== id)
      .slice(0, 2);
    setRelated(allRelated);

    // Get comments
    const list = getComments(id);
    setComments(list);

    setIsLoaded(true);

    // Reading progress event listener
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const progress = (window.scrollY / totalScroll) * 100;
        setScrollProgress(progress);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [id, router]);

  const handleLike = () => {
    if (hasLiked) return;
    
    // Guard: require authentication
    if (!user) {
      triggerLogin((loggedInUser) => {
        if (loggedInUser) {
          // Callback after successful login
          const newCount = likeArticle(id);
          setLikesCount(newCount);
          setHasLiked(true);
        }
      });
      return;
    }

    const newCount = likeArticle(id);
    setLikesCount(newCount);
    setHasLiked(true);
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!user || !commentText.trim()) return;
    
    const name = user.name;
    const comment = addComment(id, name, commentText);
    
    if (comment) {
      setComments([...comments, comment]);
      setCommentText("");
    }
  };

  const handleDeleteComment = (commentId) => {
    const success = deleteComment(id, commentId);
    if (success) {
      setComments(comments.filter(c => c.id !== commentId));
    }
  };

  // Format date nicely
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  if (!isLoaded || !article) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <p>Loading reading view...</p>
      </div>
    );
  }

  return (
    <>
      {/* Fixed scroll progress indicator */}
      <div className="reading-progress-container">
        <div 
          className="reading-progress-bar" 
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="container">
        <button onClick={() => router.push("/")} className={styles.backBtn}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          <span>Back to Feed</span>
        </button>

        <article>
          {/* Article Meta Header */}
          <div className={styles.articleHeader}>
            <span className={styles.category}>{article.category}</span>
            <h1 className={styles.title}>{article.title}</h1>
            <p className={styles.subtitle}>{article.subtitle}</p>

            {/* Author Block */}
            <div className={styles.authorCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.author.avatar} alt={article.author.name} className={styles.avatar} />
              <div>
                <div className={styles.authorName}>{article.author.name}</div>
                <div className={styles.bio}>{article.author.bio}</div>
              </div>
              <div className={styles.metaInfo}>
                <div>Published: <strong>{formatDate(article.date)}</strong></div>
                <div>Est. Reading: <strong>{article.readTime}</strong></div>
              </div>
            </div>
          </div>

          {/* Cover Photo */}
          <div className={styles.coverWrapper}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={article.coverImage} alt={article.title} className={styles.cover} />
          </div>

          {/* Body Content */}
          <div 
            className={styles.bodyContent} 
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Interactive Actions Panel */}
          <div className={styles.actionsPanel}>
            <button 
              onClick={handleLike} 
              className={`${styles.actionBtn} ${hasLiked ? styles.likedBtn : ""}`}
              disabled={hasLiked}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill={hasLiked ? "currentColor" : "none"} 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
              </svg>
              <span>{hasLiked ? "Liked" : "Like"} ({likesCount})</span>
            </button>

            <button onClick={handleCopyLink} className={styles.actionBtn}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <span>{copied ? "Link Copied!" : "Copy Link"}</span>
            </button>
          </div>
        </article>

        {/* Comments Section */}
        <section className={styles.commentsSection}>
          <h2 className={styles.commentsTitle}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-primary)" }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span>Discussion ({comments.length})</span>
          </h2>

          {/* New Comment Form (Protected) */}
          {user ? (
            <form className={`glass ${styles.commentForm}`} onSubmit={handleAddComment}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  style={{ width: "1.75rem", height: "1.75rem", borderRadius: "50%", objectFit: "cover" }} 
                />
                <span style={{ fontSize: "0.9rem", fontWeight: "700" }}>{user.name}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>(Commenting as)</span>
              </div>
              <div className={styles.formGrid}>
                <textarea 
                  rows="4" 
                  placeholder="Share your thoughts..." 
                  className="input-field" 
                  style={{ resize: "vertical" }}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" style={{ alignSelf: "flex-end", padding: "0.6rem 1.5rem" }}>
                Submit Comment
              </button>
            </form>
          ) : (
            /* Guest Login Prompts */
            <div className={`glass ${styles.commentForm}`} style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
              <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Join the conversation</h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
                Sign in with your Google or Apple account to write comments and share feedback.
              </p>
              <button 
                type="button" 
                onClick={() => triggerLogin()} 
                className="btn-primary"
                style={{ padding: "0.6rem 1.5rem" }}
              >
                Sign In to Comment
              </button>
            </div>
          )}

          {/* Comments List */}
          <div className={styles.commentList}>
            {comments.length === 0 ? (
              <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.95rem" }}>
                No comments yet. Be the first to share your thoughts!
              </p>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className={`glass ${styles.commentCard}`}>
                  <div className={styles.commentHeader}>
                    <div>
                      <span className={styles.commenterName}>{comment.name}</span>
                      <span className={styles.commentDate} style={{ marginLeft: "0.75rem" }}>
                        {formatDate(comment.date)}
                      </span>
                    </div>
                    {/* Delete button (only show for Admin or the comment author) */}
                    {user && (user.role === "admin" || user.name === comment.name) && (
                      <button 
                        onClick={() => handleDeleteComment(comment.id)} 
                        className={styles.deleteCommentBtn}
                        title="Delete Comment"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                    )}
                  </div>
                  <p className={styles.commentText}>{comment.text}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Publications */}
        {related.length > 0 && (
          <section className={styles.relatedSection}>
            <h2 className={styles.commentsTitle}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-secondary)" }}><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
              <span>Related Articles</span>
            </h2>
            <div className={styles.relatedGrid}>
              {related.map((art) => (
                <BlogCard key={art.id} article={art} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
