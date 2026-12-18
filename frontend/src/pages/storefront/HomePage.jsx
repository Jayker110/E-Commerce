import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { HeroSection } from '../../components/storefront/HeroSection';
import { FeaturedProducts } from '../../components/storefront/FeaturedProducts';
import { LatestNews } from '../../components/storefront/LatestNews';
import { api } from '../../api/client';
import { X, ShoppingBag, Star, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const HomePage = () => {
  const { settings, searchQuery } = useOutletContext() || {};
  const { addToCart } = useAuth();

  const [products, setProducts] = useState([]);
  const [posts, setPosts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  // Fetch Products
  useEffect(() => {
    setProductsLoading(true);
    api.getProducts({ limit: 8, search: searchQuery || '' })
      .then((res) => setProducts(res.data || []))
      .catch((err) => console.error('Failed to fetch products:', err))
      .finally(() => setProductsLoading(false));
  }, [searchQuery]);

  // Fetch Posts
  useEffect(() => {
    setPostsLoading(true);
    api.getPosts({ limit: 3 })
      .then((res) => setPosts(res.data || []))
      .catch((err) => console.error('Failed to fetch posts:', err))
      .finally(() => setPostsLoading(false));
  }, []);

  const handleModalAddToCart = () => {
    if (selectedProduct) {
      addToCart(selectedProduct, modalQty);
      setAddedNotice(true);
      setTimeout(() => {
        setAddedNotice(false);
        setSelectedProduct(null);
        setModalQty(1);
      }, 1200);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Hero Section */}
      <HeroSection settings={settings} loading={!settings} />

      {/* 2. Featured Products Section */}
      <FeaturedProducts
        products={products}
        loading={productsLoading}
        onSelectProduct={(prod) => {
          setSelectedProduct(prod);
          setModalQty(1);
        }}
      />

      {/* 3. Latest News & Stories Section */}
      <LatestNews posts={posts} loading={postsLoading} />

      {/* Product Quick View Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-3xl w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Image */}
              <div className="aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-800">
                {selectedProduct.image_url ? (
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-600">
                    No image available
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-amber-400 mb-2">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-xs text-slate-400">(48 verified creator reviews)</span>
                  </div>

                  <h3 className="text-2xl font-bold text-white mb-2 leading-tight">
                    {selectedProduct.name}
                  </h3>

                  <div className="text-2xl font-extrabold text-brand-400 mb-4">
                    {selectedProduct.price_formatted}
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed mb-6">
                    {selectedProduct.description}
                  </p>

                  <div className="space-y-2 text-xs text-slate-400 mb-6">
                    <div className="flex items-center space-x-2">
                      <Truck className="w-4 h-4 text-brand-400" />
                      <span>Complimentary worldwide express shipping</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>2-Year manufacturer warranty included</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 text-indigo-400" />
                      <span>30-day money-back satisfaction guarantee</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center space-x-4">
                  <div className="flex items-center border border-slate-700 rounded-xl bg-slate-950 overflow-hidden">
                    <button
                      onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                      className="px-3 py-2 text-slate-400 hover:text-white"
                    >
                      -
                    </button>
                    <span className="px-3 text-sm font-semibold text-white">{modalQty}</span>
                    <button
                      onClick={() => setModalQty(modalQty + 1)}
                      className="px-3 py-2 text-slate-400 hover:text-white"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleModalAddToCart}
                    disabled={selectedProduct.stock === 0}
                    className={`flex-1 py-3 px-6 rounded-xl font-semibold text-sm flex items-center justify-center space-x-2 transition ${
                      addedNotice
                        ? 'bg-emerald-500 text-white'
                        : selectedProduct.stock === 0
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {addedNotice
                        ? 'Added to Cart!'
                        : selectedProduct.stock === 0
                        ? 'Out of Stock'
                        : `Add to Cart • $${(selectedProduct.price * modalQty).toFixed(2)}`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
