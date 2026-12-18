import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShoppingBag, Check, Eye, Star } from 'lucide-react';

export const FeaturedProducts = ({ products, loading, onSelectProduct }) => {
  const { addToCart } = useAuth();
  const [addedId, setAddedId] = useState(null);

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    addToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1800);
  };

  return (
    <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
        <div>
          <div className="inline-block px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-2">
            Curated Hardware
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Featured Products
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl">
            Explore our state-of-the-art audio gear, ergonomic peripherals, and workstation accessories.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 animate-pulse">
              <div className="w-full h-48 bg-slate-800 rounded-xl mb-4"></div>
              <div className="h-4 bg-slate-800 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-slate-800 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-slate-800 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800">
          <p className="text-slate-400">No active products match your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => onSelectProduct && onSelectProduct(product)}
              className="group bg-slate-900/90 hover:bg-slate-900 border border-slate-800/80 hover:border-brand-500/40 rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/10 cursor-pointer"
            >
              {/* Product Image Container with Zoom / Overlay */}
              <div className="relative w-full aspect-square bg-slate-950 rounded-xl overflow-hidden mb-4 border border-slate-800/50">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                    No image available
                  </div>
                )}

                {/* Stock Tag */}
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-semibold">
                    Only {product.stock} left
                  </span>
                )}
                {product.stock === 0 && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/30 text-red-300 text-[10px] font-semibold">
                    Out of stock
                  </span>
                )}

                {/* Quick details overlay button */}
                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 text-white text-xs font-medium border border-slate-700 shadow">
                    <Eye className="w-3.5 h-3.5 text-brand-400" />
                    <span>Quick View</span>
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-1 text-amber-400 mb-1">
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <Star className="w-3 h-3 fill-current" />
                    <span className="text-[10px] text-slate-400 ml-1">5.0</span>
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-white group-hover:text-brand-300 transition line-clamp-2 mb-1">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                    {product.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                  <div className="font-bold text-base sm:text-lg text-white">
                    {product.price_formatted}
                  </div>

                  <button
                    onClick={(e) => handleAddToCart(product, e)}
                    disabled={product.stock === 0}
                    className={`p-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center ${
                      addedId === product.id
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                        : product.stock === 0
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-brand-500 hover:bg-brand-600 text-white shadow-md shadow-brand-500/20 hover:scale-105 active:scale-95'
                    }`}
                    title={addedId === product.id ? 'Added!' : 'Add to cart'}
                  >
                    {addedId === product.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <ShoppingBag className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default FeaturedProducts;
