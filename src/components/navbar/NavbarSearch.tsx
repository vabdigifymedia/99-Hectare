import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface NavbarSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  initialQuery?: string;
}

export const NavbarSearch: React.FC<NavbarSearchProps> = ({
  onSearch,
  placeholder = 'Search properties, locations...',
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex items-center w-48 xl:w-64 transition-all"
    >
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 pl-3.5 pr-8 text-xs bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-slate-900 placeholder:text-slate-400 border border-slate-200/80 focus:border-slate-400 focus:ring-1 focus:ring-slate-400 rounded-full transition-all outline-none"
      />
      {query ? (
        <button
          type="button"
          onClick={() => {
            setQuery('');
            onSearch('');
          }}
          className="absolute right-2.5 p-0.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        <button
          type="submit"
          className="absolute right-2.5 p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          title="Search"
        >
          <Search className="w-3.5 h-3.5" />
        </button>
      )}
    </form>
  );
};
