export const devices = [
  { brand: "Apple", model: "iPhone 15 Pro", tac: "35917154", price: "$129", enabled: true },
  { brand: "Samsung", model: "Galaxy S24 Ultra", tac: "35091357", price: "$139", enabled: true },
  { brand: "Google", model: "Pixel 9 Pro", tac: "35755110", price: "$119", enabled: true },
  { brand: "Motorola", model: "Razr 50 Ultra", tac: "35482611", price: "$109", enabled: false },
];

export type Device = (typeof devices)[number];
