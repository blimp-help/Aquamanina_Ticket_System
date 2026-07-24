"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar/Sidebar";
import DashboardContent from "../components/Dashboard/DashboardContent";
import Tickets from "../components/Tickets/Tickets";
import Reports from "../components/Reports/Reports";
import styles from "./dashboard/Dashboard.module.css";

const CURRENT_DIST_VERSION = "2026.07.24.DIST_V2";

export default function Home() {
  const [activeTab, setActiveTab] = useState("tickets");

  useEffect(() => {
    // 1. Dist version localStorage auto-clean
    try {
      const savedVersion = localStorage.getItem("aquamarina_dist_version");
      if (savedVersion !== CURRENT_DIST_VERSION) {
        localStorage.clear();
        localStorage.setItem("aquamarina_dist_version", CURRENT_DIST_VERSION);
        console.log("New dist version detected! LocalStorage wiped clean.");
      }
    } catch (e) {
      console.error("Error performing dist version localStorage check:", e);
    }

    // 2. Prevent browser Back button from exiting to login or previous history view
    // NOTE: We use a flag to avoid blocking browser-internal UI like the date picker calendar
    if (typeof window !== "undefined") {
      let isHandlingPop = false;

      window.history.pushState(null, "", window.location.href);

      const handlePopState = () => {
        if (isHandlingPop) return;
        isHandlingPop = true;
        window.history.pushState(null, "", window.location.href);
        setActiveTab("tickets");
        // Reset flag after a short delay to allow future pops to be caught
        setTimeout(() => { isHandlingPop = false; }, 100);
      };

      window.addEventListener("popstate", handlePopState);
      return () => window.removeEventListener("popstate", handlePopState);
    }
  }, []);

  return (
    <div className={styles.dashboard}>
      <Sidebar activeTab={activeTab} onNavigate={setActiveTab} />

      <main className={styles.main}>
        {activeTab === "Bookings" && <DashboardContent />}
        {activeTab === "tickets" && <Tickets />}
        {activeTab === "reports" && <Reports onBack={() => setActiveTab("tickets")} />}
      </main>
    </div>
  );
}
