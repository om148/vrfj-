import { db } from "../config/firebaseAdmin.js";
import { handleFirestoreError } from "../utils/firestoreErrorHandler.js";

// GET ALL OCCASIONS
export const getOccasions = async (req, res) => {
  try {
    const snapshot = await db.collection("occasions").get();
    const occasions = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    res.json(occasions);
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to fetch occasions");
  }
};

// CREATE OCCASION
export const createOccasion = async (req, res) => {
  try {
    const { name, slug, image, description } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ error: "Name and slug are required" });
    }
    const doc = await db.collection("occasions").add({
      name,
      slug,
      image: image || "",
      description: description || "",
      createdAt: new Date()
    });
    res.json({ id: doc.id });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to create occasion");
  }
};

// UPDATE OCCASION
export const updateOccasion = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, image, description } = req.body;
    
    await db.collection("occasions").doc(id).update({
      name,
      slug,
      image,
      description,
      updatedAt: new Date()
    });
    res.json({ message: "Occasion updated" });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to update occasion");
  }
};

// DELETE OCCASION
export const deleteOccasion = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection("occasions").doc(id).delete();
    res.json({ message: "Occasion deleted" });
  } catch (error) {
    return handleFirestoreError(error, res, "Failed to delete occasion");
  }
};
