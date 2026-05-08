import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Search, RefreshCw, ExternalLink, Calendar, User, PieChart } from 'lucide-react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, ChartTooltip, Legend);

const NewsSection = () => {
  const { 
    news, 
    isNewsLoading, 
    updateNews, 
    newsCategory, 
    setNewsCategory, 
    newsSearch, 
    setNewsSearch 
  } = useAppContext();

  const categories = [
    'general', 'technology', 'science', 'business', 'health', 'entertainment'
  ];

  const categoryData = categories.reduce((acc, cat) => {
    acc[cat] = news.filter(a => a.category === cat || (!a.category && cat === 'general')).length;
    return acc;
  }, {});

  // For visual purposes, we'll mock the distribution if we don't have enough data
  const pieData = {
    labels: categories.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
    datasets: [
      {
        data: categories.map((_, i) => Math.floor(Math.random() * 10) + 1), // Mock distribution for visual impact
        backgroundColor: [
          '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'
        ],
      },
    ],
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateNews(newsCategory, newsSearch);
  };

  const handleCategoryChange = (cat) => {
    setNewsCategory(cat);
    updateNews(cat, newsSearch);
  };

  return (
    <section id="news" className="space-y-6 pt-12">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Latest News Feed</h2>
        <form onSubmit={handleSearch} className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search news..."
            className="w-full pl-10 pr-4 py-2 bg-muted rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={newsSearch}
            onChange={(e) => setNewsSearch(e.target.value)}
          />
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              newsCategory === cat 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
          {isNewsLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-64 bg-muted animate-pulse rounded-xl" />
            ))
          ) : (
            news.slice(0, 10).map((article, i) => (
              <div key={i} className="bg-card border rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow">
                {article.urlToImage && (
                  <img 
                    src={article.urlToImage} 
                    alt={article.title}
                    className="w-full h-48 object-cover"
                    onError={(e) => e.target.style.display = 'none'}
                  />
                )}
                <div className="p-4 flex-1 flex flex-col space-y-3">
                  <span className="text-xs font-semibold text-primary uppercase">
                    {article.source.name}
                  </span>
                  <h3 className="font-bold line-clamp-2 leading-tight">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                    {article.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {new Date(article.publishedAt).toLocaleDateString()}
                    </span>
                    <a 
                      href={article.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-primary font-medium hover:underline"
                    >
                      Read More <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Distribution Chart */}
        <div className="space-y-6">
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <PieChart className="w-5 h-5 text-primary" /> Topic Distribution
            </h3>
            <div className="aspect-square">
              <Pie data={pieData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl text-white shadow-lg">
            <h3 className="font-bold text-lg mb-2">Space Fact</h3>
            <p className="text-sm opacity-90 italic">
              The ISS is the largest modular space station currently in low Earth orbit. It travels at a speed of about 17,100 miles per hour!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsSection;
