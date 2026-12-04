"use client";

import Image from "next/image";
import styles from "./Sidebar.module.css";
import { MdHome, MdConfirmationNumber, MdAssessment, MdCurrencyRupee } from "react-icons/md";

const NAV_ITEMS = [
  { id: "tickets", label: "Tickets", Icon: MdConfirmationNumber },
  { id: "pricing", label: "Pricing", Icon: MdCurrencyRupee },
  { id: "reports", label: "Reports", Icon: MdAssessment },
  { id: "Bookings", label: "Bookings", Icon: MdHome },
];

export default function Sidebar({ activeTab = "tickets", onNavigate = () => { } }) {
  const renderNavItems = () =>
    NAV_ITEMS.map(({ id, label, Icon }) => (
      <li key={id} className={styles.navItem}>
        <button
          type="button"
          className={`${styles.navLink} ${activeTab === id ? styles.active : ""}`}
          onClick={() => onNavigate(id)}
        >
          <span className={styles.navIcon}><Icon size={20} /></span>
          {label}
        </button>
      </li>
    ));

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
            {renderNavItems()}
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
          {renderNavItems()}
        </ul>
      </nav>
    </>
  );
}