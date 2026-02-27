import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './CategoriesPageNew.css';

const CategoriesPageNew = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productCounts, setProductCounts] = useState({});

  // Fetch categories from API
  useEffect(() => {
    const fetchCategoriesAndProducts = async () => {
      try {
        setLoading(true);
        const [categoriesResponse, productsResponse] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/products')
        ]);
        
        const categoriesData = await categoriesResponse.json();
        const productsData = await productsResponse.json();
        
        if (categoriesData.success) {
          setCategories(categoriesData.data);
        }
        
        if (productsData.success) {
          // Count products per category
          const counts = {};
          productsData.data.forEach(product => {
            counts[product.category] = (counts[product.category] || 0) + 1;
          });
          setProductCounts(counts);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoriesAndProducts();
  }, []);

  // Filter categories based on search term
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="categories-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="categories-page">
      {/* Hero Section */}
      <section className="categories-hero">
        <div className="container">
          <h1>Product Categories</h1>
          <p>Explore our comprehensive range of CNC machines and jewelry manufacturing equipment</p>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <div className="container">
          <div className="search-container">
            <div className="search-input-wrapper">
              <svg className="search-icon" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-grid">
            {filteredCategories.map((category) => (
              <div 
                key={category._id} 
                className="category-card"
                onClick={() => navigate(`/products?category=${category.slug}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="category-image">
                  <img
                    src={category.image || '/images/placeholder-product.svg'}
                    alt={category.name}
                    onError={(e) => {
                      e.target.src = '/images/placeholder-product.svg';
                    }}
                  />
                </div>
                
                <div className="category-content">
                  <h3 className="category-name">{category.name}</h3>
                  <p className="category-description">{category.description}</p>
                  
                  <div className="category-features">
                    {category.features && category.features.map((feature, index) => (
                      <span key={index} className="feature-tag">{feature}</span>
                    ))}
                  </div>
                  
                  <div className="category-footer">
                    <span className="product-count">
                      {productCounts[category.slug] || 0} Products
                    </span>
                    <div className="view-products-btn">
                      View Products
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredCategories.length === 0 && !loading && (
            <div className="no-results">
              <h3>No categories found</h3>
              <p>Try adjusting your search terms.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default CategoriesPageNew;
