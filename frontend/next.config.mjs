// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   // Forces Node.js to keep the internal connection pool open
//   httpAgentOptions: {
//     keepAlive: true,
//   },

//   async rewrites() {
//     const backend =
//       process.env.BACKEND_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

//     return {
//       // FIX: Using fallback allows Next.js to sustain long-running 
//       // requests (like local LLMs) without cutting the socket at 30 seconds.
//       fallback: [
//         {
//           source: "/users/:path*",
//           destination: `${backend}/users/:path*`,
//         },
//         {
//           source: "/health",
//           destination: `${backend}/health`
//         },
//         {
//           source: "/media/:path*",
//           destination: `${backend}/media/:path*`
//         },
//       ],
//     };
//   },
// };

// export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Keeps the local connection pool alive 
  httpAgentOptions: {
    keepAlive: true,
  },

  // 2. FIX: Tells the underlying HTTP proxy agent to wait up to 5 minutes 
  // before cutting the connection, giving Ollama plenty of time to respond.
  experimental: {
    proxyTimeout: 300000, // 300,000 milliseconds = 5 minutes
  },

  async rewrites() {
    const backend =
      process.env.BACKEND_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

    return [
      {
        source: "/users/:path*",
        destination: `${backend}/users/:path*`,
      },
      {
        source: "/health",
        destination: `${backend}/health`
      },
      {
        source: "/media/:path*",
        destination: `${backend}/media/:path*`
      },
    ];
  },
};

export default nextConfig;