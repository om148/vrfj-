import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiArrowRight,
  FiAward,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiShield,
  FiStar,
  FiTruck,
} from "react-icons/fi";
import heroBannerOne from "../../assets/banners/home.jpg";
import heroBannerTwo from "../../assets/banners/latest.jpg";
import occasionDailyImage from "../../assets/images/home.png";
import occasionPartyImage from "../../assets/images/latest.png";
import productFallbackImage from "../../assets/images/allpage.png";
import categoryBanglesImage from "../../assets/images/category_bangles.jpg";
import categoryEarringsImage from "../../assets/images/category_earrings.jpg";
import categoryNecklacesImage from "../../assets/images/category_necklaces.jpg";
import categoryRingsImage from "../../assets/images/category_rings.jpg";
import "../../styles/pages/Home.css";

const SLIDES = [
  {
    gradient: "linear-gradient(135deg, #fdf2f5 0%, #ffffff 100%)",
    accent: "#A61F4D",
    tag: "Signature Collection",
    title: "Timeless",
    highlight: "Elegance",
    subtitle:
      "Discover our exclusive range of designer fashion jewellery - bold, beautiful, and crafted for you.",
    cta: "Explore Now",
    link: "/products",
    badge: "Premium Craftsmanship",
    image: heroBannerOne,
    imageAlt: "Gold jewellery set displayed on white pedestals",
  },
  {
    gradient: "linear-gradient(135deg, #fff9f0 0%, #ffffff 100%)",
    accent: "#c5a059",
    tag: "New Season",
    title: "Statement",
    highlight: "Masterpieces",
    subtitle:
      "From everyday shine to wedding grandeur - find the perfect jewellery for every special moment.",
    cta: "Shop Trends",
    link: "/category/necklaces",
    badge: "Customer Favorite",
    image: heroBannerTwo,
    imageAlt: "Fine jewellery collection displayed on a clean white background",
  },
];

const FEATURES = [
  { icon: <FiTruck />, title: "Free Shipping", desc: "Above Rs.999 across India" },
  { icon: <FiShield />, title: "Certified Quality", desc: "100% skin-friendly alloy" },
  { icon: <FiAward />, title: "Unique Designs", desc: "Crafted by expert artisans" },
  { icon: <FiClock />, title: "Secure Checkout", desc: "Safe encryption and privacy" },
];

const FALLBACK_CATEGORY_IMAGES = [
  categoryNecklacesImage,
  categoryEarringsImage,
  categoryBanglesImage,
  categoryRingsImage,
];

const FALLBACK_OCCASION_IMAGES = [
  occasionDailyImage,
  occasionPartyImage,
  productFallbackImage,
];

const ABSOLUTE_URL_PATTERN = /^(?:https?:)?\/\//i;
const FRONTEND_ASSET_PREFIXES = ["/assets/", "/src/", "assets/", "src/"];
const BACKEND_UPLOAD_PREFIXES = ["/uploads/", "uploads/"];

function resolveImageUrl(source, apiBase) {
  if (!source) return "";
  if (
    ABSOLUTE_URL_PATTERN.test(source) ||
    source.startsWith("data:") ||
    source.startsWith("blob:") ||
    FRONTEND_ASSET_PREFIXES.some((prefix) => source.startsWith(prefix))
  ) {
    return source;
  }
  if (BACKEND_UPLOAD_PREFIXES.some((prefix) => source.startsWith(prefix))) {
    return `${apiBase.replace(/\/$/, "")}/${source.replace(/^\/+/, "")}`;
  }
  return source;
}

function getImageSource(source, apiBase, fallback) {
  return resolveImageUrl(source, apiBase) || fallback;
}

function handleImageFallback(fallback) {
  return (event) => {
    if (!fallback || event.currentTarget.dataset.fallbackApplied === "true") {
      return;
    }
    event.currentTarget.dataset.fallbackApplied = "true";
    event.currentTarget.src = fallback;
  };
}

