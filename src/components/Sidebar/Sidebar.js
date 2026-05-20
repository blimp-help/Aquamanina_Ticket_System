"use client";

import Image from "next/image";
import styles from "./Sidebar.module.css";
import { MdHome, MdConfirmationNumber } from "react-icons/md";

export default function Sidebar({ activeTab = "overview", onNavigate = () => { } }) {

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
        </ul>
      </nav>

    </aside>
  );
}