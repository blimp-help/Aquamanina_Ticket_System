"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import styles from "./Sidebar.module.css";
import { MdHome, MdConfirmationNumber, MdAnalytics, MdPeople, MdSettings, MdNotes, MdLogout } from "react-icons/md";

export default function Sidebar({ activeTab = "overview", onNavigate = () => {} }) {
  const router = useRouter();

  const handleLogout = () => {
    router.push("/");
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Image
          src="/AquamarinaLogo.png"
          alt="AquaMarina logo"
          width={32}
          height={32}
          className={styles.logoImage}
        />
        <h3 className={styles.sidebarTitle}>Dashboard</h3>
      </div>

      <nav className={styles.sidebarNav}>
        <ul className={styles.navList}>
          <li className={styles.navItem}>
            <button
              type="button"
              className={`${styles.navLink} ${activeTab === "tickets" ? styles.active : ""}`}
              onClick={() => onNavigate("tickets")}
            >
              <span className={styles.navIcon}><MdConfirmationNumber size={20} /></span>
              Tickets
            </button>
          </li>
          <li className={styles.navItem}>
            <button
              type="button"
              className={`${styles.navLink} ${activeTab === "overview" ? styles.active : ""}`}
              onClick={() => onNavigate("overview")}
            >
              <span className={styles.navIcon}><MdHome size={20} /></span>
              Overview
            </button>
          </li>
          <li className={styles.navItem}>
            <button type="button" className={styles.navLink}>
              <span className={styles.navIcon}><MdAnalytics size={20} /></span>
              Analytics
            </button>
          </li>
          <li className={styles.navItem}>
            <button type="button" className={styles.navLink}>
              <span className={styles.navIcon}><MdPeople size={20} /></span>
              Users
            </button>
          </li>
          <li className={styles.navItem}>
            <button type="button" className={styles.navLink}>
              <span className={styles.navIcon}><MdSettings size={20} /></span>
              Settings
            </button>
          </li>
          <li className={styles.navItem}>
            <button type="button" className={styles.navLink}>
              <span className={styles.navIcon}><MdNotes size={20} /></span>
              Reports
            </button>
          </li>
        </ul>
      </nav>

      <div className={styles.sidebarFooter}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <span className={styles.logoutIcon}><MdLogout size={20} /></span>
          Logout
        </button>
      </div>
    </aside>
  );
}