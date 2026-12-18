import React, { useState } from 'react';
import { BookOpen, Calendar, ArrowRight, X } from 'lucide-react';

export const LatestNews = ({ posts, loading }) => {
  const [selectedPost, setSelectedPost] = useState(null);

  return (
    <section id="news" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/80">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
        <div>
          <div className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
            Insights & Engineering
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Latest News & Stories
          </h2>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 animate-pulse">
              <div className="h-4 bg-slate-800 rounded w-1/3 mb-4"></div>
              <div className="h-6 bg-slate-800 rounded w-3/4 mb-3"></div>
              <div className="h-4 bg-slate-800 rounded w-full mb-2"></div>
              <div className="h-4 bg-slate-800 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
          <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-slate-400 text-sm">No published stories yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="group bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 cursor-pointer"
            >
              <div>
                <div className="flex items-center space-x-2 text-xs text-indigo-400 mb-3">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{post.published_at_formatted || 'Recently Published'}</span>
                </div>
                <h3 className="font-bold text-lg text-white group-hover:text-indigo-300 transition line-clamp-2 mb-2">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 mb-6">
                  {post.excerpt}
                </p>
              </div>

              <div className="flex items-center text-xs font-semibold text-brand-400 group-hover:text-brand-300">
                <span>Read Full Story</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Post Modal Preview */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-2xl w-full rounded-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 text-xs text-indigo-400 mb-3">
              <Calendar className="w-4 h-4" />
              <span>{selectedPost.published_at_formatted || 'Recent'}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
              {selectedPost.title}
            </h2>

            <div
              className="prose prose-invert prose-slate text-sm sm:text-base leading-relaxed text-slate-300 space-y-4"
              dangerouslySetInnerHTML={{ __html: selectedPost.content }}
            />

            <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedPost(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition"
              >
                Close Story
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default LatestNews;
