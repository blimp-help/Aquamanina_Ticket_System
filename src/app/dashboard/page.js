"use client";

import { useState } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import DashboardContent from "../../components/Dashboard/DashboardContent";
import Tickets from "../../components/Tickets/Tickets";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("tickets");

  return (
    <div className={styles.dashboard}>
      <Sidebar activeTab={activeTab} onNavigate={setActiveTab} />

      <main className={styles.main}>
        {activeTab === "overview" ? <DashboardContent /> : <Tickets />}
      </main>
    </div>
  );
}