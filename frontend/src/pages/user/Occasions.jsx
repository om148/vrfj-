import React from "react";
import { useParams, Link } from "react-router-dom";
import ProductsDisplay from "./ProductsDisplay";
import "../../styles/pages/CategoryPage.css";

function Occasions() {
    const { occasionName } = useParams();

    // Format the occasion string nicely if needed (e.g., capitalize)
    const formattedOccasion = occasionName
        ? occasionName.charAt(0).toUpperCase() + occasionName.slice(1).replace(/-/g, ' ')
        : "All";

    return (
        <div className="category-page-container">
            <div className="category-breadcrumbs">
                <Link to="/">Home</Link>
                <span className="breadcrumb-arrow">&gt;</span>
                <Link to="/occasions">Occasions</Link>
                {occasionName && (
                    <>
                        <span className="breadcrumb-arrow">&gt;</span>
                        <span className="breadcrumb-current">{formattedOccasion}</span>
                    </>
                )}
            </div>

            <div className="category-header-clean">
                <div className="category-title-container">
                    <h1>{occasionName ? `${formattedOccasion} Jewellery` : "Shop By Occasion"}</h1>
                    <p className="designer-tag">
                        {occasionName 
                            ? `Curated pieces for your special ${formattedOccasion.toLowerCase()} moments`
                            : "Curated pieces for your special moments"}
                    </p>
                </div>
            </div>

            <div className="category-content">
                {/* Products Area (ProductsDisplay contains its own dynamic filter dropdowns) */}
                <div className="products-area full-width">
                    <ProductsDisplay
                        occasion={formattedOccasion}
                    />
                </div>
            </div>
        </div>
    );
}

export default Occasions;
