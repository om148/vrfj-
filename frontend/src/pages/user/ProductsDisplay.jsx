import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FiChevronDown,
  FiHeart,
  FiInfo,
  FiShoppingBag,
  FiStar,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import productFallbackImage from "../../assets/images/allpage.png";
import "../../styles/pages/ProductsDisplay.css";

const ABSOLUTE_URL_PATTERN = /^(?:https?:)?\/\//i;

function resolveImageUrl(source, apiBase) {
  if (!source) return "";
  if (
    ABSOLUTE_URL_PATTERN.test(source) ||
    source.startsWith("data:") ||
    source.startsWith("blob:") ||
    source.startsWith("/assets/") ||
    source.startsWith("assets/")
  ) {
    return source;
  }
  if (source.startsWith("/uploads/") || source.startsWith("uploads/")) {
    return `${apiBase.replace(/\/$/, "")}/${source.replace(/^\/+/, "")}`;
  }
  return source;
}

function ProductsDisplay({ category: initialCategory, occasion: initialOccasion, limit, hideHeader = false }) {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const queryOccasion = searchParams.get("occasion");

  const [products, setProducts] = useState([]);
  const [productRatings, setProductRatings] = useState({});

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedCategories, setSelectedCategories] = useState(
    initialCategory && initialCategory !== "All" ? [initialCategory] : []
  );
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);

  const defaultOccasion = queryOccasion || initialOccasion;
  const [selectedOccasions, setSelectedOccasions] = useState(
    defaultOccasion && defaultOccasion !== "All" ? [defaultOccasion] : []
  );

  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");
  const [showDropdowns, setShowDropdowns] = useState({
    category: false,
    subcategory: false,
    price: false,
    occasion: false,
  });

  const [categories, setCategories] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const dropdownRefs = {
    category: useRef(null),
    subcategory: useRef(null),
    price: useRef(null),
    occasion: useRef(null),
  };

  const { user } = useAuth();
  const { addToCart, cart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    const handleClickOutside = (event) => {
      Object.keys(dropdownRefs).forEach((key) => {
        if (dropdownRefs[key].current && !dropdownRefs[key].current.contains(event.target)) {
          setShowDropdowns((previous) => ({ ...previous, [key]: false }));
        }
      });
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (key) => {
    setShowDropdowns((previous) => ({
      category: false,
      subcategory: false,
      price: false,
      occasion: false,
      [key]: !previous[key],
    }));
  };

  useEffect(() => {
    if (initialCategory && initialCategory !== "All") {
      setSelectedCategories([initialCategory]);
    } else {
      setSelectedCategories([]);
    }

    const derivedOccasion = searchParams.get("occasion") || initialOccasion;
    if (derivedOccasion && derivedOccasion !== "All") {
      setSelectedOccasions([derivedOccasion]);
    } else {
      setSelectedOccasions([]);
    }
  }, [initialCategory, initialOccasion, searchParams]);

  useEffect(() => {
    const fetchMaster = async () => {
      try {
        const catRes = await axios.get(`${API}/api/categories`);
        setCategories(catRes.data || []);
      } catch (error) {
        console.error("Master data fetch failed", error);
      }
    };

    fetchMaster();
  }, [API]);

  useEffect(() => {
    if (selectedCategories.length > 0) {
      const url = `${API}/api/products?status=active&category=${selectedCategories
        .map((category) => encodeURIComponent(category))
        .join(",")}`;

      axios
        .get(url)
        .then((res) => {
          const categoryProducts = res.data || [];

          const uniqueSubcategories = new Map();
          categoryProducts.forEach((product) => {
            if (product.subcategory && !uniqueSubcategories.has(product.subcategory.toLowerCase())) {
              uniqueSubcategories.set(product.subcategory.toLowerCase(), product.subcategory);
            }
          });
          setSubcategories(Array.from(uniqueSubcategories.values()));

          const uniqueOccasions = new Map();
          categoryProducts.forEach((product) => {
            if (product.occasion && !uniqueOccasions.has(product.occasion.toLowerCase())) {
              uniqueOccasions.set(product.occasion.toLowerCase(), product.occasion);
            }
          });
          setOccasions(Array.from(uniqueOccasions.values()));
        })
        .catch((error) => console.log("Context fetch error", error));
    } else {
      axios.get(`${API}/api/products/occasions`).then((res) => {
        const rawOccasions = res.data || [];
        const uniqueOccasions = new Map();
        rawOccasions.forEach((occasion) => {
          if (occasion && !uniqueOccasions.has(occasion.toLowerCase())) {
            uniqueOccasions.set(occasion.toLowerCase(), occasion);
          }
        });
        setOccasions(Array.from(uniqueOccasions.values()));
      });
      setSubcategories([]);
    }
  }, [selectedCategories, API]);

  useEffect(() => {
    setLoading(true);
    let url = `${API}/api/products?status=active`;

    if (selectedCategories.length > 0) {
      url += `&category=${selectedCategories.map((category) => encodeURIComponent(category)).join(",")}`;
    }
    if (selectedSubcategories.length > 0) {
      url += `&subcategory=${selectedSubcategories
        .map((subcategory) => encodeURIComponent(subcategory))
        .join(",")}`;
    }
    if (selectedOccasions.length > 0) {
      url += `&occasion=${selectedOccasions.map((occasion) => encodeURIComponent(occasion)).join(",")}`;
    }
    if (search) url += `&q=${encodeURIComponent(search)}`;
    if (minPrice) url += `&minPrice=${minPrice}`;
    if (maxPrice) url += `&maxPrice=${maxPrice}`;

    axios
      .get(url)
      .then((res) => {
        let data = res.data || [];
        data.sort((first, second) => (second.stock > 0 ? 1 : 0) - (first.stock > 0 ? 1 : 0));

        if (sortBy === "price-low") data.sort((first, second) => first.price - second.price);
        else if (sortBy === "price-high") data.sort((first, second) => second.price - first.price);
        else if (sortBy === "newest") data.sort((first, second) => second.id.localeCompare(first.id));

        if (limit) data = data.slice(0, limit);
        setProducts(data);

        const fetchRatings = async () => {
          try {
            const ratingsMap = {};
            const allFeedback = (await axios.get(`${API}/api/feedback`)).data || [];

            data.forEach((product) => {
              const feedback = allFeedback.filter((item) => item.productId === product.id);
              if (feedback.length > 0) {
                const average = (
                  feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length
                ).toFixed(1);
                ratingsMap[product.id] = { average, count: feedback.length };
              } else {
                ratingsMap[product.id] = { average: 0, count: 0 };
              }
            });

            setProductRatings(ratingsMap);
          } catch (error) {
            console.log("Ratings fail", error);
          }
        };

        fetchRatings();
      })
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, [
    selectedCategories,
    selectedSubcategories,
    selectedOccasions,
    minPrice,
    maxPrice,
    sortBy,
    API,
    limit,
    search,
  ]);

  const toggleFilter = (item, list, setList) => {
    if (list.includes(item)) setList(list.filter((entry) => entry !== item));
    else setList([...list, item]);
  };

  const removeTag = (type, value) => {
    if (type === "category") setSelectedCategories(selectedCategories.filter((entry) => entry !== value));
    if (type === "subcategory") {
      setSelectedSubcategories(selectedSubcategories.filter((entry) => entry !== value));
    }
    if (type === "occasion") setSelectedOccasions(selectedOccasions.filter((entry) => entry !== value));
    if (type === "minPrice") setMinPrice("");
    if (type === "maxPrice") setMaxPrice("");
  };

  const resetFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setSelectedOccasions([]);
  };

  const handleAddProductToCart = (event, product) => {
    event.stopPropagation();

    if (!user) {
      toast.warning("Please login to add items to cart");
      navigate("/login");
      return;
    }

    const availableStock = Number(product.stock ?? 0);
    if (availableStock <= 0) {
      toast.error("Sorry, this product is currently out of stock.");
      return;
    }

    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem && existingItem.quantity >= availableStock) {
      toast.error(`Stock is only ${availableStock} items left.`);
      return;
    }

    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlistToggle = (event, product) => {
    event.stopPropagation();

    if (!user) {
      toast.warning("Please login to use wishlist");
      navigate("/login");
      return;
    }

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.info("Removed from Wishlist");
      return;
    }

    addToWishlist(product);
    toast.success("Added to Wishlist");
  };

  const filterCount =
    selectedCategories.length +
    selectedSubcategories.length +
    selectedOccasions.length +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0);

  return (
    <div className="products-page-container">
      <div className="filter-dropdown-bar">
        <div className="filter-dropdown-item" ref={dropdownRefs.category}>
          <button
            className={`filter-btn ${selectedCategories.length > 0 ? "active" : ""}`}
            onClick={() => toggleDropdown("category")}
          >
            Category {selectedCategories.length > 0 ? `(${selectedCategories.length})` : ""} <FiChevronDown />
          </button>
          {showDropdowns.category && (
            <div className="dropdown-panel">
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={selectedCategories.length === 0}
                  onChange={() => {
                    setSelectedCategories([]);
                    setSelectedSubcategories([]);
                  }}
                />
                <span>All Jewellery</span>
              </label>
              {categories.map((category) => (
                <label key={category.id || category._id} className="filter-option">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.name)}
                    onChange={() => {
                      if (selectedCategories.includes(category.name)) {
                        setSelectedCategories(selectedCategories.filter((entry) => entry !== category.name));
                      } else {
                        setSelectedCategories([...selectedCategories, category.name]);
                      }
                      setSelectedSubcategories([]);
                    }}
                  />
                  <span>{category.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {selectedCategories.length === 1 && subcategories.length > 0 && (
          <div className="filter-dropdown-item" ref={dropdownRefs.subcategory}>
            <button
              className={`filter-btn ${selectedSubcategories.length > 0 ? "active" : ""}`}
              onClick={() => toggleDropdown("subcategory")}
            >
              Category Type <FiChevronDown />
            </button>
            {showDropdowns.subcategory && (
              <div className="dropdown-panel">
                {subcategories.map((subcategory) => (
                  <label key={subcategory} className="filter-option">
                    <input
                      type="checkbox"
                      checked={selectedSubcategories.includes(subcategory)}
                      onChange={() => toggleFilter(subcategory, selectedSubcategories, setSelectedSubcategories)}
                    />
                    <span>{subcategory}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="filter-dropdown-item" ref={dropdownRefs.price}>
          <button
            className={`filter-btn ${(minPrice || maxPrice) ? "active" : ""}`}
            onClick={() => toggleDropdown("price")}
          >
            Price Range <FiChevronDown />
          </button>
          {showDropdowns.price && (
            <div className="dropdown-panel price-panel">
              <div className="price-inputs-inline">
                <input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                <span>-</span>
                <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <div className="filter-dropdown-item" ref={dropdownRefs.occasion}>
          <button
            className={`filter-btn ${selectedOccasions.length > 0 ? "active" : ""}`}
            onClick={() => toggleDropdown("occasion")}
          >
            Occasion <FiChevronDown />
          </button>
          {showDropdowns.occasion && (
            <div className="dropdown-panel">
              {occasions.map((occasion) => (
                <label key={occasion} className="filter-option">
                  <input
                    type="checkbox"
                    checked={selectedOccasions.includes(occasion)}
                    onChange={() => toggleFilter(occasion, selectedOccasions, setSelectedOccasions)}
                  />
                  <span>{occasion}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {filterCount > 0 && (
          <button className="clear-all-link" onClick={resetFilters}>
            Clear All
          </button>
        )}
      </div>

      <div className="products-layout full-width">
        <main className="products-main-content">
          {filterCount > 0 && (
            <div className="active-filter-tags">
              {selectedCategories.map((category) => (
                <span key={category} className="filter-tag">
                  {category} <FiX onClick={() => removeTag("category", category)} />
                </span>
              ))}
              {selectedSubcategories.map((subcategory) => (
                <span key={subcategory} className="filter-tag">
                  {subcategory} <FiX onClick={() => removeTag("subcategory", subcategory)} />
                </span>
              ))}
              {selectedOccasions.map((occasion) => (
                <span key={occasion} className="filter-tag">
                  {occasion} <FiX onClick={() => removeTag("occasion", occasion)} />
                </span>
              ))}
              {minPrice && (
                <span className="filter-tag">
                  {">"} Rs.{minPrice} <FiX onClick={() => removeTag("minPrice")} />
                </span>
              )}
              {maxPrice && (
                <span className="filter-tag">
                  {"<"} Rs.{maxPrice} <FiX onClick={() => removeTag("maxPrice")} />
                </span>
              )}
            </div>
          )}

          {!hideHeader && (
            <div className="results-toolbar">
              <span className="results-count">{products.length} Products found</span>
              <div className="toolbar-right">
                <span className="sort-label">Sort by</span>
                <select className="sort-select-modern" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="newest">Latest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          )}

          {loading ? (
            <div className="products-grid four-cols">
              {[...Array(8)].map((_, index) => (
                <div
                  key={index}
                  className="product-card-modern skeleton-pulse-lite"
                  style={{ height: "350px", background: "#f9f9f9", borderRadius: "4px" }}
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="no-products">
              <FiInfo />
              <p>No products match your selection.</p>
            </div>
          ) : (
            <div className="products-grid four-cols">
              {products.map((product) => {
                const rating = productRatings[product.id] || { average: 0, count: 0 };
                const wishlistActive = isInWishlist(product.id);
                const productImage = resolveImageUrl(product.image, API) || productFallbackImage;

                return (
                  <div
                    key={product.id}
                    className="product-card-modern"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <div className="product-image-container">
                      {Number(product.stock ?? 0) <= 0 && <div className="outofstock-badge">Out of Stock</div>}
                      <button
                        className={`wishlist-float-btn ${wishlistActive ? "active" : ""}`}
                        onClick={(event) => handleWishlistToggle(event, product)}
                        aria-label={wishlistActive ? "Remove from wishlist" : "Add to wishlist"}
                        title={wishlistActive ? "Remove from wishlist" : "Add to wishlist"}
                      >
                        <FiHeart />
                      </button>
                      <img
                        src={productImage}
                        alt={product.name}
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          if (event.currentTarget.dataset.fallbackApplied === "true") return;
                          event.currentTarget.dataset.fallbackApplied = "true";
                          event.currentTarget.src = productFallbackImage;
                        }}
                      />
                      <div className="product-actions-hover">
                        <button
                          className="quick-add-btn"
                          onClick={(event) => handleAddProductToCart(event, product)}
                          disabled={Number(product.stock ?? 0) <= 0}
                        >
                          <FiShoppingBag /> Add to Cart
                        </button>
                      </div>
                    </div>
                    <div className="product-info-modern">
                      <h4>{product.name}</h4>
                      <div className="product-meta">
                        <span className="product-price">Rs.{Number(product.price ?? 0).toLocaleString()}</span>
                        {rating.count > 0 && (
                          <div className="mini-rating">
                            <FiStar className="star-filled" />
                            <span>{rating.average}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default ProductsDisplay;
