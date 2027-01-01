export const SOLD_OUT_OPTIONS = [
  { value: "Hide", label: "Take the listing down" },
  { value: "BackSoon", label: 'Show "Back in stock soon"' },
  { value: "PreOrder", label: "Take pre-orders" },
];

// Listings only the owner can see
export function isHidden({ quantity, whenSoldOut, isListed }) {
  return isListed === false || (quantity === 0 && whenSoldOut === "Hide");
}
