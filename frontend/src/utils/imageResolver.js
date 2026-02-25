export const resolveImagePath = (product) => {
  if (!product || !product.name) return "/images/fallback.jpg";

  const filename = product.name
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "");

  return `/images/${filename}.jpg`;
};

export default resolveImagePath;
