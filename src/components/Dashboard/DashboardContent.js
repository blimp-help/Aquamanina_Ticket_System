// src/components/DashboardContent.jsx (or wherever this file is located)

import styles from "./DashboardContent.module.css";
import { MdHome, MdPerson, MdAttachMoney, MdInventory } from "react-icons/md";
import React, { useState, useEffect } from 'react';
import moment from "moment";
import { getApiUrl } from "../../utils/api";

// No mock data needed; will fetch from API

// Component to display a single booking item
const BookingListItem = ({ booking }) => {
  return (
    <div className={styles.activityItem}> {/* Reusing activityItem class for list item styling */}
      <div className={styles.activityIcon}>
        {booking.roomDetails.image ? (
          <img
            src={booking.roomDetails.image}
            alt={booking.roomDetails.name}
            style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 8 }}
          />
        ) : (
          <MdInventory size={24} />
        )}
      </div>
      <div className={styles.activityContent}>
        <p className={styles.activityText}>
          <strong>Hotel:</strong> {booking.hotelName} ({booking.roomDetails.name})
        </p>
        <p className={styles.activityText}>
          <strong>Dates:</strong> {booking.checkInDate} - {booking.checkOutDate}
        </p>
        <p className={styles.activityText}>
          <strong>Guest:</strong> {booking.guestName} | <strong>Status:</strong> {booking.bookingStatus}
        </p>
        <p className={styles.activityText}>
          <strong>Price:</strong> ₹{booking.price.toFixed(2)}
        </p>
      </div>
    </div>
  );
};

export default function DashboardContent() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      setLoading(true);
      try {
        const res = await fetch(getApiUrl("/bookings/hotel-bookings"));
        if (!res.ok) throw new Error("Failed to fetch bookings");
        const data = await res.json();
        // Adapt API data to expected format based on provided response structure
        const bookingsArr = Array.isArray(data.response) ? data.response : [];
        const adapted = bookingsArr.map(item => {
          // Each booking has cartItems (array), we take the first item for display
          const room = Array.isArray(item.cartItems) && item.cartItems.length > 0 ? item.cartItems[0] : {};
          // Format dates to dd mm yyyy if present
          let checkInDate = room.checkIn ? moment(room.checkIn).format("DD-MM-YYYY") : "-";
          let checkOutDate = room.checkOut ? moment(room.checkOut).format("DD-MM-YYYY") : "-";
          return {
            bookingId: item._id || item.bookingId || `B${item._id || Math.random()}`,
            hotelName: "Aquamarina",
            roomDetails: {
              name: room.title || "Room",
              image: room.image || null,
              capacity: (room.adults || 2) + (room.children || 0),
              amenities: ["Wi-Fi"] // Static, as amenities are not in API
            },
            checkInDate,
            checkOutDate,
            guestName: item.name || item.guestName || "Guest",
            bookingStatus: "Confirmed", // Not present in API, so static
            price: item.amount || (room.total || 0)
          };
        });
        setBookings(adapted);
      } catch (err) {
        setBookings([]);
      }
      setLoading(false);
    }
    fetchBookings();
  }, []);

  return (
    <div className={styles.content}>
      <div className={styles.statsGrid}>
        {/* Keep existing stat cards or replace them with booking-related stats */}
        <div className={styles.statCard}>
          <h3 className={styles.statTitle}>Total Bookings</h3>
          <p className={styles.statValue}>{bookings.length}</p>
          {/* Add dynamic change if applicable */}
        </div>
        {/* You can add more booking-related stats here, e.g., Total Revenue from Bookings */}
        <div className={styles.statCard}>
          <h3 className={styles.statTitle}>Revenue from Bookings</h3>
          <p className={styles.statValue}>
            ₹{bookings.reduce((total, booking) => total + booking.price, 0).toFixed(2)}
          </p>
          {/* Add dynamic change if applicable */}
        </div>
      </div>

      {/* Section for Hotel Bookings List */}
      <div className={styles.chartSection}> {/* Reusing chartSection for styling */}
        <h2 className={styles.sectionTitle}>Hotel Bookings</h2>
        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length > 0 ? (
          <div className={styles.activityList}> {/* Reusing activityList for the list container */}
            {bookings.map(booking => (
              <BookingListItem key={booking.bookingId} booking={booking} />
            ))}
          </div>
        ) : (
          <p>No hotel bookings found.</p>
        )}
      </div>
    </div>
  );
}