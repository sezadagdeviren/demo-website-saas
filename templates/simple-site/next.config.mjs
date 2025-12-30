/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  experimental: {
    // reactCompiler: true,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push({
        'aws4': 'aws4',
        'mongodb-client-encryption': 'mongodb-client-encryption',
        'snappystream': 'snappystream',
        '@aws-sdk/credential-providers': '@aws-sdk/credential-providers',
        'gcp-metadata': 'gcp-metadata',
        'socks': 'socks',
        'kerberos': 'kerberos'
      });
    }
    return config;
  }
};

export default nextConfig;
