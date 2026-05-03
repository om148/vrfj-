import { db } from "../config/firebaseAdmin.js";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";

let productsCache = {};
const CACHE_TTL = 3 * 60 * 1000; // 3 minutes

const getCacheKey = (query) => JSON.stringify(query);

export const clearProductsCache = () => {
    productsCache = {};
};

//  ADD PRODUCT
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      description,
      category,
      subcategory,
      occasion,
      image,
      images,
      stock,
      status,
      material,
      isTrending,
      sizes
    } = req.body;


    if (price === undefined || price === null || price === "") {
      return res.status(400).json({ error: "Price is required" });
    }

    const doc = await db.collection("products").add({
      name,
      price: Number(price),
      description: description || "",
      category,
      subcategory: subcategory || "",
      occasion: occasion || "",
      image: image || "",
      images: Array.isArray(images) ? images : [],
      stock: Number(stock) || 0,
      status: status || "active",
      material: material || "",
      isTrending: !!isTrending,
      sizes: Array.isArray(sizes) ? sizes : [],
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Invalidate cache
    productsCache = {};

    res.status(201).json({
      id: doc.id,
      message: "Product added successfully"
    });

  } catch (error) {
    return handleFirestoreError(error, res, error.message || "Internal error");
  }
};


// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const cacheKey = getCacheKey(req.query);
    const now = Date.now();
    
    // Skip cache when price filters are active (in-memory filter, cache key won't differentiate properly)
    const hasPriceFilter = (req.query.minPrice !== undefined && req.query.minPrice !== "") ||
                           (req.query.maxPrice !== undefined && req.query.maxPrice !== "");

    if (!hasPriceFilter && productsCache[cacheKey] && (now - productsCache[cacheKey].timestamp < CACHE_TTL)) {
      return res.json(productsCache[cacheKey].data);
    }

    const { status, category, occasion, subcategory, minPrice, maxPrice, q, limit = 100, offset = 0 } = req.query;
    let query = db.collection("products");

    if (status) query = query.where("status", "==", status);

    // Track if we've used an 'in' operator already (Firestore only allows ONE per query)
    let usedInOperator = false;
    const manualFilters = [];

    if (category) {
      const catArray = category.split(',').filter(Boolean);
      if (catArray.length > 1) {
        query = query.where("category", "in", catArray);
        usedInOperator = true;
      } else if (catArray.length === 1) {
        query = query.where("category", "==", catArray[0]);
      }
    }

    if (occasion) {
      const occArray = occasion.split(',').filter(Boolean);
      // We apply occasion in-memory if we already used a filter (to avoid index issues)
      // or if there are multiple occasions.
      if (occArray.length > 0) {
        manualFilters.push(p => p.occasion && occArray.includes(p.occasion));
      }
    }

    if (subcategory) {
      const subArray = subcategory.split(',').filter(Boolean);
      if (subArray.length > 0) {
        manualFilters.push(p => p.subcategory && subArray.includes(p.subcategory));
      }
    }

    // NOTE: Price range filters are applied in-memory below to avoid
    // Firestore composite index requirement when combined with category/occasion filters

    const snapshot = await query.get();
    let products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    if (manualFilters.length > 0) {
      products = products.filter(p => manualFilters.every(fn => fn(p)));
    }

    // Apply price range filter in memory (avoids composite index issues in Firestore)
    const min = minPrice !== undefined && minPrice !== "" ? Number(minPrice) : null;
    const max = maxPrice !== undefined && maxPrice !== "" ? Number(maxPrice) : null;
    if (min !== null) products = products.filter(p => Number(p.price) >= min);
    if (max !== null) products = products.filter(p => Number(p.price) <= max);

    if (q) {
      const lowerQ = q.toLowerCase();
      products = products.filter(p => 
        (p.name && p.name.toLowerCase().includes(lowerQ)) ||
        (p.description && p.description.toLowerCase().includes(lowerQ)) ||
        (p.category && p.category.toLowerCase().includes(lowerQ)) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(lowerQ))
      );
    }

    // Sort by createdAt descending
    products.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    // Store in cache
    productsCache[cacheKey] = {
      data: products,
      timestamp: now
    };

    res.json(products);

  } catch (error) {
    console.error("getProducts error:", error);
    return handleFirestoreError(error, res, "Failed to fetch products");
  }
};

