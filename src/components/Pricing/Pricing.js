"use client";

import { useState } from "react";
import styles from "./Pricing.module.css";
import { MdCurrencyRupee, MdSave, MdRestartAlt, MdCheckCircle, MdWarning } from "react-icons/md";
import { DEFAULT_PRICING, updatePricing } from "../../utils/pricing";

const computeGstBreakdown = (inclusiveAmount) => {
  const num = Number(inclusiveAmount);
  if (!Number.isFinite(num) || num < 0) {
    return { base: 0, cgst: "0.00", sgst: "0.00", total: 0 };
  }
  const total = Math.round(num);
  const base = Math.round(total / 1.18);
  const totalGst = total - base;
  const cgst = (totalGst / 2).toFixed(2);
  const sgst = (totalGst / 2).toFixed(2);
  return { base, cgst, sgst, total };
};

export default function Pricing({ pricing = DEFAULT_PRICING, onPricingChange = () => {} }) {
  const [adultDraft, setAdultDraft] = useState(null);
  const [childDraft, setChildDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "warning" | "error", text: string }

  const adultInput = adultDraft ?? String(pricing.adultPrice);
  const childInput = childDraft ?? String(pricing.childPrice);

  const adultPreview = computeGstBreakdown(adultInput);
  const childPreview = computeGstBreakdown(childInput);

  const hasChanges =
    Number(adultInput) !== Number(pricing.adultPrice) ||
    Number(childInput) !== Number(pricing.childPrice);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus(null);

    const parsedAdult = Number(adultInput);
    const parsedChild = Number(childInput);

    if (
      adultInput.trim() === "" ||
      childInput.trim() === "" ||
      !Number.isFinite(parsedAdult) ||
      !Number.isFinite(parsedChild) ||
      parsedAdult < 0 ||
      parsedChild < 0
    ) {
      setStatus({
        type: "error",
        text: "Please enter valid non-negative numbers for both Adult and Child prices.",
      });
      return;
    }

    const roundedAdult = Math.round(parsedAdult);
    const roundedChild = Math.round(parsedChild);

    setSaving(true);
    try {
      const { pricing: saved, syncedToServer } = await updatePricing({
        adultPrice: roundedAdult,
        childPrice: roundedChild,
      });
      onPricingChange(saved);
      setAdultDraft(null);
      setChildDraft(null);
      setStatus(
        syncedToServer
          ? {
              type: "success",
              text: `Pricing updated: Adult ₹${saved.adultPrice}, Child ₹${saved.childPrice}.`,
            }
          : {
              type: "warning",
              text: `Saved locally (Adult ₹${saved.adultPrice}, Child ₹${saved.childPrice}). Backend server is offline.`,
            }
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setStatus(null);
    setSaving(true);
    try {
      const { pricing: saved, syncedToServer } = await updatePricing(DEFAULT_PRICING);
      onPricingChange(saved);
      setAdultDraft(null);
      setChildDraft(null);
      setStatus(
        syncedToServer
          ? {
              type: "success",
              text: `Reset to default pricing: Adult ₹${saved.adultPrice}, Child ₹${saved.childPrice}.`,
            }
          : {
              type: "warning",
              text: `Reset locally (Adult ₹${saved.adultPrice}, Child ₹${saved.childPrice}). Backend server is offline.`,
            }
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>Ticket Pricing</h2>
          <p className={styles.subtitle}>
            Set GST-inclusive prices for Single Day Pass. Changes apply immediately to ticket booking and printed receipts.
          </p>
        </div>
        {pricing.updatedAt && (
          <div className={styles.lastUpdated}>
            Last updated: {new Date(pricing.updatedAt).toLocaleString("en-GB")}
          </div>
        )}
      </div>

      {status && (
        <div
          className={`${styles.banner} ${
            status.type === "success"
              ? styles.bannerSuccess
              : status.type === "warning"
              ? styles.bannerWarning
              : styles.bannerError
          }`}
        >
          {status.type === "success" ? <MdCheckCircle size={20} /> : <MdWarning size={20} />}
          <span>{status.text}</span>
        </div>
      )}

      <form className={styles.card} onSubmit={handleSave}>
        <div className={styles.cardHeader}>
          <div className={styles.passBadge}>
            <MdCurrencyRupee size={20} />
          </div>
          <div>
            <h3 className={styles.cardTitle}>Single Day Pass</h3>
            <p className={styles.cardSubtitle}>All prices are inclusive of 18% GST (9% CGST + 9% SGST)</p>
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.fieldCard}>
            <label htmlFor="adult-price" className={styles.label}>
              Adult Ticket Price (₹)
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.currencyPrefix}>₹</span>
              <input
                id="adult-price"
                type="number"
                min="0"
                step="1"
                value={adultInput}
                onChange={(e) => setAdultDraft(e.target.value)}
                className={styles.input}
                placeholder="300"
                required
              />
            </div>
            <div className={styles.breakdown}>
              <span>Base Rate: INR {adultPreview.base}</span>
              <span>CGST (9%): INR {adultPreview.cgst}</span>
              <span>SGST (9%): INR {adultPreview.sgst}</span>
            </div>
          </div>

          <div className={styles.fieldCard}>
            <label htmlFor="child-price" className={styles.label}>
              Child Ticket Price (₹)
            </label>
            <div className={styles.inputWrapper}>
              <span className={styles.currencyPrefix}>₹</span>
              <input
                id="child-price"
                type="number"
                min="0"
                step="1"
                value={childInput}
                onChange={(e) => setChildDraft(e.target.value)}
                className={styles.input}
                placeholder="200"
                required
              />
            </div>
            <div className={styles.breakdown}>
              <span>Base Rate: INR {childPreview.base}</span>
              <span>CGST (9%): INR {childPreview.cgst}</span>
              <span>SGST (9%): INR {childPreview.sgst}</span>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={handleReset}
            disabled={saving}
          >
            <MdRestartAlt size={18} />
            Reset to Default (₹{DEFAULT_PRICING.adultPrice} / ₹{DEFAULT_PRICING.childPrice})
          </button>

          <button
            type="submit"
            className={styles.saveBtn}
            disabled={saving || !hasChanges}
          >
            <MdSave size={18} />
            {saving ? "Saving..." : "Save Pricing"}
          </button>
        </div>
      </form>
    </section>
  );
}
