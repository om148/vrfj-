import { db } from "../config/firebaseAdmin.js";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";

let cachedCategories = null;
let categoriesCacheTime = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// GET ALL CATEGORIES
export const getCategories = async (req, res) => {
  try {
    const now = Date.now();
    if (cachedCategories && (now - categoriesCacheTime < CACHE_TTL)) {
      return res.json(cachedCategories);
    }

    const snapshot = await db.collection("categories").get();

    const categories = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    cachedCategories = categories;
    categoriesCacheTime = now;

    res.json(categories);
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch categories");
  }
};

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  try {
    const { name, slug, image } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: "Name and slug are required" });
    }

    const doc = await db.collection("categories").add({
      name,
      slug,
      image: image || "",
      createdAt: new Date()
    });

    // Invalidate cache
    cachedCategories = null;

    res.json({ id: doc.id });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to create category");
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, image } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ error: "Name and slug are required" });
    }

    const updateData = {
      name,
      slug,
      updatedAt: new Date()
    };
    
    if (image !== undefined) {
      updateData.image = image;
    }

    await db.collection("categories").doc(id).update(updateData);

    // Invalidate cache
    cachedCategories = null;

    res.json({ message: "Category updated" });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to update category");
  }
};

// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    await db.collection("categories").doc(id).delete();

    // Invalidate cache
    cachedCategories = null;

    res.json({ message: "Category deleted" });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to delete category");
  }
};


