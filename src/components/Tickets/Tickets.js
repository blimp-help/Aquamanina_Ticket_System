"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Tickets.module.css";
import { MdCalendarToday, MdAdd, MdRemove, MdKeyboardArrowDown, MdClose, MdPrint } from "react-icons/md";
import { getApiUrl } from "../../utils/api";
import { DEFAULT_PRICING } from "../../utils/pricing";

const BASE_RIDES = [
  {
    id: 1,
    type: "park",
    subtype: "single",
    title: "Single Day Pass",
    image: "/passimage.webp",
    description: "Individual entry for adults & children.",
  },
];

const MAX_GROUP = 30;

const formatDate = (date) => {
  if (!date) return "Select date";
  return new Date(date)
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();
};

// const getBookingId = async () => {
//   try {
//     const response = await fetch(
//       getApiUrl("/bookings/get-booking-id")
//     );

//     const data = await response.json();

//     if (!response.ok || !data.success) {
//       throw new Error(data.message || "Failed to generate booking ID");
//     }

//     return data.bookingId;
//   } catch (error) {
//     console.error("Booking ID Error:", error);
//     throw error;
//   }
// };

const printReceipt = (ticket, pricing = DEFAULT_PRICING) => {
  if (!ticket) return;

  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const fallbackAdultPrice = pricing?.adultPrice ?? DEFAULT_PRICING.adultPrice;
  const fallbackChildPrice = pricing?.childPrice ?? DEFAULT_PRICING.childPrice;
  const entryFeePrice = ticket.cartItems?.[0]?.price ?? fallbackAdultPrice;

  // Calculate GST details:
  // Remove 18% GST from total collected so total is always exact (e.g., 3200 or 2500)
  const totalAmount = ticket.totalAmount || ticket.amount || ticket.cartItems.reduce((acc, item) => acc + (item.adults * (item.price ?? fallbackAdultPrice)) + (item.children * (item.childPrice ?? fallbackChildPrice)), 0);
  const subtotal = Math.round(totalAmount / 1.18);
  const totalGst = totalAmount - subtotal;
  const cgst = (totalGst / 2).toFixed(2);
  const sgst = (totalGst / 2).toFixed(2);

  const d = new Date(ticket.bookingDate || new Date());
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'long' });
  const day = d.getDate();
  const month = d.toLocaleDateString('en-GB', { month: 'long' });
  const year = d.getFullYear();
  const formattedDate = `${weekday}, ${day} ${month} ${year}`;

  const ticketHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />

      <title>Aqua Marina Ticket</title>

      <style>
        @page {
          size: auto;
          margin: 0;
        }

        html,
        body {
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'Segoe UI', Roboto, Arial, sans-serif;
          background: #fff;
          color: #111;
          font-weight: 600;
        }

        .receipt {
          width: 310px;
          max-width: 100%;
          padding: 45px 12px 10px 12px; /* Safety margin below top edge */
          margin: 0 auto;
          position: relative;
          overflow: hidden;
        }

        /* HOLOGRAM */
        .hologram {
          position: absolute;
          top: 55%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-20deg);
          width: 170px;
          opacity: 0.07;
          z-index: 0;
          pointer-events: none;
        }

        .hologram img {
          width: 100%;
          object-fit: contain;
        }

        .receipt-content {
          position: relative;
          z-index: 2;
        }

        .receipt-header {
          text-align: center;
          margin-bottom: 6px;
        }

        .receipt-header h1 {
          font-size: 13.5px;
          margin: 0 0 2px 0;
          font-weight: bold;
          letter-spacing: 0.02em;
          line-height: 1.2;
        }

        .receipt-header p {
          font-size: 10px;
          margin: 1px 0;
          line-height: 1.2;
        }

        .divider {
          border-top: 1px dashed #bbb;
          margin: 4px 0;
        }

        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          margin: 4px 0;
        }

        .label {
          color: #444;
        }

        .value {
          font-weight: 700;
        }

        .section-title {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #666;
          margin: 6px 0 4px;
        }

        .item-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          margin: 3px 0;
        }

        .conditions {
          font-size: 11px;
          color: #444;
          margin-top: 6px;
          line-height: 1.5;
        }

        @media print {
          body {
            padding: 0;
          }

          .receipt {
            box-shadow: none;
            margin: 0 auto; /* Shift to the right to clear sprocket holes / left edge */
            padding: 45px 6px 6px 6px;
            overflow: visible !important;
            height: auto !important;
          }
        }
      </style>
    </head>

    <body>

      <div class="receipt">

        <!-- Hologram -->
        <div class="hologram">
          <img
            src="/Aquamarina.png"
            alt="Hologram"
          />
        </div>

        <div class="receipt-content">

          <div class="receipt-header">
            <h1>WELCOME TO AQUA MARINA</h1>
            <p><strong>A WONDERFUL WATER PARK & RESORTS</strong></p>
            <p>KANAGARH, HOOGHLY STN ROAD, HOOGHLY</p>
            <p>Contact: 9831189191/9831222880/8272933388</p>
          </div>

          <div class="divider"></div>

          <p style="font-size: 10px; margin: 4px 0; text-align: center; font-weight: bold;">
            Entry fee Rs.${entryFeePrice} per head inclusive of all water rides
          </p>

          <div class="divider"></div>

          <div class="row">
            <span class="label">Booking ID</span>
            <span class="value">${ticket.bookingId}</span>
          </div>

          <div class="divider"></div>

          <div class="section-title">Ticket Summary</div>
          ${ticket.cartItems.map(item => `
            ${item.adults > 0 ? `
              <div class="item-row">
                <span>Adults (QTY: ${item.adults})</span>
                <span>Rate: INR. ${Math.round((item.price ?? fallbackAdultPrice) / 1.18)}</span>
              </div>
            ` : ''}
            ${item.children > 0 ? `
              <div class="item-row">
                <span>Children (QTY: ${item.children})</span>
                <span>Rate: INR. ${Math.round((item.childPrice ?? fallbackChildPrice) / 1.18)}</span>
              </div>
            ` : ''}
          `).join('')}

          <div class="divider"></div>

          <div class="row">
            <span class="label">Sub-Total</span>
            <span class="value">INR. ${subtotal}</span>
          </div>

          <div class="row">
            <span class="label">C-GST(9%)</span>
            <span class="value">INR. ${cgst}</span>
          </div>

          <div class="row">
            <span class="label">S-GST(9%)</span>
            <span class="value">INR. ${sgst}</span>
          </div>

          <div class="divider"></div>

          <div class="row" style="font-size: 11.5px; font-weight: bold;">
            <span class="label">TOTAL-AMOUNT (Including GST)</span>
            <span class="value">INR. ${totalAmount}</span>
          </div>

          <div class="divider"></div>

          <div class="conditions">
            <strong>Note:</strong> Lockers, Costumes are available on rent. Taking alcohol is strictly prohibited inside Park Premises
          </div>

          <div class="row" style="margin-top: 6px; font-size: 10px;">
            <span class="label">Date:</span>
            <span class="value">${formattedDate}</span>
          </div>

          <div style="text-align: center; margin-top: 10px; font-size: 10px; font-weight: bold; letter-spacing: 0.1em;">
            ------- THANKS FOR YOUR VISIT -------
          </div>

        </div>

      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 300);
        };
      </script>

    </body>
    </html>
  `;

  printWindow.document.write(ticketHTML);
  printWindow.document.close();
};

export default function Tickets({ pricing = DEFAULT_PRICING }) {
  const rides = BASE_RIDES.map((ride) => ({
    ...ride,
    adultPrice: pricing?.adultPrice ?? DEFAULT_PRICING.adultPrice,
    childPrice: pricing?.childPrice ?? DEFAULT_PRICING.childPrice,
  }));
  const today = new Date().toISOString().split("T")[0];
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [confirmRequest, setConfirmRequest] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    selectedRides: { 1: { adults: 1, children: 0, date: today } },
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const ticketToPrint = null;

  const [offlineCount, setOfflineCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 0);
    const updateCount = () => {
      try {
        const offline = JSON.parse(localStorage.getItem("offline_bookings") || "[]");
        const cleanOffline = offline.filter((b) => b.bookingId && !b.bookingId.toString().startsWith("OFF-"));
        if (cleanOffline.length !== offline.length) {
          localStorage.setItem("offline_bookings", JSON.stringify(cleanOffline));
        }
        setOfflineCount(cleanOffline.length);
      } catch (err) {
        setOfflineCount(0);
      }
    };
    updateCount();
    window.addEventListener("offline-bookings-changed", updateCount);
    const interval = setInterval(updateCount, 4000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("offline-bookings-changed", updateCount);
      clearInterval(interval);
    };
  }, []);

  const handleSyncOffline = async () => {
    const offline = JSON.parse(localStorage.getItem("offline_bookings") || "[]");
    if (offline.length === 0) return;
    setIsSyncing(true);
    let synced = 0;
    const remaining = [];

    for (const b of offline) {
      try {
        const response = await fetch(getApiUrl("/book-ticket"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            form: b.form,
            bookingId: b.bookingId,
            cartItems: b.cartItems,
            amount: b.amount
          })
        });
        const data = await response.json();
        if (response.ok && data.success) {
          synced++;
        } else {
          remaining.push(b);
        }
      } catch (err) {
        remaining.push(b);
      }
    }

    localStorage.setItem("offline_bookings", JSON.stringify(remaining));
    setOfflineCount(remaining.length);
    setIsSyncing(false);
    if (remaining.length === 0) {
      setMessage(`Successfully synced all ${synced} booking(s) to the cloud! ✅`);
    } else {
      setMessage(`Synced ${synced} booking(s). ${remaining.length} failed. Check internet. ⚠️`);
    }
  };
  const confirmBooking = async () => {
    if (!confirmRequest) return;

    const { cartItems, totalAmount } = confirmRequest;
    setIsSubmitting(true);

    try {
      // Generate a local sequential booking ID (mirrors backend format: AMYYYYMMDD-XX)
      // Uses localStorage to maintain a per-day counter when the server is unreachable
      const getLocalBookingId = () => {
        const now = new Date();
        const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        const counterKey = `local_booking_counter_${ymd}`;
        const current = parseInt(localStorage.getItem(counterKey) || "0", 10);
        const next = current + 1;
        localStorage.setItem(counterKey, String(next));
        return `AM${ymd}-${String(next).padStart(2, "0")}`;
      };

      let bookingId = getLocalBookingId();

      let isOfflineMode = false;
      let bookingData = null;

      try {
        const response = await fetch(getApiUrl("/book-ticket"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            form: {
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
            },
            bookingId: bookingId,
            cartItems,
            amount: totalAmount,
          }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          if (data.isOffline) {
            isOfflineMode = true;
          } else {
            throw new Error(data.message || "Unable to save booking.");
          }
        } else {
          bookingData = data.booking;
        }
      } catch (err) {
        isOfflineMode = true;
      }

      // Always save booking to local sales history for offline reporting
      const salesRecord = {
        bookingId: bookingId,
        operator: "Counter Staff",
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        },
        cartItems: cartItems,
        amount: totalAmount,
        createdAt: new Date().toISOString()
      };

      try {
        const salesHistory = JSON.parse(localStorage.getItem("aquamarina_sales_history") || "[]");
        salesHistory.push(salesRecord);
        localStorage.setItem("aquamarina_sales_history", JSON.stringify(salesHistory));
      } catch (e) {
        console.error("Error saving to sales history:", e);
      }

      // Save offline ticket to disk file (dist/data/sales_history.json)
      try {
        fetch(getApiUrl("/save-offline-ticket"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(salesRecord)
        }).catch(() => { });
      } catch (e) { }

      if (isOfflineMode) {
        const offlineBookings = JSON.parse(localStorage.getItem("offline_bookings") || "[]");
        const newOfflineBooking = {
          form: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
          },
          bookingId: bookingId,
          operator: "Counter Staff",
          cartItems,
          amount: totalAmount,
          createdAt: new Date().toISOString()
        };
        offlineBookings.push(newOfflineBooking);
        localStorage.setItem("offline_bookings", JSON.stringify(offlineBookings));
        setOfflineCount(offlineBookings.length);

        setMessage("Ticket booked offline! Saved locally. ⚠️");

        printReceipt({
          bookingId: newOfflineBooking.bookingId,
          operator: "Counter Staff",
          customer: newOfflineBooking.form,
          cartItems: newOfflineBooking.cartItems,
          totalAmount: newOfflineBooking.amount,
          bookingDate: newOfflineBooking.createdAt,
        }, pricing);
      } else {
        if (bookingData) {
          setBookings((prev) => [bookingData, ...prev]);
        }
        setMessage("Booking submitted successfully! ✅");

        printReceipt({
          bookingId: bookingId,
          operator: "Counter Staff",
          customer: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
          },
          cartItems: cartItems,
          totalAmount: totalAmount,
          bookingDate: new Date().toISOString(),
        }, pricing);
      }

      setFormData({
        name: "",
        email: "",
        phone: "",
        selectedRides: { 1: { adults: 1, children: 0, date: today } },
      });
    } catch (error) {
      setMessage(error.message || "Unable to save booking.");
    } finally {
      setIsSubmitting(false);
      setConfirmRequest(null);
    }
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleRideSelection = (rideId) => {
    setFormData((prev) => {
      const selectedRides = { ...prev.selectedRides };
      if (selectedRides[rideId]) {
        delete selectedRides[rideId];
      } else {
        selectedRides[rideId] = { adults: 1, children: 0, date: today };
      }
      return { ...prev, selectedRides };
    });
  };

  const updateRideQuantity = (rideId, type, delta) => {
    setFormData((prev) => {
      const selectedRides = { ...prev.selectedRides };
      if (selectedRides[rideId]) {
        const current = selectedRides[rideId][type] || 0;
        const newValue = Math.max(0, current + delta);
        selectedRides[rideId] = { ...selectedRides[rideId], [type]: newValue };
      }
      return { ...prev, selectedRides };
    });
  };

  const updateRideDate = (rideId, value) => {
    setFormData((prev) => {
      const selectedRides = { ...prev.selectedRides };
      if (selectedRides[rideId]) {
        selectedRides[rideId] = { ...selectedRides[rideId], date: value };
      }
      return { ...prev, selectedRides };
    });
  };

  const calculateTotalAmount = () => {
    let total = 0;
    Object.entries(formData.selectedRides).forEach(([rideId, quantities]) => {
      const ride = rides.find((r) => r.id === parseInt(rideId));
      if (ride) {
        total += (quantities.adults || 0) * ride.adultPrice + (quantities.children || 0) * ride.childPrice;
      }
    });
    return total;
  };

  const handlePrintTicket = () => {
    return;
    const ticketHTML = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />

      <title>Aqua Marina Ticket</title>

      <style>
        @page {
          size: A5;
          margin: 0;
        }

        html,
        body {
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'Segoe UI', Roboto, Arial, sans-serif;
          background: #fff;
          color: #111;
          font-weight: 600;
        }

        .receipt {
          width: 100%;
          max-width: 100%;
          padding: 0px 12px; /* Push top content down to avoid printing off the top edge of the paper */
          margin: 0 auto;
          position: relative;
          overflow: hidden;
        }

        /* HOLOGRAM */
        .hologram {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-20deg);
          width: 180px;
          opacity: 0.07;
          z-index: 0;
          pointer-events: none;
        }

        .hologram img {
          width: 100%;
          object-fit: contain;
        }

        .receipt-content {
          position: relative;
          z-index: 2;
        }

        .receipt-header {
          text-align: center;
          margin-bottom: 10px;
        }

        .receipt-header h1 {
          font-size: 18px;
          margin: 0;
          letter-spacing: 0.04em;
        }

        .divider {
          border-top: 1px dashed #bbb;
          margin: 10px 0;
        }

        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          margin: 6px 0;
        }

        .label {
          color: #555;
        }

        .value {
          font-weight: 700;
        }

        .ticket-id {
          font-size: 14px;
          font-weight: 800;
          text-align: center;
          margin: 6px 0;
        }

        .section-title {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #888;
          margin: 10px 0 6px;
        }

        .item-block {
          margin-bottom: 8px;
          padding: 8px;
          border-radius: 8px;
        }

        .item-title {
          font-size: 13px;
          margin: 0 0 4px;
          font-weight: 700;
        }

        .item-meta {
          font-size: 11px;
          color: #555;
          margin-bottom: 4px;
        }

        .summary {
          margin-top: 10px;
          padding: 8px;
          background: #f1f5f9;
          border-radius: 8px;
        }

        .summary .total-label {
          font-size: 11px;
          color: #555;
        }

        .summary .total-value {
          font-size: 18px;
          font-weight: 800;
          margin-top: 4px;
        }

        @media print {
          body {
            padding: 0;
          }

          .receipt {
            box-shadow: none;
            margin: 0 0 0 20px; /* Offset by 20px to clear the left sprocket holes */
            padding: 8px;
          }

          .item-block {
            padding: 6px;
          }
        }
      </style>
    </head>

    <body>

      <div class="receipt">

        <!-- Hologram -->
        <div class="hologram">
          <img
            src="./Aquamarina.png"
            alt="Hologram"
          />
        </div>

        <div class="receipt-content">

          <div class="receipt-header">
            <h1>AQUA MARINA</h1>
          </div>

          <div class="divider"></div>

          <div class="row">
            <span class="label">Booking ID</span>
            <span class="value">
              ${ticket.bookingId}
            </span>
          </div>

          <div class="row">
            <span class="label">Name</span>
            <span class="value">
              ${ticket.customer.name}
            </span>
          </div>

          <div class="divider"></div>

          <div class="section-title">
            Tickets
          </div>

          ${ticket.cartItems.map(item => `
            <div class="item-block">

              <div class="item-title">
                ${item.title}
              </div>

              <div class="item-meta">
                Date:
                ${new Date(item.date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })}
              </div>

              <div class="row">
                <span class="label">
                  ${item.adults} adult${item.adults === 1 ? '' : 's'}
                </span>

                <span class="value">
                  ₹${item.price}
                </span>
              </div>

              ${item.children > 0 ? `
                <div class="row">
                  <span class="label">
                    ${item.children} child${item.children === 1 ? '' : 'ren'}
                  </span>

                  <span class="value">
                    ₹${item.childPrice}
                  </span>
                </div>
              ` : ''}

              <div class="divider"></div>

              <div class="row">
                <span class="label">
                  Amount
                </span>

                <span class="value">
                  ₹${(item.adults * item.price) + (item.children * item.childPrice)}
                </span>
              </div>

            </div>
          `).join('')}

          <div class="summary">
            <div class="total-label">
              Total
            </div>

            <div class="total-value">
              ₹${ticket.totalAmount}
            </div>
          </div>

        </div>

      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      </script>

    </body>
    </html>
  `;

    printWindow.document.write(ticketHTML);
    printWindow.document.close();
  };

  const closePrintModal = () => { };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const { name, email, phone, selectedRides } = formData;

    // if (!name || !email || !phone) {
    //   setMessage("Please fill in all required fields.");
    //   return;
    // }

    if (Object.keys(selectedRides).length === 0) {
      setMessage("Please select at least one ride.");
      return;
    }

    // Check if any selected ride has zero total people or missing date
    const hasInvalidSelection = Object.values(selectedRides).some(
      (quantities) =>
        ((quantities.adults || 0) + (quantities.children || 0)) === 0 || !quantities.date
    );

    if (hasInvalidSelection) {
      setMessage("Please ensure each selected ride has a date and at least one person.");
      return;
    }

    setConfirmRequest({
      type: "form",
      // formData,
      totalAmount: calculateTotalAmount(),
      cartItems: Object.entries(selectedRides).map(([rideId, quantities]) => {
        const ride = rides.find((r) => r.id === parseInt(rideId));
        const total = (quantities.adults || 0) * ride.adultPrice + (quantities.children || 0) * ride.childPrice;
        return {
          id: ride.id,
          type: ride.type,
          subtype: ride.subtype,
          title: ride.title,
          price: ride.adultPrice,
          childPrice: ride.childPrice,
          image: ride.image,
          description: ride.description,
          adults: quantities.adults || 0,
          children: quantities.children || 0,
          quantity: (quantities.adults || 0) + (quantities.children || 0),
          date: quantities.date,
          total,
        };
      }),
    });
  };

  if (loading) {
    return (
      <div className={styles.loaderArea}>
        <div className={styles.loader}>Loading ticket options…</div>
      </div>
    );
  }

  return (
    <section className={styles.section}>
      <div className={styles.headerRow}>
        <div>
          <h2 className={styles.title}>Park Ticket Booking</h2>
          <p className={styles.subtitle}>
            Select a pass, choose a date, and book directly from the dashboard.
          </p>
        </div>
        {message && <div className={styles.toast}>{message}</div>}
      </div>

      <form className={styles.bookingForm} onSubmit={handleFormSubmit}>
        {/* <div className={styles.formSection}>
          <h3 className={styles.sectionTitle}>Customer Details</h3>
          <div className={styles.formGrid}>
            <div className={styles.formField}>
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => handleFormChange("name", e.target.value)}
                required
                className={styles.formInput}
              />
            </div>
            <div className={styles.formField}>
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => handleFormChange("email", e.target.value)}
                required
                className={styles.formInput}
              />
            </div>
            <div className={styles.formField}>
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                value={formData.phone}
                onChange={(e) => handleFormChange("phone", e.target.value)}
                required
                className={styles.formInput}
              />
            </div>
          </div>
        </div> */}

        <div className={styles.formSection}>
          <h3 className={styles.sectionTitle}>Select Tickets</h3>
          <div className={styles.ridesList}>
            {rides.map((ride) => {
              const quantities = formData.selectedRides[ride.id] || { adults: 1, children: 0, date: today };
              const rideTotal = (quantities.adults || 0) * ride.adultPrice + (quantities.children || 0) * ride.childPrice;

              return (
                <div key={ride.id} className={`${styles.rideItem} ${styles.selected}`}>
                  <div className={styles.rideHeader}>
                    <div className={styles.rideInfo}>
                      <img src={ride.image} alt={ride.title} className={styles.rideImage} />
                      <div>
                        <h4 className={styles.rideTitle}>{ride.title}</h4>
                        <p className={styles.rideDesc}>{ride.description}</p>
                        <p className={styles.ridePrices}>
                          Adult: ₹{ride.adultPrice} | Child: ₹{ride.childPrice}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className={styles.rideQuantities}>
                    <div className={styles.quantityRow}>
                      <span className={styles.quantityLabel}>Adults</span>
                      <div className={styles.quantityControls}>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateRideQuantity(ride.id, "adults", -1)}
                          disabled={quantities.adults <= 0}
                        >
                          <MdRemove size={16} />
                        </button>
                        <span className={styles.qtyNumber}>{quantities.adults}</span>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateRideQuantity(ride.id, "adults", 1)}
                        >
                          <MdAdd size={16} />
                        </button>
                      </div>
                    </div>
                    <div className={styles.quantityRow}>
                      <span className={styles.quantityLabel}>Children</span>
                      <div className={styles.quantityControls}>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateRideQuantity(ride.id, "children", -1)}
                          disabled={quantities.children <= 0}
                        >
                          <MdRemove size={16} />
                        </button>
                        <span className={styles.qtyNumber}>{quantities.children}</span>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateRideQuantity(ride.id, "children", 1)}
                        >
                          <MdAdd size={16} />
                        </button>
                      </div>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor={`ride-date-${ride.id}`}>Date</label>
                      <input
                        type="date"
                        id={`ride-date-${ride.id}`}
                        className={`${styles.formInput} ${styles.formInputDisabled}`}
                        value={today}
                        readOnly
                        disabled
                        onChange={() => { }}
                      />
                    </div>
                    <div className={styles.rideTotal}>
                      Total: ₹{rideTotal}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.formSummary}>
          <div className={styles.totalAmount}>
            Total Amount: ₹{calculateTotalAmount()}
          </div>
          <button type="submit" className={styles.submitBtn}>
            Submit Booking
          </button>
        </div>
      </form>

      {confirmRequest && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalDialog}>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setConfirmRequest(null)}
            >
              <MdClose size={18} />
            </button>
            <h3 className={styles.modalTitle}>Confirm Booking</h3>

            {confirmRequest.type === "form" ? (
              <>
                <p className={styles.modalText}>
                  Please confirm your booking details.
                </p>
                {/* <div className={styles.modalDetails}>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Booking ID</span>
                    <span className={styles.modalValue} style={{ fontWeight: 'bold', color: '#0f766e' }}>{confirmRequest.bookingId}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Name</span>
                    <span className={styles.modalValue}>{confirmRequest.formData.name}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Email</span>
                    <span className={styles.modalValue}>{confirmRequest.formData.email}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Phone</span>
                    <span className={styles.modalValue}>{confirmRequest.formData.phone}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Selected Rides</span>
                    <span className={styles.modalValue}>{confirmRequest.cartItems.length}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Total Amount</span>
                    <span className={styles.modalValue}>₹{confirmRequest.totalAmount}</span>
                  </div>
                </div> */}
                <div className={styles.cartItems}>
                  {confirmRequest.cartItems.map((item, idx) => (
                    <div key={idx} className={styles.cartItem}>
                      <strong>{item.title}</strong>: {item.adults} adults, {item.children} children
                      <span className={styles.itemPrice}>
                        ₹{confirmRequest.totalAmount}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className={styles.modalText}>
                  Are you sure you want to book <strong>{confirmRequest.ride.title}</strong> on <strong>{formatDate(confirmRequest.date)}</strong>?
                </p>
                <div className={styles.modalDetails}>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Adults</span>
                    <span className={styles.modalValue}>{confirmRequest.adults}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Children</span>
                    <span className={styles.modalValue}>{confirmRequest.children}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Total people</span>
                    <span className={styles.modalValue}>{confirmRequest.totalPeople}</span>
                  </div>
                  <div className={styles.modalRow}>
                    <span className={styles.modalLabel}>Total price</span>
                    <span className={styles.modalValue}>
                      ₹{confirmRequest.adults * confirmRequest.ride.adultPrice + confirmRequest.children * confirmRequest.ride.childPrice}
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className={styles.modalActions}>
              <button type="button" className={`${styles.modalBtn} ${styles.modalCancel}`} onClick={() => setConfirmRequest(null)}>
                Cancel
              </button>
              <button
                type="button"
                className={`${styles.modalBtn} ${styles.modalConfirm}`}
                onClick={confirmBooking}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Confirming..." : "Confirm Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

      {ticketToPrint && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modalDialog} ${styles.ticketModal}`}>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={closePrintModal}
            >
              <MdClose size={18} />
            </button>

            {/* Modern Ticket Header */}
            <div className={styles.ticketCardModern}>
              <div className={styles.ticketHeaderModern}>
                <div className={styles.ticketLogo}>
                  <div className={styles.logoIcon}>
                    <img src="/AquamarinaLogo.png" alt="Aqua Marina logo" className={styles.logoIconImage} />
                  </div>
                  <div className={styles.logoText}>
                    <h1>AQUA MARINA</h1>
                    <span>Adventure Park</span>
                  </div>
                </div>
                <div className={styles.ticketBadge}>
                  <span className={styles.badgeText}>CONFIRMED</span>
                </div>
              </div>

              {/* Booking ID Section */}
              <div className={styles.bookingIdSection}>
                <div className={styles.bookingIdCard}>
                  <div className={styles.idLabel}>Booking ID</div>
                  <div className={styles.idValue}>{ticketToPrint.bookingId}</div>
                  <div className={styles.idSubtext}>Keep this ID for your records</div>
                </div>
              </div>

              {/* Customer & Booking Details */}
              {/* <div className={styles.detailsGrid}>
              <div className={styles.detailCard}>
                <h3 className={styles.cardTitle}>Customer Details</h3>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Name</span>
                  <span className={styles.detailValue}>{ticketToPrint.customer.name}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Email</span>
                  <span className={styles.detailValue}>{ticketToPrint.customer.email}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Phone</span>
                  <span className={styles.detailValue}>{ticketToPrint.customer.phone}</span>
                </div>
              </div>

              <div className={styles.detailCard}>
                <h3 className={styles.cardTitle}>Booking Details</h3>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Booked On</span>
                  <span className={styles.detailValue}>
                    {new Date(ticketToPrint.bookingDate).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Time</span>
                  <span className={styles.detailValue}>
                    {new Date(ticketToPrint.bookingDate).toLocaleTimeString('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Status</span>
                  <span className={`${styles.detailValue} ${styles.statusConfirmed}`}>Confirmed</span>
                </div>
              </div>
            </div> */}

              {/* Tickets Section */}
              <div className={styles.ticketsSection}>
                <h3 className={styles.sectionTitleModern}>Your Tickets</h3>
                <div className={styles.ticketsList}>
                  {ticketToPrint.cartItems.map((item, idx) => (
                    <div key={idx} className={styles.ticketCardModern}>
                      <div className={styles.ticketCardHeader}>
                        <div className={styles.ticketType}>
                          <h4>{item.title}</h4>
                          <span className={styles.ticketCategory}>
                            {item.type === 'park' ? (item.subtype === 'single' ? 'Single Day Pass' : 'Group Pass') : 'Activity'}
                          </span>
                        </div>
                        <div className={styles.ticketDate}>
                          {new Date(item.date).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                      </div>

                      <div className={styles.ticketCardBody}>
                        <div className={styles.passengerBreakdown}>
                          <div className={styles.passengerType}>
                            <span className={styles.passengerLabel}>Adults</span>
                            <span className={styles.passengerCount}>{item.adults}</span>
                            <span className={styles.passengerPrice}>₹{item.price}</span>
                          </div>
                          {item.children > 0 && (
                            <div className={styles.passengerType}>
                              <span className={styles.passengerLabel}>Children</span>
                              <span className={styles.passengerCount}>{item.children}</span>
                              <span className={styles.passengerPrice}>₹{item.childPrice}</span>
                            </div>
                          )}
                        </div>

                        <div className={styles.ticketCardFooter}>
                          <div className={styles.totalPassengers}>
                            Total: {item.quantity} {item.quantity === 1 ? 'person' : 'people'}
                          </div>
                          <div className={styles.ticketPrice}>
                            ₹{(item.adults * item.price) + (item.children * item.childPrice)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Amount */}
              <div className={styles.totalSection}>
                <div className={styles.totalCard}>
                  <div className={styles.totalLabel}>Total Amount Paid</div>
                  <div className={styles.totalAmount}>₹{ticketToPrint.totalAmount}</div>
                </div>
              </div>

              {/* Important Information */}
              <div className={styles.infoSection}>
                <div className={styles.infoCard}>
                  <h4 className={styles.infoTitle}>Important Information</h4>
                  <ul className={styles.infoList}>
                    <li>Please arrive at the park entrance 30 minutes before your scheduled time</li>
                    <li>Carry a valid photo ID for verification</li>
                    <li>Tickets are non-transferable and non-refundable</li>
                    <li>For any queries, contact: +91-9876543210 | support@aquamarina.com</li>
                  </ul>
                </div>
              </div>

              {/* Footer */}
              <div className={styles.ticketFooterModern}>
                <div className={styles.footerText}>
                  <p>Thank you for choosing Aqua Marina Park!</p>
                  <p className={styles.footerSubtext}>We hope you have an amazing experience</p>
                </div>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={`${styles.modalBtn} ${styles.modalCancel}`}
                onClick={closePrintModal}
              >
                Close
              </button>
              <button
                type="button"
                className={`${styles.modalBtn} ${styles.modalConfirm}`}
                onClick={handlePrintTicket}
              >
                <MdPrint size={16} style={{ marginRight: '8px' }} />
                Print Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
