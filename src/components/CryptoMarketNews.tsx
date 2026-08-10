import React, { useState, useEffect, useMemo } from 'react';
import {
  Newspaper,
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
  RefreshCw,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Sparkles,
  Clock,
  Zap,
  ChevronRight,
  X,
  Share2,
  Check,
  Flame,
  Globe,
  Tag,
} from 'lucide-react';

export interface CryptoNewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'BTC/ETH' | 'REGULATORY' | 'ETF' | 'ECOSYSTEM' | 'DEFI' | 'MACRO';
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  source: string;
  sourceUrl?: string;
  publishedAt: string;
  readTime: string;
  coins: string[];
  keyTakeaways?: string[];
}

interface CryptoMarketNewsProps {
  onSelectCoin?: (symbol: string) => void;
}

export const CryptoMarketNews: React.FC<CryptoMarketNewsProps> = ({ onSelectCoin }) => {
  const [news, setNews] = useState<CryptoNewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedNews, setSelectedNews] = useState<CryptoNewsItem | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('zeikron_saved_news');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState<boolean>(false);
  const [aiSummary, setAiSummary] = useState<{ summary: string; bulletPoints: string[] } | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Fetch news headlines from server API
  const fetchNews = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      if (data.success && Array.isArray(data.news)) {
        setNews(data.news);
      }
    } catch (err) {
      console.error('Failed to load market news:', err);
    } finally {
      setLoading(false);
      setTimeout(() => setRefreshing(false), 600);
    }
  };

  // Fetch AI synthesis overview
  const fetchAiSummary = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch('/api/news/ai-summary', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setAiSummary({
          summary: data.summary,
          bulletPoints: data.bulletPoints || [],
        });
      }
    } catch (err) {
      console.error('Failed to load AI summary:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    fetchNews();
    fetchAiSummary();
  }, []);

  // Save bookmarks to localStorage
  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('zeikron_saved_news', JSON.stringify(updated));
      return updated;
    });
  };

  // Filtered news items calculation
  const filteredNews = useMemo(() => {
    return news.filter((item) => {
      if (showOnlyBookmarks && !bookmarkedIds.includes(item.id)) {
        return false;
      }

      if (activeCategory !== 'ALL' && item.category !== activeCategory) {
        return false;
      }

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesSummary = item.summary.toLowerCase().includes(q);
        const matchesSource = item.source.toLowerCase().includes(q);
        const matchesCoin = item.coins.some((c) => c.toLowerCase().includes(q));

        return matchesTitle || matchesSummary || matchesSource || matchesCoin;
      }

      return true;
    });
  }, [news, activeCategory, searchTerm, showOnlyBookmarks, bookmarkedIds]);

  const handleShareArticle = (item: CryptoNewsItem) => {
    navigator.clipboard.writeText(`${item.title} - ${item.sourceUrl || window.location.href}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const renderSentimentBadge = (sentiment: CryptoNewsItem['sentiment']) => {
    switch (sentiment) {
      case 'BULLISH':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#0ECB81]/15 text-[#0ECB81] border border-[#0ECB81]/30">
            <TrendingUp className="w-3 h-3" />
            <span>Bullish</span>
          </span>
        );
      case 'BEARISH':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F6465D]/15 text-[#F6465D] border border-[#F6465D]/30">
            <TrendingDown className="w-3 h-3" />
            <span>Bearish</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-500/15 text-gray-400 border border-gray-500/30">
            <Minus className="w-3 h-3" />
            <span>Neutral</span>
          </span>
        );
    }
  };

  const renderImpactBadge = (impact: CryptoNewsItem['impact']) => {
    switch (impact) {
      case 'HIGH':
        return (
          <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-amber-400 font-mono">
            <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span>High Impact</span>
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center space-x-1 text-[10px] text-cyan-400 font-mono">
            <Zap className="w-3 h-3 text-cyan-400" />
            <span>Med Impact</span>
          </span>
        );
      default:
        return (
          <span className="text-[10px] text-[#848E9C] font-mono">
            Standard
          </span>
        );
    }
  };

  const getRelativeTime = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${Math.max(1, mins)}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="p-5 rounded-xl bg-[#181A20] border border-[#2B2F36] shadow-xl space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2B2F36] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Newspaper className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Crypto Market News</h3>
              <span className="px-2 py-0.2 rounded-full text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold">
                Live Feed
              </span>
            </div>
            <p className="text-[10px] text-[#848E9C]">Real-time market insights, regulatory updates & ecosystem alerts</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* AI Synthesis Modal Toggle */}
          <button
            onClick={() => setShowAiModal(true)}
            className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:to-purple-500/30 border border-cyan-500/30 text-cyan-300 transition-all flex items-center space-x-1.5 text-xs font-mono"
            title="View AI Market Sentiment Synthesis"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="hidden md:inline font-bold">AI Market Brief</span>
          </button>

          {/* Bookmarks Toggle */}
          <button
            onClick={() => setShowOnlyBookmarks((prev) => !prev)}
            className={`p-1.5 rounded-lg border transition-all flex items-center space-x-1 text-xs font-mono ${
              showOnlyBookmarks
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-bold'
                : 'bg-[#0B0E11] text-[#848E9C] border-[#2B2F36] hover:text-white'
            }`}
            title="Toggle Bookmarked Articles"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">Saved ({bookmarkedIds.length})</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={fetchNews}
            disabled={refreshing}
            className="p-1.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white hover:bg-[#2B2F36] transition-all disabled:opacity-50"
            title="Refresh Feed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Category Filter Pills & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none font-mono text-[11px]">
          {[
            { id: 'ALL', label: 'All News' },
            { id: 'ECOSYSTEM', label: 'Zeikron Ecosystem' },
            { id: 'ETF', label: 'ETFs' },
            { id: 'REGULATORY', label: 'Regulatory' },
            { id: 'BTC/ETH', label: 'BTC & ETH' },
            { id: 'DEFI', label: 'DeFi / L2' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-2.5 py-1 rounded-md transition-all whitespace-nowrap border ${
                activeCategory === cat.id
                  ? 'bg-cyan-500 text-black border-cyan-400 font-bold'
                  : 'bg-[#0B0E11] text-[#848E9C] border-[#2B2F36] hover:text-white hover:border-[#3b404b]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-[#848E9C] absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder="Search headline..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-2.5 py-1 rounded-md bg-[#0B0E11] border border-[#2B2F36] text-xs font-mono text-white placeholder-[#848E9C] focus:outline-none focus:border-cyan-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2 top-2 text-[#848E9C] hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* News List Grid */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-[#848E9C] font-mono space-y-2">
            <RefreshCw className="w-6 h-6 mx-auto animate-spin text-cyan-400" />
            <p className="text-xs">Syncing latest crypto headlines...</p>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="p-8 text-center bg-[#0B0E11] rounded-lg border border-[#2B2F36] space-y-2">
            <Newspaper className="w-8 h-8 mx-auto text-[#848E9C]" />
            <p className="text-xs font-bold text-white font-mono">No matching news found</p>
            <p className="text-[10px] text-[#848E9C]">
              {showOnlyBookmarks
                ? 'You have not saved any news articles yet.'
                : 'Try broadening your search term or selecting another category filter.'}
            </p>
          </div>
        ) : (
          filteredNews.map((item) => {
            const isBookmarked = bookmarkedIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => setSelectedNews(item)}
                className="p-3.5 rounded-lg bg-[#0B0E11] border border-[#2B2F36] hover:border-cyan-500/40 hover:bg-[#12161c] transition-all cursor-pointer group space-y-2"
              >
                {/* Meta Row */}
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center space-x-2">
                    {renderSentimentBadge(item.sentiment)}
                    <span className="text-[#848E9C] bg-[#181A20] px-1.5 py-0.5 rounded border border-[#2B2F36]">
                      {item.category}
                    </span>
                    {renderImpactBadge(item.impact)}
                  </div>

                  <div className="flex items-center space-x-2 text-[#848E9C]">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-[#848E9C]" />
                      <span>{getRelativeTime(item.publishedAt)}</span>
                    </span>
                    <span>•</span>
                    <span>{item.readTime}</span>
                    <button
                      onClick={(e) => toggleBookmark(item.id, e)}
                      className="p-1 text-[#848E9C] hover:text-amber-400 transition-colors"
                      title={isBookmarked ? 'Remove Bookmark' : 'Save Article'}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Title */}
                <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-400 transition-colors line-clamp-2 leading-snug">
                  {item.title}
                </h4>

                {/* Summary snippet */}
                <p className="text-[11px] text-[#848E9C] line-clamp-2 leading-relaxed">
                  {item.summary}
                </p>

                {/* Footer Tag Row */}
                <div className="flex items-center justify-between pt-1 text-[10px] font-mono border-t border-[#2B2F36]/50">
                  <div className="flex items-center space-x-1.5">
                    <Globe className="w-3 h-3 text-[#848E9C]" />
                    <span className="text-[#848E9C] font-semibold">{item.source}</span>
                  </div>

                  {/* Coin Badges */}
                  <div className="flex items-center space-x-1">
                    {item.coins.map((coin) => (
                      <span
                        key={coin}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectCoin) onSelectCoin(coin);
                        }}
                        className="px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors font-bold text-[9px]"
                      >
                        ${coin}
                      </span>
                    ))}
                    <ChevronRight className="w-3.5 h-3.5 text-[#848E9C] group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Article Detail Modal Drawer */}
      {selectedNews && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-lg w-full space-y-4 relative shadow-2xl font-sans max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedNews(null)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg bg-[#0B0E11] border border-[#2B2F36]"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header badges */}
            <div className="flex items-center space-x-2 text-xs font-mono">
              {renderSentimentBadge(selectedNews.sentiment)}
              <span className="text-[#848E9C] bg-[#0B0E11] px-2 py-0.5 rounded border border-[#2B2F36]">
                {selectedNews.category}
              </span>
              {renderImpactBadge(selectedNews.impact)}
            </div>

            {/* Title */}
            <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
              {selectedNews.title}
            </h3>

            {/* Source & Timestamp */}
            <div className="flex items-center justify-between text-xs font-mono text-[#848E9C] border-b border-[#2B2F36] pb-3">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-white">{selectedNews.source}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>{new Date(selectedNews.publishedAt).toLocaleString()}</span>
                <span>•</span>
                <span>{selectedNews.readTime}</span>
              </div>
            </div>

            {/* Body Summary */}
            <div className="space-y-2 text-xs text-gray-300 leading-relaxed bg-[#0B0E11] p-4 rounded-lg border border-[#2B2F36]">
              <h5 className="text-[10px] font-bold uppercase tracking-wider text-[#848E9C] font-mono">
                Executive Overview
              </h5>
              <p className="text-sm text-white font-medium">{selectedNews.summary}</p>
            </div>

            {/* Key Takeaways if available */}
            {selectedNews.keyTakeaways && selectedNews.keyTakeaways.length > 0 && (
              <div className="space-y-2 bg-cyan-500/5 p-4 rounded-lg border border-cyan-500/20 text-xs font-mono">
                <h5 className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Key Market Takeaways</span>
                </h5>
                <ul className="space-y-1.5 list-disc list-inside text-gray-200">
                  {selectedNews.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Related Tokens */}
            <div className="flex items-center space-x-2 text-xs font-mono pt-1">
              <span className="text-[#848E9C]">Impacted Tokens:</span>
              <div className="flex items-center space-x-1.5">
                {selectedNews.coins.map((coin) => (
                  <span key={coin} className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20">
                    ${coin}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#2B2F36]">
              <button
                onClick={() => handleShareArticle(selectedNews)}
                className="px-3 py-2 rounded bg-[#0B0E11] border border-[#2B2F36] text-[#848E9C] hover:text-white transition-all flex items-center space-x-1.5 text-xs font-mono"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#0ECB81]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied Link!' : 'Share'}</span>
              </button>

              {selectedNews.sourceUrl && (
                <a
                  href={selectedNews.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs uppercase tracking-wider flex items-center space-x-2 transition-colors font-mono"
                >
                  <span>Read Full Article</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Market Brief Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-[#181A20] border border-[#2B2F36] rounded-xl p-6 max-w-lg w-full space-y-4 relative shadow-2xl font-sans">
            <button
              onClick={() => setShowAiModal(false)}
              className="absolute top-4 right-4 text-[#848E9C] hover:text-white p-1 rounded-lg bg-[#0B0E11] border border-[#2B2F36]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2.5 border-b border-[#2B2F36] pb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-500 flex items-center justify-center text-black">
                <Sparkles className="w-4 h-4 fill-black" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Market Intelligence Brief</h3>
                <p className="text-[10px] text-[#848E9C] font-mono">Synthesized live via Google Gemini model</p>
              </div>
            </div>

            {loadingAi ? (
              <div className="p-8 text-center text-[#848E9C] font-mono space-y-2">
                <RefreshCw className="w-6 h-6 mx-auto animate-spin text-cyan-400" />
                <p className="text-xs">Analyzing real-time market news sentiment...</p>
              </div>
            ) : aiSummary ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-[#0B0E11] border border-[#2B2F36] text-xs text-white leading-relaxed font-mono">
                  {aiSummary.summary}
                </div>

                {aiSummary.bulletPoints && aiSummary.bulletPoints.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider font-mono">
                      Strategic Drivers
                    </h5>
                    <ul className="space-y-2 font-mono text-xs text-gray-300">
                      {aiSummary.bulletPoints.map((pt, i) => (
                        <li key={i} className="flex items-start space-x-2 bg-[#0B0E11] p-2.5 rounded border border-[#2B2F36]">
                          <Zap className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}

            <button
              onClick={() => setShowAiModal(false)}
              className="w-full py-2.5 rounded bg-[#2B2F36] hover:bg-[#3b404b] text-white font-bold text-xs uppercase tracking-wider font-mono transition-colors"
            >
              Close Intelligence Brief
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
