/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'placehold.co',       // For placeholder images
      'via.placeholder.com', // For via.placeholder.com images
      'placekitten.com',    // Example of another placeholder image service
      'picsum.photos',      // Example of another placeholder image service
      'localhost',          // For local development images
    ],
    // Alternatively, you can use the newer 'remotePatterns' for more control
    // This allows you to specify protocols and paths in addition to domains
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // Allow any domain with https: protocol (better to be more specific in production)
        port: '',
        pathname: '**',
      },
    ],
  },
}

module.exports = nextConfig 