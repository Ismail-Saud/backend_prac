import React, { useState, useEffect } from 'react';
import { ShoppingCart, User, Search, Menu, X, Home, Package, ShoppingBag, Heart, Star, Minus, Plus, Trash2, ChevronRight, AlertCircle } from 'lucide-react';

// API Base URL - Update this to match your Django backend
const API_BASE_URL = 'http://127.0.0.1:8000/api';

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Show notification
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Fetch categories
  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE_URL}/categories/`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch categories');
        return res.json();
      })
      .then(data => {
        setCategories(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
        setLoading(false);
      });
  }, []);

  // Fetch collections
  useEffect(() => {
    fetch(`${API_BASE_URL}/collections/`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch collections');
        return res.json();
      })
      .then(data => setCollections(data))
      .catch(err => {
        console.error('Error fetching collections:', err);
        setError('Failed to load collections');
      });
  }, []);

  // Fetch products
  useEffect(() => {
    setLoading(true);
    let url = `${API_BASE_URL}/products/`;
    if (searchQuery) {
      url += `?search=${searchQuery}`;
    }
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
        setError(null);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setError('Failed to load products. Make sure your Django server is running.');
        setLoading(false);
      });
  }, [searchQuery]);

  // Filter products by collection
  const filteredProducts = products.filter(product => {
    if (selectedCollection) {
      return product.collection?.id === selectedCollection;
    }
    if (selectedCategory) {
      return product.collection?.category?.id === selectedCategory;
    }
    return true;
  });

  // Cart functions
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product.id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
      showNotification(`Increased ${product.name} quantity`);
    } else {
      setCart([...cart, { product, quantity: 1 }]);
      showNotification(`${product.name} added to cart`);
    }
  };

  const updateCartQuantity = (productId, newQuantity) => {
    if (newQuantity === 0) {
      setCart(cart.filter(item => item.product.id !== productId));
      showNotification('Item removed from cart');
    } else {
      setCart(cart.map(item =>
        item.product.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      ));
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product.id !== productId));
    showNotification('Item removed from cart');
  };

  const cartTotal = cart.reduce((sum, item) => sum + (parseFloat(item.product.price) * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Notification Component
  const Notification = () => {
    if (!notification) return null;
    
    return (
      <div className="fixed top-20 right-4 z-50 animate-slide-in">
        <div className={`px-6 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white flex items-center gap-2`}>
          <AlertCircle size={20} />
          <span>{notification.message}</span>
        </div>
      </div>
    );
  };

  // Header Component
  const Header = () => (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-8">
            <h1 
              className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition"
              onClick={() => {
                setCurrentPage('home');
                setSelectedCategory(null);
                setSelectedCollection(null);
              }}
            >
              ShopHub
            </h1>
            <nav className="hidden md:flex space-x-6">
              <button
                onClick={() => setCurrentPage('home')}
                className={`hover:text-blue-600 transition flex items-center space-x-1 ${
                  currentPage === 'home' ? 'text-blue-600 font-semibold' : 'text-gray-700'
                }`}
              >
                <Home size={18} />
                <span>Home</span>
              </button>
              <button
                onClick={() => setCurrentPage('products')}
                className={`hover:text-blue-600 transition flex items-center space-x-1 ${
                  currentPage === 'products' ? 'text-blue-600 font-semibold' : 'text-gray-700'
                }`}
              >
                <Package size={18} />
                <span>Products</span>
              </button>
            </nav>
          </div>

          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="text-gray-700 hover:text-red-500 transition hidden md:block">
              <Heart size={24} />
            </button>
            <button 
              onClick={() => setCurrentPage('cart')}
              className={`hover:text-blue-600 transition relative ${
                currentPage === 'cart' ? 'text-blue-600' : 'text-gray-700'
              }`}
            >
              <ShoppingCart size={24} />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold animate-bounce">
                  {cartItemCount}
                </span>
              )}
            </button>
            <button className="text-gray-700 hover:text-blue-600 transition hidden md:block">
              <User size={24} />
            </button>
            <button 
              className="md:hidden text-gray-700 hover:text-blue-600 transition"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t animate-slide-down">
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <nav className="flex flex-col space-y-2">
              <button
                onClick={() => {
                  setCurrentPage('home');
                  setMobileMenuOpen(false);
                }}
                className="text-left px-4 py-2 hover:bg-gray-100 rounded transition"
              >
                Home
              </button>
              <button
                onClick={() => {
                  setCurrentPage('products');
                  setMobileMenuOpen(false);
                }}
                className="text-left px-4 py-2 hover:bg-gray-100 rounded transition"
              >
                Products
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );

  // Home Page
  const HomePage = () => (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Welcome to ShopHub</h2>
          <p className="text-xl mb-8">Discover amazing products at great prices</p>
          <button
            onClick={() => setCurrentPage('products')}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition transform hover:scale-105"
          >
            Shop Now
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h3 className="text-2xl font-bold mb-6">Shop by Category</h3>
        
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-40"></div>
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map(category => (
              <div
                key={category.id}
                onClick={() => {
                  setSelectedCategory(category.id);
                  setSelectedCollection(null);
                  setCurrentPage('products');
                }}
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition transform hover:-translate-y-1 cursor-pointer text-center"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <ShoppingBag className="text-blue-600" size={32} />
                </div>
                <h4 className="font-semibold text-lg">{category.name}</h4>
                {category.description && (
                  <p className="text-sm text-gray-600 mt-2">{category.description}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-yellow-50 rounded-lg">
            <AlertCircle className="mx-auto text-yellow-600 mb-2" size={48} />
            <p className="text-gray-600">No categories available. Add some in Django admin!</p>
          </div>
        )}

        <h3 className="text-2xl font-bold mb-6 mt-12">Featured Products</h3>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-80"></div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.slice(0, 8).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-yellow-50 rounded-lg">
            <Package className="mx-auto text-yellow-600 mb-2" size={48} />
            <p className="text-gray-600">No products available. Add some in Django admin!</p>
          </div>
        )}
      </div>
    </div>
  );

  // Products Page
  const ProductsPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="md:w-64 flex-shrink-0">
          <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
            <h3 className="font-bold text-lg mb-4">Categories</h3>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedCollection(null);
                }}
                className={`w-full text-left px-3 py-2 rounded hover:bg-gray-100 transition ${!selectedCategory && !selectedCollection ? 'bg-blue-50 text-blue-600 font-semibold' : ''}`}
              >
                All Products
              </button>
              {categories.map(category => (
                <div key={category.id}>
                  <button
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setSelectedCollection(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded hover:bg-gray-100 transition ${selectedCategory === category.id ? 'bg-blue-50 text-blue-600 font-semibold' : ''}`}
                  >
                    {category.name}
                  </button>
                  {selectedCategory === category.id && (
                    <div className="ml-4 mt-2 space-y-1 animate-slide-down">
                      {collections
                        .filter(col => col.category?.id === category.id)
                        .map(collection => (
                          <button
                            key={collection.id}
                            onClick={() => setSelectedCollection(collection.id)}
                            className={`w-full text-left px-3 py-1.5 text-sm rounded hover:bg-gray-100 transition ${selectedCollection === collection.id ? 'bg-blue-50 text-blue-600 font-semibold' : ''}`}
                          >
                            <ChevronRight size={14} className="inline mr-1" />
                            {collection.name}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">
              {selectedCollection
                ? collections.find(c => c.id === selectedCollection)?.name
                : selectedCategory
                ? categories.find(c => c.id === selectedCategory)?.name
                : 'All Products'}
            </h2>
            <p className="text-gray-600">{filteredProducts.length} products found</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-red-800 font-semibold">Error loading products</p>
                <p className="text-red-600 text-sm">{error}</p>
                <p className="text-red-600 text-sm mt-1">
                  Make sure your Django server is running at <code className="bg-red-100 px-1 rounded">{API_BASE_URL}</code>
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-96"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && !error && (
            <div className="text-center py-12">
              <Package size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No products found</p>
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setSelectedCollection(null);
                  setSearchQuery('');
                }}
                className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
              >
                Clear filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );

  // Product Card Component
  const ProductCard = ({ product }) => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition transform hover:-translate-y-1 group">
      <div className="relative h-64 bg-gray-200 overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <Package size={64} className="text-gray-400" />
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-lg mb-1 truncate" title={product.name}>
          {product.name}
        </h3>
        <p className="text-sm text-gray-500 mb-2">
          {product.collection?.name || 'Uncategorized'}
        </p>
        
        <div className="flex items-center mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={16}
              className={i < Math.floor(product.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}
            />
          ))}
          <span className="text-sm text-gray-600 ml-2">({product.rating.toFixed(1)})</span>
        </div>

        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-blue-600">
            ${parseFloat(product.price).toFixed(2)}
          </span>
          <button
            onClick={() => {
              if (product.stock > 0) {
                addToCart(product);
              }
            }}
            disabled={product.stock === 0}
            className={`px-4 py-2 rounded-lg font-semibold transition transform ${
              product.stock > 0
                ? 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-2">
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
        </p>
      </div>
    </div>
  );

  // Cart Page
  const CartPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-3xl font-bold mb-8">Shopping Cart</h2>

      {cart.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
          <button
            onClick={() => setCurrentPage('products')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition transform hover:scale-105"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div key={item.product.id} className="bg-white p-4 rounded-lg shadow-md flex items-center gap-4 hover:shadow-lg transition">
                <div className="w-24 h-24 bg-gray-200 rounded flex-shrink-0 overflow-hidden">
                  {item.product.image ? (
                    <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                      <Package size={32} className="text-gray-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{item.product.name}</h3>
                  <p className="text-gray-600">${parseFloat(item.product.price).toFixed(2)}</p>
                  <p className="text-sm text-gray-500">{item.product.collection?.name}</p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-semibold w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="text-right">
                  <p className="font-bold text-lg">
                    ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-red-500 hover:text-red-700 mt-2 flex items-center gap-1 ml-auto transition"
                  >
                    <Trash2 size={16} />
                    <span className="text-sm">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
              <h3 className="font-bold text-xl mb-4">Order Summary</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal ({cartItemCount} items)</span>
                  <span className="font-semibold">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (10%)</span>
                  <span className="font-semibold">${(cartTotal * 0.1).toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-2xl text-blue-600">
                    ${(cartTotal * 1.1).toFixed(2)}
                  </span>
                </div>
              </div>

              <button 
                onClick={() => showNotification('Checkout feature coming soon!', 'success')}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition transform hover:scale-105 mb-3"
              >
                Proceed to Checkout
              </button>
              
              <button
                onClick={() => setCurrentPage('products')}
                className="w-full border border-gray-300 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Notification />
      {currentPage === 'home' && <HomePage />}
      {currentPage === 'products' && <ProductsPage />}
      {currentPage === 'cart' && <CartPage />}
      
      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes slide-down {
          from {
            transform: translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        
        .animate-slide-down {
          animation: slide-down 0.2s ease-out;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default App;