export default function Home() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [products, setProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [dynamicCategories, setDynamicCategories] = useState([]);
  const [dynamicOccasions, setDynamicOccasions] = useState([]);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    axios
      .get(`${API}/api/products?status=active`)
      .then((res) => {
        const data = res.data || [];
        setProducts(data.slice(0, 8));
        setTrendingProducts(
          data.filter((product) => product.isTrending || product.rating >= 4.5).slice(0, 8)
        );

        const occSet = new Set();
        data.forEach((product) => {
          if (!product.occasion) return;
          if (Array.isArray(product.occasion)) {
            product.occasion.forEach((occasion) => occSet.add(occasion.trim()));
            return;
          }
          if (typeof product.occasion === "string") {
            product.occasion
              .split(",")
              .map((occasion) => occasion.trim())
              .filter(Boolean)
              .forEach((occasion) => occSet.add(occasion));
          }
        });

        const derivedOccasions = Array.from(occSet)
          .filter(Boolean)
          .map((name, index) => ({
            id: `occ-auto-${index}`,
            name,
            image: FALLBACK_OCCASION_IMAGES[index % FALLBACK_OCCASION_IMAGES.length],
          }));
        setDynamicOccasions(derivedOccasions);
      })
      .catch(() => {});

    axios
      .get(`${API}/api/categories`)
      .then((catRes) => {
        setDynamicCategories(catRes.data || []);
      })
      .catch((error) => console.error("Dynamic layout fetch error", error));

    axios
      .get(`${API}/api/feedback`)
      .then((res) => setFeedbacks((res.data || []).filter((feedback) => feedback.rating >= 4).slice(0, 5)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [API]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          }
        });
      },
      { threshold: 0.1 }
    );

    const timer = setTimeout(() => {
      document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    }, 500);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [products, loading]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCurrent((previous) => (previous + 1) % SLIDES.length);
    }, 6000);

    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (feedbacks.length <= 1) {
      setCurrentTestimonial(0);
      return undefined;
    }

    const testimonialTimer = setInterval(() => {
      setCurrentTestimonial((previous) => (previous + 1) % feedbacks.length);
    }, 5000);

    return () => clearInterval(testimonialTimer);
  }, [feedbacks]);

  const goSlide = (index) => {
    clearInterval(timerRef.current);
    setCurrent(index);
    timerRef.current = setInterval(() => {
      setCurrent((previous) => (previous + 1) % SLIDES.length);
    }, 6000);
  };

  const calculateDiscount = (price, originalPrice) => {
    if (!originalPrice || originalPrice <= price) return null;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  if (loading && products.length === 0) {
    return <div className="loading">LOADING VRF LUXURY...</div>;
  }

  const currentBanner = SLIDES[current];
  const activeFeedback = feedbacks[currentTestimonial] || feedbacks[0];

  return (
    <div className="home-page">
      <section className="home-hero" style={{ background: currentBanner.gradient }}>
        <div className="hero-inner">
          <div className="hero-text">
            {currentBanner.badge && <span className="hero-badge">{currentBanner.badge}</span>}
            <br />
            <span className="hero-tag" style={{ background: currentBanner.accent }}>
              {currentBanner.tag}
            </span>
            <h1 className="hero-title">
              {currentBanner.title}
              <br />
              <span>{currentBanner.highlight}</span>
            </h1>
            <p className="hero-subtitle">{currentBanner.subtitle}</p>
            <div className="hero-actions">
              <button className="hero-btn-primary" onClick={() => navigate(currentBanner.link)}>
                {currentBanner.cta} <FiArrowRight />
              </button>
              <button className="hero-btn-secondary" onClick={() => navigate("/about-us")}>
                Our Story
              </button>
            </div>
          </div>

          <div className="hero-image-container">
            <img
              src={currentBanner.image}
              alt={currentBanner.imageAlt}
              className="hero-main-img"
              onError={handleImageFallback(heroBannerOne)}
            />
          </div>
        </div>

        <button
          className="slider-arrow slider-prev"
          onClick={() => goSlide((current - 1 + SLIDES.length) % SLIDES.length)}
        >
          <FiChevronLeft />
        </button>
        <button className="slider-arrow slider-next" onClick={() => goSlide((current + 1) % SLIDES.length)}>
          <FiChevronRight />
        </button>
        <div className="slider-dots">
          {SLIDES.map((_, index) => (
            <button
              key={index}
              className={`slider-dot ${index === current ? "active" : ""}`}
              onClick={() => goSlide(index)}
            />
          ))}
        </div>
      </section>

      {dynamicCategories.length > 0 && (
        <section className="category-bar-section reveal">
          <div className="category-bar-header">
            <h2>Shop by Category</h2>
            <p>Explore our curated collections of premium fashion jewellery</p>
          </div>
          <div className="category-bar">
            {dynamicCategories.map((category, index) => {
              const fallbackImage = FALLBACK_CATEGORY_IMAGES[index % FALLBACK_CATEGORY_IMAGES.length];
              const imageSource = getImageSource(category.image, API, fallbackImage);

              return (
                <button
                  key={category._id || category.id}
                  className="cat-pill"
                  onClick={() => navigate(`/category/${category.name.toLowerCase()}`)}
                >
                  <div className="cat-pill-img">
                    <img
                      src={imageSource}
                      alt={category.name}
                      style={{ width: "80%", height: "80%", objectFit: "contain" }}
                      onError={handleImageFallback(fallbackImage)}
                    />
                  </div>
                  <span className="cat-pill-name">{category.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {dynamicOccasions.length > 0 && (
        <section className="occasions-section reveal">
          <div className="section-header center-header" style={{ textAlign: "center", display: "block" }}>
            <p className="section-eyebrow">Discover</p>
            <h2 className="section-title" style={{ fontSize: "3rem" }}>
              Shop by Occasion
            </h2>
          </div>
          <div className="occasions-grid">
            {dynamicOccasions.slice(0, 3).map((occasion, index) => {
              const fallbackImage = FALLBACK_OCCASION_IMAGES[index % FALLBACK_OCCASION_IMAGES.length];
              const imageSource = getImageSource(occasion.image, API, fallbackImage);

              return (
                <div
                  key={occasion._id || occasion.id}
                  className="occasion-card"
                  onClick={() => navigate(`/category/all?occasion=${encodeURIComponent(occasion.name)}`)}
                >
                  <img src={imageSource} alt={occasion.name} onError={handleImageFallback(fallbackImage)} />
                  <div className="occasion-overlay">
                    <span>Special Collection</span>
                    <h3>{occasion.name}</h3>
                    <div className="view-btn" style={{ fontWeight: "700", textDecoration: "underline" }}>
                      Discover <FiArrowRight />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="home-section reveal">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Discover What&apos;s Hot</p>
            <h2 className="section-title">Trending Products</h2>
          </div>
          <button className="view-all-link" onClick={() => navigate("/products")}>
            View All <FiArrowRight />
          </button>
        </div>

        <div className="products-grid-home">
          {trendingProducts.map((product, index) => {
            const discount = calculateDiscount(product.price, product.originalPrice);
            const productImage = getImageSource(product.image, API, productFallbackImage);

            return (
              <div
                key={product.id || index}
                className="home-product-card"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                <div className="home-product-img-wrap">
                  {index % 3 === 0 ? (
                    <span className="badge-float badge-trending">Trending</span>
                  ) : index % 3 === 1 ? (
                    <span className="badge-float badge-handpicked">Handpicked</span>
                  ) : null}
                  {discount && <span className="badge-float badge-discount">{discount}% OFF</span>}
                  <img
                    src={productImage}
                    alt={product.name}
                    loading="lazy"
                    onError={handleImageFallback(productFallbackImage)}
                  />
                </div>
                <div className="home-product-info">
                  <h4 className="home-product-name">{product.name}</h4>
                  <div className="home-product-price-section">
                    <div className="price-row">
                      <span className="current-price">Rs.{product.price}</span>
                      {product.originalPrice > product.price && (
                        <span className="old-price">Rs.{product.originalPrice}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="brand-promise-banner reveal">
        <div className="promise-content">
          <span className="promise-eyebrow">THE VRF STORY</span>
          <h2>
            Luxury You Can <br />
            <span>Wear Every Day</span>
          </h2>
          <p style={{ color: "white", maxWidth: "500px", fontSize: "1.2rem", marginBottom: "40px", opacity: 0.9 }}>
            We believe that every woman deserves to shine. Our collections bring you the finest in fashion jewellery,
            blending ethnic heritage with modern trends.
          </p>
          <button
            className="hero-btn-secondary"
            style={{ color: "white", borderColor: "white" }}
            onClick={() => navigate("/about-us")}
          >
            Discover Our Story <FiArrowRight />
          </button>
        </div>
        <div className="promise-stats">
          <div className="promise-stat">
            <h3>50K+</h3>
            <p>Happy Customers</p>
          </div>
          <div className="promise-stat">
            <h3>1500+</h3>
            <p>Stunning Designs</p>
          </div>
          <div className="promise-stat">
            <h3>4.8/5</h3>
            <p>Average Rating</p>
          </div>
          <div className="promise-stat">
            <h3>Pan</h3>
            <p>India Delivery</p>
          </div>
        </div>
      </section>

      <section className="home-section" style={{ background: "white" }}>
        <div className="features-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "40px" }}>
          {FEATURES.map((feature, index) => (
            <div className="feature-card" key={index} style={{ textAlign: "center" }}>
              <span
                style={{
                  fontSize: "30px",
                  color: "var(--primary-color)",
                  marginBottom: "15px",
                  display: "block",
                }}
              >
                {feature.icon}
              </span>
              <h4 style={{ fontSize: "1.1rem", marginBottom: "10px" }}>{feature.title}</h4>
              <p style={{ fontSize: "0.9rem" }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {activeFeedback && (
        <section className="home-section reveal" style={{ background: "var(--bg-soft)" }}>
          <div className="section-header" style={{ justifyContent: "center", textAlign: "center" }}>
            <div>
              <p className="section-eyebrow">Real Reviews</p>
              <h2 className="section-title">Words from Our Family</h2>
            </div>
          </div>
          <div className="testimonial-container" style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
            <div
              className="testimonial-card"
              style={{ background: "white", padding: "60px", borderRadius: "12px", boxShadow: "var(--shadow-md)" }}
            >
              <div style={{ color: "var(--primary-color)", fontSize: "50px", marginBottom: "20px" }}>"</div>
              <p style={{ fontSize: "1.4rem", fontStyle: "italic", marginBottom: "30px", color: "var(--text-main)" }}>
                {activeFeedback.comment}
              </p>
              <h4 style={{ marginBottom: "5px" }}>{activeFeedback.name}</h4>
              <div style={{ color: "#ffc107", display: "flex", justifyContent: "center", gap: "5px" }}>
                {Array.from({ length: activeFeedback.rating }).map((_, index) => (
                  <FiStar key={index} style={{ fill: "#ffc107" }} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
