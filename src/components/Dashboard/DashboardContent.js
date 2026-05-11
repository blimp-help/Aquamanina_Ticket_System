import styles from "./DashboardContent.module.css";
import { MdPerson, MdAttachMoney, MdInventory } from "react-icons/md";

export default function DashboardContent() {
  return (
    <div className={styles.content}>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <h3 className={styles.statTitle}>Total Users</h3>
          <p className={styles.statValue}>1,234</p>
          <span className={styles.statChange}>+12%</span>
        </div>
        <div className={styles.statCard}>
          <h3 className={styles.statTitle}>Revenue</h3>
          <p className={styles.statValue}>$45,678</p>
          <span className={styles.statChange}>+8%</span>
        </div>
        <div className={styles.statCard}>
          <h3 className={styles.statTitle}>Orders</h3>
          <p className={styles.statValue}>567</p>
          <span className={styles.statChange}>+15%</span>
        </div>
        <div className={styles.statCard}>
          <h3 className={styles.statTitle}>Conversion</h3>
          <p className={styles.statValue}>3.2%</p>
          <span className={styles.statChange}>+2%</span>
        </div>
      </div>

      <div className={styles.chartSection}>
        <h2 className={styles.sectionTitle}>Recent Activity</h2>
        <div className={styles.activityList}>
          <div className={styles.activityItem}>
            <div className={styles.activityIcon}><MdPerson size={24} /></div>
            <div className={styles.activityContent}>
              <p className={styles.activityText}>New user registered</p>
              <span className={styles.activityTime}>2 minutes ago</span>
            </div>
          </div>
          <div className={styles.activityItem}>
            <div className={styles.activityIcon}><MdAttachMoney size={24} /></div>
            <div className={styles.activityContent}>
              <p className={styles.activityText}>Payment received</p>
              <span className={styles.activityTime}>5 minutes ago</span>
            </div>
          </div>
          <div className={styles.activityItem}>
            <div className={styles.activityIcon}><MdInventory size={24} /></div>
            <div className={styles.activityContent}>
              <p className={styles.activityText}>Order completed</p>
              <span className={styles.activityTime}>10 minutes ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}