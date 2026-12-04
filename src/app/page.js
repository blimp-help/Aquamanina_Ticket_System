"use client";

import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar/Sidebar";
import DashboardContent from "../components/Dashboard/DashboardContent";
import Tickets from "../components/Tickets/Tickets";
import Reports from "../components/Reports/Reports";
import Pricing from "../components/Pricing/Pricing";
import styles from "./dashboard/Dashboard.module.css";
import {
  DEFAULT_PRICING,
  PRICING_UPDATED_EVENT,
  fetchPricing,
  getStoredPricing,
} from "../utils/pricing";

const CURRENT_DIST_VERSION = "2026.07.24.DIST_V2";

export default function Home() {
  const [activeTab, setActiveTab] = useState("tickets");
  const [pricing, setPricing] = useState(DEFAULT_PRICING);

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

    // 2. Load pricing from localStorage immediately, then sync from backend disk
    let active = true;
    const storedTimer = setTimeout(() => {
      if (active) setPricing(getStoredPricing());
    }, 0);
    fetchPricing().then((remotePricing) => {
      if (active) setPricing(remotePricing);
    });

    const handlePricingUpdated = (event) => {
      if (event?.detail) {
        setPricing(event.detail);
      }
    };
    window.addEventListener(PRICING_UPDATED_EVENT, handlePricingUpdated);

    // 3. Prevent browser Back button from exiting
    let handlePopState = null;
    if (typeof window !== "undefined") {
      let isHandlingPop = false;

      window.history.pushState(null, "", window.location.href);

      handlePopState = () => {
        if (isHandlingPop) return;
        isHandlingPop = true;
        window.history.pushState(null, "", window.location.href);
        setActiveTab("tickets");
        setTimeout(() => { isHandlingPop = false; }, 100);
      };

      window.addEventListener("popstate", handlePopState);
    }

    return () => {
      active = false;
      clearTimeout(storedTimer);
      window.removeEventListener(PRICING_UPDATED_EVENT, handlePricingUpdated);
      if (handlePopState) {
        window.removeEventListener("popstate", handlePopState);
      }
    };
  }, []);

  return (
    <div className={styles.dashboard}>
      <Sidebar activeTab={activeTab} onNavigate={setActiveTab} />

      <main className={styles.main}>
        {activeTab === "Bookings" && <DashboardContent />}
        {activeTab === "tickets" && <Tickets pricing={pricing} />}
        {activeTab === "pricing" && <Pricing pricing={pricing} onPricingChange={setPricing} />}
        {activeTab === "reports" && <Reports pricing={pricing} onBack={() => setActiveTab("tickets")} />}
      </main>
    </div>
  );
}
