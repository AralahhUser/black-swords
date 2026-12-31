export const hostedPreview = process.env.VERCEL_ENV === "preview"
  || process.env.BLACK_SWORDS_PREVIEW_FIXTURES === "1";
