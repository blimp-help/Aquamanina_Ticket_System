// src/app/api/hotel-bookings/route.js


// Update: Fetch hotel bookings from the backend API
export async function GET() {
  try {
    // Replace with your actual backend API URL
    const apiUrl = "https://aquamarina-backend-ayfs.onrender.com/bookings/hotel-bookings";
    const res = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      // credentials: 'include', // Uncomment if cookies/auth needed
    });
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      message: "Failed to fetch hotel bookings",
      error: error.message,
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
