import LoginForm from "../components/LoginForm/LoginForm";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.loginContainer}>
        <div className={styles.loginSection}>
          <LoginForm />
        </div>
        <div className={styles.gradientSection}>
          <div className={styles.gradientContent}>
            <h2 className={styles.welcomeTitle}>AquaMarina Admin</h2>
            <p className={styles.welcomeText}>
              Manage your aquatic operations with our comprehensive admin dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
