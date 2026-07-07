import Link from "next/link";
import styles from "./BlogCard.module.css";

export default function BlogCard({ article }) {
  const { id, title, excerpt, category, author, coverImage, date, readTime, likes, views } = article;

  // Format date nicely
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  };

  // Determine category CSS class dynamically
  const getCategoryClass = (cat) => {
    const normalized = cat.toLowerCase();
    if (normalized === "technology") return styles.categoryTechnology;
    if (normalized === "design") return styles.categoryDesign;
    if (normalized === "business") return styles.categoryBusiness;
    if (normalized === "lifestyle") return styles.categoryLifestyle;
    return "";
  };

  return (
    <Link href={`/posts/${id}`} className={`glass glass-hover ${styles.card}`}>
      <div className={styles.imageWrapper}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={coverImage} alt={title} className={styles.image} loading="lazy" />
      </div>

      <div className={styles.content}>
        <div className={styles.meta}>
          <span className={`${styles.categoryPill} ${getCategoryClass(category)}`}>
            {category}
          </span>
          <span className={styles.readTime}>{readTime}</span>
        </div>

        <h3 className={styles.title}>{title}</h3>
        <p className={styles.excerpt}>{excerpt}</p>

        <div className={styles.authorRow}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={author.avatar} alt={author.name} className={styles.avatar} />
          <div className={styles.authorInfo}>
            <span className={styles.authorName}>{author.name}</span>
            <span className={styles.date}>{formatDate(date)}</span>
          </div>

          <div className={styles.stats}>
            <div className={styles.statItem} title={`${views} views`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>{views}</span>
            </div>
            <div className={styles.statItem} title={`${likes} likes`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-secondary)" }}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              <span>{likes}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
