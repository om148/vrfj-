// centralized helper for replying to Firestore errors
export function handleFirestoreError(error, res, defaultMessage = "Server error") {
  console.error("Firestore error:", error);
  
  // Handle composite index error
  if (error && error.code === 9 || /FAILED_PRECONDITION/i.test(error.message)) {
    return res.status(500).json({ 
      message: "Firestore composite index required. Please check Firestore console.",
      error: error.message 
    });
  }
  
  // Firestore "quota exceeded" errors commonly have code 8
  if (error && (error.code === 8 || /quota/i.test(error.message))) {
    return res.status(429).json({ message: "Firestore quota exceeded. Please try again later or upgrade your plan." });
  }
  
  // generic fallback
  return res.status(500).json({ message: defaultMessage, error: error.message });
}
