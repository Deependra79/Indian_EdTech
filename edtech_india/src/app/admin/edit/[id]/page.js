"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getArticleById, saveArticle } from "@/services/db";
import styles from "../../new/editor.module.css";
import postStyles from "@/app/posts/[id]/post.module.css";

const CATEGORIES = ["Technology", "Design", "Business", "Lifestyle"];

export default function EditArticle({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  // Form states
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Technology");
  const [coverImage, setCoverImage] = useState("");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [isDraft, setIsDraft] = useState(false);
  
  // Tab state: 'edit' | 'preview'
  const [activeTab, setActiveTab] = useState("edit");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const art = getArticleById(id);
    if (!art) {
      alert("Article not found.");
      router.push("/admin");
      return;
    }

    setTitle(art.title);
    setSubtitle(art.subtitle || "");
    setCategory(art.category);
    setCoverImage(art.coverImage || "");
    setTags(art.tags ? art.tags.join(", ") : "");
    setContent(art.content);
    setIsDraft(!!art.isDraft);
    setIsLoaded(true);
  }, [id, router]);

  const getCoverImage = () => {
    if (coverImage.trim()) return coverImage;
    if (category === "Technology") return "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop";
    if (category === "Design") return "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop";
    if (category === "Business") return "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop";
    return "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&auto=format&fit=crop";
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("Title and content are required.");
      return;
    }

    const tagList = tags
      .split(",")
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const articleData = {
      id, // Include existing id to trigger edit mode
      title,
      subtitle,
      category,
      coverImage: getCoverImage(),
      tags: tagList.length > 0 ? tagList : [category],
      content,
      isDraft
    };

    const saved = saveArticle(articleData);
    if (saved) {
      router.push("/admin");
    }
  };

  if (!isLoaded) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <p>Loading editor...</p>
      </div>
    );
  }

  return (
    <div className={`container ${styles.container}`}>
      <button onClick={() => router.push("/admin")} className={styles.header}>
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        <span>Back to Dashboard</span>
      </button>

      <h1 className={styles.title}>Edit Article</h1>

      <form onSubmit={handleSave} className={`glass ${styles.formCard}`}>
        {/* Title */}
        <div className={styles.formRow}>
          <label className={styles.label}>Article Title *</label>
          <input 
            type="text" 
            placeholder="e.g. Navigating the AI Wave" 
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Subtitle */}
        <div className={styles.formRow}>
          <label className={styles.label}>Subtitle / Brief Summary</label>
          <input 
            type="text" 
            placeholder="A short hook showing what this article is about." 
            className="input-field"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>

        {/* Category & Tags Row */}
        <div className={styles.rowGrid}>
          <div className={styles.formRow}>
            <label className={styles.label}>Category</label>
            <select 
              className="input-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className={styles.formRow}>
            <label className={styles.label}>Tags (comma-separated)</label>
            <input 
              type="text" 
              placeholder="e.g. AI, Future, Engineering" 
              className="input-field"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
        </div>

        {/* Cover Photo URL */}
        <div className={styles.formRow}>
          <label className={styles.label}>Cover Image URL</label>
          <input 
            type="url" 
            placeholder="Paste a photo URL (or leave blank for category preset)" 
            className="input-field"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
          />
          {coverImage && (
            <div className={styles.imagePreviewWrapper}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage} alt="Cover preview" className={styles.imagePreview} onError={(e) => {
                e.target.style.display = 'none';
              }} />
            </div>
          )}
        </div>

        {/* Dynamic Editor Content */}
        <div className={styles.formRow}>
          <div className={styles.tabHeader}>
            <button 
              type="button"
              className={`${styles.tabBtn} ${activeTab === "edit" ? styles.activeTabBtn : ""}`}
              onClick={() => setActiveTab("edit")}
            >
              Write (HTML Editor)
            </button>
            <button 
              type="button"
              className={`${styles.tabBtn} ${activeTab === "preview" ? styles.activeTabBtn : ""}`}
              onClick={() => setActiveTab("preview")}
            >
              Live Read Preview
            </button>
          </div>

          {activeTab === "edit" ? (
            <textarea
              className={`input-field ${styles.editorArea}`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          ) : (
            <div 
              className={`input-field ${postStyles.bodyContent}`} 
              style={{ 
                minHeight: "350px", 
                maxHeight: "600px", 
                overflowY: "auto", 
                background: "var(--bg-tertiary)",
                border: "1px solid var(--border-color)",
                padding: "2rem",
                borderRadius: "10px"
              }}
              dangerouslySetInnerHTML={{ __html: content || "<p style='color:var(--text-muted)'>Write content to preview...</p>" }}
            />
          )}
        </div>

        {/* Status Toggle option */}
        <div className={styles.toggleRow} onClick={() => setIsDraft(!isDraft)}>
          <input 
            type="checkbox" 
            className={styles.checkbox}
            checked={isDraft}
            onChange={() => {}} // Controlled by row click
          />
          <span style={{ fontSize: "0.9rem", userSelect: "none" }}>
            Save as draft (hide from public feed)
          </span>
        </div>

        {/* Submitting Actions */}
        <div className={styles.actions}>
          <button 
            type="button" 
            onClick={() => router.push("/admin")} 
            className={`btn-secondary ${styles.cancelBtn}`}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save & Update
          </button>
        </div>
      </form>
    </div>
  );
}
