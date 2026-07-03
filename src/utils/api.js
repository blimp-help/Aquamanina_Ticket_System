export const getApiUrl = (path) => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    // Check if running locally (localhost, 127.0.0.1, or local IP ranges)
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.")
    ) {
      return `http://${hostname}:5050${path.startsWith("/") ? path : "/" + path}`;
    }
  }
  // Production URL
  return `https://aquamarina-backend-ayfs.onrender.com${path.startsWith("/") ? path : "/" + path}`;
};
