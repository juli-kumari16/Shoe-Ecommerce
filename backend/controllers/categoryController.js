import { db } from '../data/db.js';

// ==========================================
// 1. Get All Categories
// ==========================================
export const getAllCategories = (req, res) => {
  const categories = db.getCategories();
  res.json({
    success: true,
    count: categories.length,
    categories: categories
  });
};

// ==========================================
// 2. Add New Category
// ==========================================
export const addCategory = (req, res) => {
  const { name, tagline, itemCount, badge, badgeIcon, badgeBg, iconType, image, color } =
    req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: 'Category Name zaroori hai!'
    });
  }

  const categories = db.getCategories();
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');

  const newCat = {
    id: slug,
    name: name.trim(),
    tagline: tagline || 'Exclusive Footwear Collection',
    itemCount: itemCount || '20+ Models',
    badge: badge || 'Trending',
    badgeIcon: badgeIcon || '🔥',
    badgeBg: badgeBg || '#dc2626',
    iconType: iconType || 'sneaker',
    image:
      image ||
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',
    color: color || '#dc2626'
  };

  categories.push(newCat);
  db.saveCategories(categories);

  console.log(`[CATEGORY] Added new category: ${newCat.name}`);

  res.status(201).json({
    success: true,
    message: `Category "${newCat.name}" successfully add ho gayi!`,
    category: newCat
  });
};

// ==========================================
// 3. Update Category
// ==========================================
export const updateCategory = (req, res) => {
  const { id } = req.params;
  const categories = db.getCategories();
  const index = categories.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Category nahi mili!'
    });
  }

  const existing = categories[index];
  const updated = {
    ...existing,
    ...req.body
  };

  categories[index] = updated;
  db.saveCategories(categories);

  res.json({
    success: true,
    message: 'Category successfully update ho gayi!',
    category: updated
  });
};

// ==========================================
// 4. Delete Category
// ==========================================
export const deleteCategory = (req, res) => {
  const { id } = req.params;
  let categories = db.getCategories();
  const initialLength = categories.length;

  categories = categories.filter((c) => c.id !== id);

  if (categories.length === initialLength) {
    return res.status(404).json({
      success: false,
      message: 'Category nahi mili delete karne ke liye!'
    });
  }

  db.saveCategories(categories);
  res.json({
    success: true,
    message: 'Category successfully delete ho gayi!'
  });
};
