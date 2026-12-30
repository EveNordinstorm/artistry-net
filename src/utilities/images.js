export const MAX_IMAGES = 5;
export const MAX_IMAGE_MB = 10;
export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export function resolveImages({ imageUrls, imageUrl }) {
  const urls = imageUrls?.length ? imageUrls : [imageUrl];
  return urls
    .filter((url) => url && !/(\/|null|undefined)$/.test(url))
    .map((url) =>
      url.startsWith("http")
        ? url
        : `${import.meta.env.VITE_API_BASE_URL}${url}`,
    );
}
