import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BrandLogo } from "../../components/branding/BrandLogo";
import styles from "./not-found.module.css";

export default function NotFound() {
  const navigate = useNavigate();
  const canGoBack = window.history.state?.idx > 0;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Không tìm thấy trang · HireFlow";
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandLogo size={41} />
      </header>
      <main className={styles.content}>
        <section aria-labelledby="not-found-title">
          <span className={styles.code}>404</span>
          <h1 id="not-found-title" className={styles.heading}>Không tìm thấy trang</h1>
          <p className={styles.description}>
            Đường dẫn có thể đã thay đổi hoặc trang đã được gỡ. Bạn có thể quay lại hoặc tiếp tục từ trang tổng quan.
          </p>
          <div className={styles.actions}>
            <Link className={`${styles.action} ${styles.primary}`} to="/dashboard" replace>
              Về trang tổng quan <span aria-hidden="true">→</span>
            </Link>
            {canGoBack && (
              <button className={styles.action} type="button" onClick={() => navigate(-1)}>Quay lại</button>
            )}
          </div>
        </section>
        <div className={styles.art} aria-hidden="true">
          <div className={`${styles.sheet} ${styles.back}`}>
            <i className={styles.line} /><i className={styles.line} />
          </div>
          <div className={styles.sheet}>
            <i className={styles.line} /><i className={styles.line} />
            <i className={styles.line} /><i className={styles.line} />
          </div>
          <div className={styles.lens}>?</div>
        </div>
      </main>
    </div>
  );
}
