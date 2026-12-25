// app.json ustiga build turiga qarab o'zgaradigan sozlamalarni qo'shadi
module.exports = ({ config }) => {
  const isPreview = process.env.EXPO_PUBLIC_PREVIEW === '1';
  const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';
  if (process.env.EAS_BUILD_PROFILE === 'production' && !apiUrl.startsWith('https://')) {
    throw new Error("Production build uchun EXPO_PUBLIC_API_URL HTTPS manzil bo'lishi shart (eas.json)");
  }
  return {
    ...config,
    plugins: [
      ...config.plugins,
      // Sinov APK'si ichki tarmoqdagi http:// backendga ulana oladi, do'kon uchun build faqat HTTPS
      ['expo-build-properties', { android: { usesCleartextTraffic: isPreview } }],
    ],
  };
};