// SEARCH & FILTER PRODUCTS
export const searchProducts = async (req, res) => {
  try {
    const { q, category, occasion, minPrice, maxPrice, sort } = req.query;
    
    // Base query: only active products
    let query = db.collection("products").where("status", "==", "active");

    if (category) {
      const catArray = category.split(',').filter(Boolean);
      query = query.where("category", catArray.length > 1 ? "in" : "==", catArray.length > 1 ? catArray : category);
    }
    if (occasion) {
      const occArray = occasion.split(',').filter(Boolean);
      query = query.where("occasion", occArray.length > 1 ? "in" : "==", occArray.length > 1 ? occArray : occasion);
    }
    if (minPrice !== undefined) {
      query = query.where("price", ">=", Number(minPrice));
    }
    if (maxPrice !== undefined) {
      query = query.where("price", "<=", Number(maxPrice));
    }

    const snapshot = await query.get();
    let products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // In-memory text search for Firestore (since native text search requires external services like Algolia)
    if (q) {
      const lowerQ = q.toLowerCase();
      products = products.filter(p => 
        (p.name && p.name.toLowerCase().includes(lowerQ)) ||
        (p.description && p.description.toLowerCase().includes(lowerQ)) ||
        (p.category && p.category.toLowerCase().includes(lowerQ))
      );
    }

    // Apply Sorting
    if (sort === "price_asc") {
      products.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sort === "price_desc") {
      products.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else {
      // Default sort by newest
      products.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
    }

    res.json(products);

  } catch (error) {
    console.error("searchProducts error:", error);
    return handleFirestoreError(error, res, "Failed to search products");
  }
};

// GET SINGLE PRODUCT BY ID (Optimized endpoint)
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Basic ID validation to prevent Firestore internal path errors
    if (!id || typeof id !== 'string' || id.includes('/') || id.length > 100) {
      return res.status(400).json({ error: "Invalid product identifier" });
    }

    const doc = await db.collection("products").doc(id).get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    console.error("getProductById CRITICAL ERROR:", error);
    return handleFirestoreError(error, res, "Failed to fetch product details");
  }
};

// UPDATE PRODUCT (EDIT)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Basic ID validation
    if (!id || typeof id !== 'string' || id.includes('/') || id.length > 100) {
      return res.status(400).json({ error: "Invalid product identifier" });
    }

    const {
      name,
      price,
      description,
      category,
      subcategory,
      occasion,
      image,
      images,
      stock,
      status,
      material,
      stoneType,
      isTrending,
      sizes
    } = req.body;

    // build a partial update object to avoid overwriting with undefined
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = Number(price);
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (subcategory !== undefined) updateData.subcategory = subcategory;
    if (occasion !== undefined) updateData.occasion = occasion;
    if (image !== undefined) updateData.image = image;
    if (images !== undefined) updateData.images = Array.isArray(images) ? images : [];
    if (stock !== undefined) updateData.stock = Number(stock) || 0;
    if (status !== undefined) updateData.status = status;
    if (material !== undefined) updateData.material = material;
    if (stoneType !== undefined) updateData.stoneType = stoneType;
    if (isTrending !== undefined) updateData.isTrending = !!isTrending;
    if (sizes !== undefined) updateData.sizes = Array.isArray(sizes) ? sizes : [];
    updateData.updatedAt = new Date();

    await db.collection("products").doc(id).update(updateData);

    // Invalidate cache
    productsCache = {};

    res.json({ message: "Product updated successfully" });

  } catch (error) {
    return handleFirestoreError(error, res, "Update failed");
  }
};


//  DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    await db.collection("products").doc(id).delete();

    // Invalidate cache
    productsCache = {};

    res.json({ message: "Product deleted successfully" });

  } catch (error) {
    return handleFirestoreError(error, res, "Delete failed");
  }
};

// return list of unique occasion values from products
export const getOccasionsList = async (req, res) => {
  try {
    const snapshot = await db.collection("products")
      .where("status", "==", "active")
      .select("occasion")
      .get();
    const occSet = new Set();
    snapshot.docs.forEach(doc => {
      const o = doc.data().occasion;
      if (o && typeof o === 'string') {
        const trimmed = o.trim();
        if (trimmed) occSet.add(trimmed);
      }
    });
    // Sort for better UI presentation
    res.json(Array.from(occSet).sort());
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch occasions");
  }
};

// return unique subcategories optionally filtered by category
export const getSubcategoriesList = async (req, res) => {
  try {
    const { category } = req.query;
    let query = db.collection("products")
      .where("status", "==", "active")
      .select("subcategory");
    if (category) {
      query = query.where("category", "==", category);
    }
    const snapshot = await query.get();
    const subSet = new Set();
    snapshot.docs.forEach(doc => {
      const s = doc.data().subcategory;
      if (s) subSet.add(s);
    });
    res.json(Array.from(subSet));
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch subcategories");
  }
};

