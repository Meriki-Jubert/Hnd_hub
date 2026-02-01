// API Configuration
// For production, set VITE_API_URL in your environment variables (e.g., .env file or Vercel settings)
// If not set, it defaults to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default API_BASE_URL;
