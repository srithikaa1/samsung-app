export const products = [
  { id: "s25-ultra", name: "Galaxy S25 Ultra", category: "Phones", detail: "The ultimate Galaxy experience", price: 1299.99, oldPrice: 1419.99, badge: "BEST IN CLASS", art: "ultra" },
  { id: "z-fold6", name: "Galaxy Z Fold6", category: "Phones", detail: "Unfold a whole new world", price: 1699.99, oldPrice: null, badge: "FOLD YOUR WAY", art: "fold" },
  { id: "s25", name: "Galaxy S25", category: "Phones", detail: "Big things in your hands", price: 799.99, oldPrice: 859.99, badge: "NEW COLOR", art: "phone" },
  { id: "tab-s10", name: "Galaxy Tab S10+", category: "Tablets", detail: "Room for your biggest ideas", price: 999.99, oldPrice: null, badge: "MADE FOR MORE", art: "tablet" },
  { id: "watch7-ultra", name: "Galaxy Watch Ultra", category: "Wearables", detail: "Adventure, meet your match", price: 649.99, oldPrice: null, badge: "GO BEYOND", art: "watch" },
  { id: "buds3-pro", name: "Galaxy Buds3 Pro", category: "Audio", detail: "Your world, in perfect sound", price: 249.99, oldPrice: 279.99, badge: "SOUND ON", art: "buds" },
  { id: "watch7", name: "Galaxy Watch7", category: "Wearables", detail: "A little closer to your goals", price: 299.99, oldPrice: null, badge: "EVERYDAY ICON", art: "watch-green" },
  { id: "s25-edge", name: "Galaxy S25 Edge", category: "Phones", detail: "Power meets a lighter touch", price: 899.99, oldPrice: null, badge: "LIGHT AS AIR", art: "edge" }
];

export const categories = ["All", "Phones", "Wearables", "Tablets", "Audio"];

export function filterProducts(items, category = "All", query = "") {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return items.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesQuery = !normalizedQuery || `${product.name} ${product.category} ${product.detail}`.toLocaleLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesQuery;
  });
}

export function formatPrice(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}
