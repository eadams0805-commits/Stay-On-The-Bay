
import React, { useState } from 'react';
import { BlogPost } from '../types';
import { Reveal } from './ui/Reveal';

interface BlogListProps {
    posts: BlogPost[];
    isPreview?: boolean;
}

export const BlogList: React.FC<BlogListProps> = ({ posts, isPreview = false }) => {
    // If preview, only show published posts, max 3
    const displayPosts = isPreview 
        ? posts.filter(p => p.status === 'published').slice(0, 3) 
        : posts.filter(p => p.status === 'published');
    
    // For full view, we might want a modal or expanded view. 
    // For this simple CMS, we'll just expand in place or use a simple state.
    const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

    if (displayPosts.length === 0 && isPreview) return null;

    if (selectedPost) {
        return (
            <div className="min-h-screen bg-white py-20 px-4">
                <div className="max-w-3xl mx-auto">
                    <button onClick={() => setSelectedPost(null)} className="mb-6 text-brand-sky font-bold flex items-center gap-2 hover:underline">
                        <i className="fa-solid fa-arrow-left"></i> Back to Articles
                    </button>
                    <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-64 md:h-96 object-cover rounded-3xl mb-8 shadow-xl" />
                    <h1 className="font-serif text-4xl md:text-5xl font-bold text-slate-900 mb-4">{selectedPost.title}</h1>
                    <p className="text-slate-500 mb-8 flex items-center gap-2">
                        <i className="fa-regular fa-calendar"></i> {selectedPost.date}
                    </p>
                    <div className="prose prose-lg prose-slate max-w-none">
                        {/* Simple rendering of content (assuming safe for this demo) */}
                        <div dangerouslySetInnerHTML={{ __html: selectedPost.content.replace(/\n/g, '<br/>') }} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <section id="blog" className={`py-20 ${isPreview ? 'bg-slate-50' : 'bg-white'} scroll-mt-24`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Reveal>
                    <div className="flex justify-between items-end mb-12">
                        <div className="max-w-2xl">
                            <h2 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-3">{isPreview ? 'Latest News & Updates' : 'Our Blog'}</h2>
                            <p className="text-lg text-slate-700">Guides, updates, and stories from the Bay.</p>
                        </div>
                        {isPreview && (
                            <a href="#blog" className="hidden md:inline-flex items-center gap-2 font-bold text-brand-sky hover:underline">
                                View all posts <i className="fa-solid fa-arrow-right"></i>
                            </a>
                        )}
                    </div>
                </Reveal>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayPosts.map((post, idx) => (
                        <Reveal key={post.id} delay={idx * 100}>
                            <article 
                                onClick={() => setSelectedPost(post)}
                                className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition cursor-pointer group flex flex-col h-full"
                            >
                                <div className="h-48 overflow-hidden">
                                    <img 
                                        src={post.image} 
                                        alt={post.title} 
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                                    />
                                </div>
                                <div className="p-6 flex flex-col flex-grow">
                                    <p className="text-xs font-bold text-brand-sky mb-2">{post.date}</p>
                                    <h3 className="font-bold text-xl text-slate-900 mb-3 group-hover:text-brand-sky transition">{post.title}</h3>
                                    <p className="text-slate-600 text-sm mb-4 flex-grow line-clamp-3">{post.excerpt}</p>
                                    <span className="font-bold text-sm text-slate-900 underline decoration-slate-300 underline-offset-4 group-hover:decoration-brand-sky transition">Read Article</span>
                                </div>
                            </article>
                        </Reveal>
                    ))}
                </div>
                
                {isPreview && (
                    <div className="mt-8 text-center md:hidden">
                        <a href="#blog" className="inline-flex items-center gap-2 font-bold text-brand-sky hover:underline">
                            View all posts <i className="fa-solid fa-arrow-right"></i>
                        </a>
                    </div>
                )}
            </div>
        </section>
    );
};
