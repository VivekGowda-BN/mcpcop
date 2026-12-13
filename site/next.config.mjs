export default {
  async redirects() {
    return [
      {
        source: "/mcpcop.git/:path*",
        destination: "https://github.com/VivekGowda-BN/mcpcop.git/:path*",
        permanent: false,
      },
    ];
  },
};
