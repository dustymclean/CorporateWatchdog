import React, { useState, useCallback } from 'react';
import { fetchControversies } from './services/geminiService';
import { SearchState } from './types';
import ReportDisplay from './components/ReportDisplay';
import { SearchIcon, ShieldAlertIcon, ArrowRightIcon } from './components/Icons';

const SUGGESTIONS = [
  "Nestlé",
  "BP",
  "Shein",
  "Monsanto (Bayer)",
  "Amazon",
  "Meta"
];

function App() {
  const [query, setQuery] = useState('');
  const [searchState, setSearchState] = useState<SearchState>({
    isLoading: false,
    error: null,
    data: null,
  });

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    setSearchState(prev => ({ ...prev, isLoading: true, error: null, data: null }));
    setQuery(searchQuery);

    try {
      const data = await fetchControversies(searchQuery);
      setSearchState({ isLoading: false, error: null, data });
    } catch (err: any) {
      setSearchState({ isLoading: false, error: err.message, data: null });
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Navigation / Header */}
      <nav className="bg-stone-900 text-white py-4 px-6 shadow-md z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 font-serif font-bold text-xl tracking-tight cursor-pointer"
            onClick={() => setSearchState({ isLoading: false, error: null, data: null })}
          >
            <ShieldAlertIcon className="w-6 h-6 text-red-500" />
            <span>Corporate<span className="text-red-500">Watchdog</span></span>
          </div>
          {searchState.data && (
            <button 
               onClick={() => setSearchState({ isLoading: false, error: null, data: null })}
               className="text-sm text-stone-400 hover:text-white transition-colors"
            >
              New Search
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col">
        {!searchState.data && !searchState.isLoading && (
          <div className="flex-grow flex flex-col items-center justify-center p-6 animate-fade-in">
             <div className="max-w-2xl w-full text-center mb-10">
                <h1 className="text-4xl md:text-6xl font-serif font-bold text-stone-900 mb-6">
                  What are they <span className="text-red-700 italic">hiding</span>?
                </h1>
                <p className="text-lg text-stone-600 mb-8 leading-relaxed">
                  Search for any global corporation to uncover public controversies, ethical violations, and hidden risks. 
                  Powered by AI and real-time web verification.
                </p>
                
                <form onSubmit={handleSubmit} className="relative max-w-xl mx-auto mb-12">
                  <div className="relative">
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Enter company name (e.g., Tesla, Zara)..."
                      className="w-full pl-12 pr-4 py-4 rounded-full border-2 border-stone-200 focus:border-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 text-lg transition-all shadow-sm"
                    />
                    <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 w-6 h-6" />
                    <button 
                      type="submit"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-stone-900 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                    >
                      <ArrowRightIcon className="w-5 h-5" />
                    </button>
                  </div>
                </form>

                <div className="text-left max-w-xl mx-auto">
                   <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">Notorious Examples</p>
                   <div className="flex flex-wrap gap-2">
                      {SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => handleSearch(suggestion)}
                          className="px-3 py-1.5 bg-white border border-stone-200 rounded-md text-stone-600 text-sm hover:border-red-400 hover:text-red-700 transition-all shadow-sm"
                        >
                          {suggestion}
                        </button>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        )}

        {searchState.isLoading && (
          <div className="flex-grow flex flex-col items-center justify-center p-6">
            <div className="w-16 h-16 border-4 border-stone-200 border-t-red-600 rounded-full animate-spin mb-6"></div>
            <h2 className="text-xl font-serif text-stone-800 animate-pulse">Investigating {query}...</h2>
            <p className="text-stone-500 mt-2">Scanning news outlets, legal filings, and public records.</p>
          </div>
        )}

        {searchState.error && (
          <div className="flex-grow flex items-center justify-center p-6">
            <div className="bg-red-50 border border-red-200 p-8 rounded-lg max-w-lg text-center">
              <ShieldAlertIcon className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-red-900 mb-2">Investigation Failed</h3>
              <p className="text-red-700 mb-6">{searchState.error}</p>
              <button 
                onClick={() => handleSearch(query)}
                className="px-4 py-2 bg-white border border-red-300 text-red-700 rounded-md hover:bg-red-50 transition-colors"
              >
                Retry Search
              </button>
            </div>
          </div>
        )}

        {searchState.data && !searchState.isLoading && (
          <ReportDisplay report={searchState.data} />
        )}
      </main>

      <footer className="bg-stone-900 text-stone-500 py-8 px-6 text-center border-t border-stone-800">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} Corporate Watchdog. Data provided by Google Gemini API.
        </p>
      </footer>
    </div>
  );
}

export default App;
