export function cardImage(url: string) {
  const marker = "/image/upload/";
  if (!url.includes("res.cloudinary.com") || !url.includes(marker)) return url;
  return url.replace(marker, `${marker}c_fill,g_auto,ar_4:3,w_1200,q_auto,f_auto/`);
}