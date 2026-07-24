"use client";

import Image from "next/image";
import styles from "./Sidebar.module.css";
import { MdHome, MdConfirmationNumber, MdAssessment } from "react-icons/md";

export default function Sidebar({ activeTab = "tickets", onNavigate = () => { } }) {
  return (
    <>
      {/* Desktop Sidebar */}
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
                className={`${styles.navLink} ${activeTab === "reports" ? styles.active : ""}`}
                onClick={() => onNavigate("reports")}
              >
                <span className={styles.navIcon}><MdAssessment size={20} /></span>
                Reports
              </button>
            </li>
            <li className={styles.navItem}>
              <button
                type="button"
                className={`${styles.navLink} ${activeTab === "Bookings" ? styles.active : ""}`}
                onClick={() => onNavigate("Bookings")}
              >
                <span className={styles.navIcon}><MdHome size={20} /></span>
                Bookings
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Mobile Top Nav */}
      <nav className={styles.mobileNav}>
        <div className={styles.mobileNavHeader}>
          <Image
            src="/AquamarinaLogo.png"
            alt="AquaMarina logo"
            width={28}
            height={28}
            className={styles.logoImage}
          />
          <span className={styles.sidebarTitle}>Dashboard</span>
        </div>
        <ul className={styles.mobileNavList}>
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
              className={`${styles.navLink} ${activeTab === "reports" ? styles.active : ""}`}
              onClick={() => onNavigate("reports")}
            >
              <span className={styles.navIcon}><MdAssessment size={20} /></span>
              Reports
            </button>
          </li>
          <li className={styles.navItem}>
            <button
              type="button"
              className={`${styles.navLink} ${activeTab === "Bookings" ? styles.active : ""}`}
              onClick={() => onNavigate("Bookings")}
            >
              <span className={styles.navIcon}><MdHome size={20} /></span>
              Bookings
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}