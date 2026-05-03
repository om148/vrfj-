import React from "react";
import { useParams, Link } from "react-router-dom";
import ProductsDisplay from "./ProductsDisplay";
import bannerImage from "../../assets/images/allpage.png";
import "../../styles/pages/CategoryPage.css";

function CategoryPage() {
    const { categoryName } = useParams();

    const formattedCategory = categoryName
        ? categoryName.charAt(0).toUpperCase() + categoryName.slice(1).replace(/-/g, ' ')
        : "Products";

    return (
        <div className="category-page-container">
            <div className="category-breadcrumbs">
                <Link to="/">Home</Link>
                <span className="breadcrumb-arrow">&gt;</span>
                <Link to="/category/all">Shop</Link>
                {categoryName && categoryName.toLowerCase() !== "all" && (
                    <>
                        <span className="breadcrumb-arrow">&gt;</span>
                        <span className="breadcrumb-current">{formattedCategory}</span>
                    </>
                )}
            </div>

            <div className="category-header-clean">
                <div className="category-title-container">
                    <h1>{formattedCategory} Designs & Sets For Women</h1>
                    <p className="designer-tag">Designer {formattedCategory} Sets</p>
                </div>
            </div>

            <div className="category-content">
                {/* Products Area (ProductsDisplay contains its own sidebar) */}
                <div className="products-area full-width">
                    <ProductsDisplay
                        category={formattedCategory}
                    />
                </div>
            </div>
        </div>
    );
}

export default CategoryPage;
