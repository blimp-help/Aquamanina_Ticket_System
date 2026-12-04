"use client";

import React, { useState, useEffect } from "react";
import styles from "./Reports.module.css";
import { MdDownload, MdFilterList, MdCalendarToday, MdRefresh, MdArrowBack, MdPictureAsPdf } from "react-icons/md";
import { getApiUrl } from "../../utils/api";
import { DEFAULT_PRICING } from "../../utils/pricing";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import moment from "moment-timezone";

const TIMEZONE = "Asia/Kolkata";

const getTodayStr = () => moment().tz(TIMEZONE).format("YYYY-MM-DD");

const isFutureDate = (dateStr) => {
  if (!dateStr) return false;
  const today = getTodayStr();
  return moment(dateStr).tz(TIMEZONE).isAfter(moment(today).tz(TIMEZONE), "day");
};

export default function Reports({ onBack, pricing = DEFAULT_PRICING }) {
  const todayStr = getTodayStr();

  const [preset, setPreset] = useState("daily"); // "daily" | "weekly" | "monthly" | "custom"
  const [dateFrom, setDateFrom] = useState(todayStr);
  const [dateTo, setDateTo] = useState(todayStr);
  const [rateWise, setRateWise] = useState(false);
  const [salesRecords, setSalesRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Apply date presets
  const handlePresetChange = (type) => {
    setPreset(type);
    const today = getTodayStr();

    if (type === "daily") {
      setDateFrom(today);
      setDateTo(today);
    } else if (type === "weekly") {
      const pastWeek = moment().tz(TIMEZONE).subtract(6, "days").format("YYYY-MM-DD");
      setDateFrom(pastWeek);
      setDateTo(today);
    } else if (type === "monthly") {
      const firstDay = moment().tz(TIMEZONE).startOf("month").format("YYYY-MM-DD");
      setDateFrom(firstDay);
      setDateTo(today);
    }
  };

  const handleDateFromChange = (e) => {
    let val = e.target.value;
    const today = getTodayStr();

    if (!val || isFutureDate(val)) {
      val = today;
      e.target.value = today;
    }

    setPreset("custom");
    setDateFrom(val);

    if (dateTo && moment(val).tz(TIMEZONE).isAfter(moment(dateTo).tz(TIMEZONE), "day")) {
      setDateTo(val);
    }
  };

  const handleDateToChange = (e) => {
    let val = e.target.value;
    const today = getTodayStr();

    if (!val || isFutureDate(val)) {
      val = today;
      e.target.value = today;
    }

    setPreset("custom");
    setDateTo(val);

    if (dateFrom && moment(val).tz(TIMEZONE).isBefore(moment(dateFrom).tz(TIMEZONE), "day")) {
      setDateFrom(val);
    }
  };

  // Load sales history from localStorage & optional API fetch
  const loadReportsData = async () => {
    setLoading(true);
    let records = [];

    // Auto-clean any localStorage key or records starting with 'off' / 'OFF-'
    try {
      // 1. Remove keys starting with 'off'
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.toLowerCase().startsWith("off")) {
          localStorage.removeItem(key);
        }
      }

      // 2. Filter out old 'OFF-' or test booking IDs from sales history
      const localSales = JSON.parse(localStorage.getItem("aquamarina_sales_history") || "[]");
      const cleanSales = localSales.filter((r) => r.bookingId && !r.bookingId.toString().startsWith("OFF-") && !r.bookingId.toString().includes("TEST"));
      localStorage.setItem("aquamarina_sales_history", JSON.stringify(cleanSales));

      const localOffline = JSON.parse(localStorage.getItem("offline_bookings") || "[]");
      const cleanOffline = localOffline.filter((r) => r.bookingId && !r.bookingId.toString().startsWith("OFF-") && !r.bookingId.toString().includes("TEST"));
      localStorage.setItem("offline_bookings", JSON.stringify(cleanOffline));

      // Combine clean local records
      const combinedLocal = [...cleanSales];
      cleanOffline.forEach((off) => {
        if (!combinedLocal.some((r) => r.bookingId === off.bookingId)) {
          combinedLocal.push({
            bookingId: off.bookingId,
            customer: off.form || {},
            cartItems: off.cartItems || [],
            amount: off.amount || 0,
            createdAt: off.createdAt || new Date().toISOString()
          });
        }
      });
      records = combinedLocal;
    } catch (e) {
      console.error("Error reading/cleaning local sales history:", e);
    }

    // 2. Fetch disk sales history from backend (/sales-history)
    try {
      const diskRes = await fetch(getApiUrl("/sales-history"));
      if (diskRes.ok) {
        const diskData = await diskRes.json();
        const diskSales = Array.isArray(diskData.salesHistory) ? diskData.salesHistory : [];
        diskSales.forEach((ds) => {
          if (!records.some((r) => r.bookingId === ds.bookingId)) {
            records.push(ds);
          }
        });
      }
    } catch (e) {
      // Backend offline
    }

    // 3. Fetch server database sales if online
    try {
      const res = await fetch(getApiUrl("/bookings/park-bookings-all"));
      if (res.ok) {
        const data = await res.json();
        const serverBookings = Array.isArray(data.response) ? data.response : (data.response ? [data.response] : []);
        serverBookings.forEach((sb) => {
          const bId = sb.bookingId || sb._id;
          if (!records.some((r) => r.bookingId === bId)) {
            records.push({
              bookingId: bId,
              customer: sb.form || { name: sb.name, email: sb.email, phone: sb.phone },
              cartItems: sb.cartItems || [],
              amount: sb.amount || 0,
              createdAt: sb.createdAt || new Date().toISOString()
            });
          }
        });
      }
    } catch (err) {
      // Server unreachable - proceed with offline records
    }

    // Sort newest first
    records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setSalesRecords(records);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadReportsData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Filter records by date range
  const filteredRecords = salesRecords.filter((rec) => {
    const recDate = rec.createdAt ? rec.createdAt.split("T")[0] : todayStr;
    return recDate >= dateFrom && recDate <= dateTo;
  });

  // Consolidate each booking into a single row with Adults, Children, and Total Qty
  const reportRows = [];

  filteredRecords.forEach((rec) => {
    const recDate = rec.createdAt ? rec.createdAt.split("T")[0] : todayStr;
    const formattedDate = new Date(recDate).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).replace(/\//g, "-");

    const items = Array.isArray(rec.cartItems) ? rec.cartItems : [];

    let totalAdults = 0;
    let totalChildren = 0;
    let totalQty = 0;
    let grandTotalCollected = 0;

    items.forEach((item) => {
      const a = item.adults || 0;
      const c = item.children || 0;
      const q = item.quantity || (a + c) || 1;

      totalAdults += a;
      totalChildren += c;
      totalQty += (a + c) > 0 ? (a + c) : q;

      // GST-inclusive prices (prefer the price recorded on the ticket item, fallback to active pricing)
      const fallbackAdult = pricing?.adultPrice ?? DEFAULT_PRICING.adultPrice;
      const fallbackChild = pricing?.childPrice ?? DEFAULT_PRICING.childPrice;
      const ADULT_INCLUSIVE =
        item.price !== undefined && item.price !== null && Number.isFinite(Number(item.price))
          ? Number(item.price)
          : fallbackAdult;
      const CHILD_INCLUSIVE =
        item.childPrice !== undefined && item.childPrice !== null && Number.isFinite(Number(item.childPrice))
          ? Number(item.childPrice)
          : fallbackChild;

      const totalInclusive = (a * ADULT_INCLUSIVE) + (c * CHILD_INCLUSIVE);
      if (totalInclusive > 0) {
        grandTotalCollected += totalInclusive;
      } else {
        grandTotalCollected += (q * ADULT_INCLUSIVE);
      }
    });

    if (grandTotalCollected === 0 && rec.amount) {
      grandTotalCollected = rec.amount;
    }

    const effectiveTotalQty = totalQty === 0 ? 1 : totalQty;

    // Remove 18% GST from total collected:
    // subTotal = round(grandTotalCollected / 1.18)
    // totalGst = grandTotalCollected - subTotal
    // SGST = totalGst / 2, CGST = totalGst / 2
    // totalAmt = grandTotalCollected ALWAYS! (e.g. 3200 or 2500)
    const subTotal = Math.round(grandTotalCollected / 1.18);
    const totalGst = grandTotalCollected - subTotal;
    const sgst = parseFloat((totalGst / 2).toFixed(2));
    const cgst = parseFloat((totalGst / 2).toFixed(2));
    const totalAmt = grandTotalCollected;

    reportRows.push({
      bookingId: rec.bookingId,
      adults: totalAdults,
      children: totalChildren,
      qty: effectiveTotalQty,
      subTotal,
      sgst,
      cgst,
      totalAmount: totalAmt,
      ticketDate: formattedDate,
      rawDate: recDate
    });
  });

  // Apply Rate Wise grouping if enabled
  const finalDisplayRows = rateWise
    ? Object.values(
      reportRows.reduce((acc, row) => {
        const key = `${row.ticketDate}`;
        if (!acc[key]) {
          acc[key] = {
            bookingId: "DAILY TOTAL",
            adults: 0,
            children: 0,
            qty: 0,
            subTotal: 0,
            sgst: 0,
            cgst: 0,
            totalAmount: 0,
            ticketDate: row.ticketDate
          };
        }
        acc[key].adults += row.adults;
        acc[key].children += row.children;
        acc[key].qty += row.qty;
        acc[key].subTotal += row.subTotal;
        acc[key].sgst += row.sgst;
        acc[key].cgst += row.cgst;
        acc[key].totalAmount += row.totalAmount;
        return acc;
      }, {})
    )
    : reportRows;

  // Summary Totals Calculations
  const totalBookingsCount = filteredRecords.length;
  const totalAdultsCount = reportRows.reduce((sum, r) => sum + r.adults, 0);
  const totalChildrenCount = reportRows.reduce((sum, r) => sum + r.children, 0);
  const totalQuantity = reportRows.reduce((sum, r) => sum + r.qty, 0);
  const totalSubTotal = reportRows.reduce((sum, r) => sum + r.subTotal, 0);
  const totalSGST = reportRows.reduce((sum, r) => sum + r.sgst, 0).toFixed(2);
  const totalCGST = reportRows.reduce((sum, r) => sum + r.cgst, 0).toFixed(2);
  const totalGrandAmount = reportRows.reduce((sum, r) => sum + r.totalAmount, 0);

  // Export to CSV for Offline Download (Fully Editable in Excel / Numbers)
  const handleDownloadCSV = () => {
    const headers = [
      "Ticket_No",
      "Adults",
      "Children",
      "Total_Qty",
      "Sub_Total",
      "SGST",
      "CGST",
      "Total_Amount",
      "Ticket_Date"
    ];

    const rows = finalDisplayRows.map((r) => [
      `"${r.bookingId}"`,
      r.adults,
      r.children,
      r.qty,
      r.subTotal,
      r.sgst.toFixed(2),
      r.cgst.toFixed(2),
      r.totalAmount,
      `"${r.ticketDate}"`
    ]);

    // Add summary row at bottom
    rows.push([]);
    rows.push([
      `"SUMMARY (Bookings: ${totalBookingsCount})"`,
      totalAdultsCount,
      totalChildrenCount,
      totalQuantity,
      totalSubTotal,
      totalSGST,
      totalCGST,
      totalGrandAmount,
      ""
    ]);

    const csvString = [headers.join(","), ...rows.map((e) => e.join(","))].join("\r\n");
    const blob = new Blob(["\uFEFF" + csvString], { type: "text/csv;charset=utf-8;" });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `AquaMarina_Sales_Report_${dateFrom}_to_${dateTo}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export Non-Editable PDF Report
  const handleDownloadPDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });
    const pageWidth = doc.internal.pageSize.getWidth();

    // Document Header Title & Subtitle (Centered)
    doc.setFontSize(16);
    doc.setTextColor(37, 99, 235); // Royal Blue #2563eb
    doc.text("AQUA MARINA - OFFICIAL SALES REPORT", pageWidth / 2, 14, { align: "center" });

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Park & Water Resort, Hooghly", pageWidth / 2, 20, { align: "center" });

    // Date Range (Left) & Generated On (Right) on same line
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Date Range: ${dateFrom} to ${dateTo}`, 14, 26);
    doc.text(`Generated On: ${new Date().toLocaleString("en-GB")}`, pageWidth - 14, 26, { align: "right" });

    // Table Data Formatting
    const headers = [
      ["Ticket No", "Adults", "Children", "Total Qty", "Sub Total", "SGST (9%)", "CGST (9%)", "Total Amount", "Ticket Date"]
    ];

    const data = finalDisplayRows.map((r) => [
      r.bookingId,
      r.adults,
      r.children,
      r.qty,
      `Rs. ${r.subTotal}`,
      `Rs. ${r.sgst.toFixed(2)}`,
      `Rs. ${r.cgst.toFixed(2)}`,
      `Rs. ${r.totalAmount}`,
      r.ticketDate
    ]);

    // Add Summary Row
    data.push([
      `SUMMARY (${totalBookingsCount} Bookings)`,
      totalAdultsCount,
      totalChildrenCount,
      totalQuantity,
      `Rs. ${totalSubTotal}`,
      `Rs. ${totalSGST}`,
      `Rs. ${totalCGST}`,
      `Rs. ${totalGrandAmount}`,
      ""
    ]);

    autoTable(doc, {
      startY: 32,
      head: headers,
      body: data,
      theme: "grid",
      headStyles: {
        fillColor: [30, 41, 59], // Dark Slate #1e293b
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: [51, 65, 85]
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      didParseCell: (data) => {
        if (data.row.index === data.table.body.length - 1) {
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.fillColor = [37, 99, 235]; // Royal Blue
          data.cell.styles.textColor = [255, 255, 255];
        }
      }
    });

    doc.save(`AquaMarina_Sales_Report_${dateFrom}_to_${dateTo}.pdf`);
  };

  return (
    <div className={styles.reportContainer}>
      {/* Top Action Bar */}
      <div className={styles.topHeader}>
        <div className={styles.titleArea}>
          {onBack && (
            <button type="button" className={styles.backBtn} onClick={onBack}>
              <MdArrowBack size={18} /> Back
            </button>
          )}
          <div>
            <h2 className={styles.mainTitle}>Sales Report Generator</h2>
            <p className={styles.subtitle}>
              Park & Water Resort, Hooghly | Operator: Admin | Date: {new Date().toLocaleDateString("en-GB")}
            </p>
          </div>
        </div>

        <div className={styles.actionButtons}>
          <button type="button" className={styles.btnSecondary} onClick={loadReportsData}>
            <MdRefresh size={18} /> Refresh
          </button>
          <button type="button" className={styles.btnSecondary} onClick={handleDownloadCSV}>
            <MdDownload size={18} /> Download CSV
          </button>
          <button type="button" className={styles.btnPrimary} onClick={handleDownloadPDF}>
            <MdPictureAsPdf size={18} /> Download PDF
          </button>
        </div>
      </div>

      {/* Filter Options Bar */}
      <div className={styles.filterCard}>
        <div className={styles.presetGroup}>
          <span className={styles.filterLabel}>Range:</span>
          <button
            type="button"
            className={`${styles.presetBtn} ${preset === "daily" ? styles.activePreset : ""}`}
            onClick={() => handlePresetChange("daily")}
          >
            Daily (Today)
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${preset === "weekly" ? styles.activePreset : ""}`}
            onClick={() => handlePresetChange("weekly")}
          >
            Weekly
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${preset === "monthly" ? styles.activePreset : ""}`}
            onClick={() => handlePresetChange("monthly")}
          >
            Monthly
          </button>
        </div>

        <div className={styles.dateGroup}>
          <div className={styles.dateField}>
            <label>DATE FROM:</label>
            <input
              type="date"
              value={dateFrom}
              max={todayStr}
              onChange={handleDateFromChange}
              onInput={handleDateFromChange}
              className={styles.dateInput}
            />
          </div>

          <div className={styles.dateField}>
            <label>DATE TO:</label>
            <input
              type="date"
              value={dateTo}
              max={todayStr}
              onChange={handleDateToChange}
              onInput={handleDateToChange}
              className={styles.dateInput}
            />
          </div>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={rateWise}
              onChange={(e) => setRateWise(e.target.checked)}
              className={styles.checkbox}
            />
            RATE WISE ?
          </label>
        </div>
      </div>

      {/* Data Table Section */}
      <div className={styles.tableCard}>
        {loading ? (
          <div className={styles.loadingArea}>Loading report records...</div>
        ) : finalDisplayRows.length === 0 ? (
          <div className={styles.emptyArea}>No sales records found for the selected date range ({dateFrom} to {dateTo}).</div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.reportTable}>
              <thead>
                <tr>
                  <th>Ticket_No</th>
                  <th>Adults</th>
                  <th>Children</th>
                  <th>Total Qty</th>
                  <th>Sub_Total</th>
                  <th>SGST (9%)</th>
                  <th>CGST (9%)</th>
                  <th>Total_Amount</th>
                  <th>Ticket_Date</th>
                </tr>
              </thead>
              <tbody>
                {finalDisplayRows.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? styles.evenRow : styles.oddRow}>
                    <td className={styles.ticketNoCell}>{row.bookingId}</td>
                    <td>{row.adults}</td>
                    <td>{row.children}</td>
                    <td className={styles.qtyCell}>{row.qty}</td>
                    <td>₹{row.subTotal}</td>
                    <td>₹{row.sgst.toFixed(2)}</td>
                    <td>₹{row.cgst.toFixed(2)}</td>
                    <td className={styles.amountCell}>₹{row.totalAmount}</td>
                    <td>{row.ticketDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary Footer Bar (POS Style) */}
      <div className={styles.summaryBar}>
        <div className={styles.summaryGrid}>
          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>Booking:</span>
            <span className={styles.summaryValue}>{totalBookingsCount}</span>
          </div>

          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>Adults:</span>
            <span className={styles.summaryValue}>{totalAdultsCount}</span>
          </div>

          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>Children:</span>
            <span className={styles.summaryValue}>{totalChildrenCount}</span>
          </div>

          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>Total Qty:</span>
            <span className={styles.summaryValue}>{totalQuantity}</span>
          </div>

          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>Sub Total:</span>
            <span className={styles.summaryValue}>₹{totalSubTotal}</span>
          </div>

          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>State GST:</span>
            <span className={styles.summaryValue}>₹{totalSGST}</span>
          </div>

          <div className={styles.summaryBox}>
            <span className={styles.summaryLabel}>Central GST:</span>
            <span className={styles.summaryValue}>₹{totalCGST}</span>
          </div>

          <div className={`${styles.summaryBox} ${styles.totalHighlight}`}>
            <span className={styles.summaryLabel}>Total Amt:</span>
            <span className={styles.summaryValue}>₹{totalGrandAmount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
