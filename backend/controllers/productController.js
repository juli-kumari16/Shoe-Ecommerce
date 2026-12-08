import { db } from '../data/db.js';

// ==========================================
// 1. Get All Products (With Filters & Search)
// ==========================================
export const getAllProducts = (req, res) => {
  const { category, search, sort } = req.query;
  let products = db.getProducts();

  // Filter by category
  if (category && category !== 'all') {
    products = products.filter((p) => p.category === category);
  }

  // Filter by search query
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  // Sorting
  if (sort === 'price-low') {
    products.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-high') {
    products.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  res.json({
    success: true,
    count: products.length,
    products: products
  });
};

// ==========================================
// 2. Get Product By ID
// ==========================================
export const getProductById = (req, res) => {
  const { id } = req.params;
  const products = db.getProducts();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product nahi mila!'
    });
  }

  res.json({
    success: true,
    product: product
  });
};

// ==========================================
// 3. Add New Product (Admin Function)
// ==========================================
export const addProduct = (req, res) => {
  const {
    name,
    brand,
    category,
    price,
    originalPrice,
    discount,
    tag,
    badgeColor,
    image,
    sizes,
    description
  } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({
      success: false,
      message: 'Product Name, Price aur Category zaroori hain!'
    });
  }

  const products = db.getProducts();
  const newId = 'p' + (Date.now() % 100000);

  const numPrice = Number(price);
  const numOrigPrice = originalPrice ? Number(originalPrice) : Math.round(numPrice * 1.3);
  const calcDiscount =
    discount ||
    (numOrigPrice > numPrice
      ? `${Math.round(((numOrigPrice - numPrice) / numOrigPrice) * 100)}% OFF`
      : 'Special Offer');

  const parsedSizes = Array.isArray(sizes)
    ? sizes.map(Number)
    : typeof sizes === 'string'
    ? sizes.split(',').map((s) => Number(s.trim()))
    : [7, 8, 9, 10];

  const newProduct = {
    id: newId,
    name: name.trim(),
    brand: (brand || 'SOLEVIBE').trim(),
    category: category.toLowerCase().trim(),
    price: numPrice,
    originalPrice: numOrigPrice,
    discount: calcDiscount,
    rating: 4.8,
    reviews: 1,
    tag: tag ? tag.toUpperCase().trim() : 'NEW ARRIVAL',
    badgeColor: badgeColor || '#dc2626',
    inStock: true,
    sizes: parsedSizes,
    image:
      image ||
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    description:
      description ||
      'Premium street silhouette engineered for maximum all-day comfort, elite cushioning and head-turning style.'
  };

  // Add at the beginning of the list
  products.unshift(newProduct);
  db.saveProducts(products);

  console.log(`[PRODUCT] Added new shoe: ${newProduct.name} (${newProduct.id})`);

  res.status(201).json({
    success: true,
    message: `New Shoe "${newProduct.name}" successfully add ho gaya! 🎉`,
    product: newProduct
  });
};

// ==========================================
// 4. Update Product
// ==========================================
export const updateProduct = (req, res) => {
  const { id } = req.params;
  const products = db.getProducts();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Product nahi mila update karne ke liye!'
    });
  }

  const existing = products[index];
  const updated = {
    ...existing,
    ...req.body,
    price: req.body.price ? Number(req.body.price) : existing.price,
    originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : existing.originalPrice
  };

  products[index] = updated;
  db.saveProducts(products);

  res.json({
    success: true,
    message: 'Product safalta-purvak update ho gaya!',
    product: updated
  });
};

// ==========================================
// 5. Delete Product
// ==========================================
export const deleteProduct = (req, res) => {
  const { id } = req.params;
  let products = db.getProducts();
  const initialLength = products.length;

  products = products.filter((p) => p.id !== id);

  if (products.length === initialLength) {
    return res.status(404).json({
      success: false,
      message: 'Product delete karne ke liye nahi mila!'
    });
  }

  db.saveProducts(products);
  res.json({
    success: true,
    message: 'Product successfully delete ho gaya!'
  });
};
