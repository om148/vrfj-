import express from "express";
import {
  addProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getOccasionsList,
  getSubcategoriesList,
  searchProducts
} from "../controllers/productController.js";

const router = express.Router();

// Specific routes first (before :id parameter)
router.get("/search", searchProducts);
router.get("/occasions", getOccasionsList);
router.get("/subcategories", getSubcategoriesList); // accepts optional ?category=...

// General routes
router.get("/", getProducts);
router.post("/", addProduct);

// Parameter routes last
router.get("/:id", getProductById); // Get single product by ID
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;

