"use client";
import React, { useState } from 'react';

interface SearchBarProps {
  onSearch: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All'); 

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  
    onSearch(query.trim()); 
  };

  const categories = ['All', 'Electronics', 'Fashion', 'Home & Kitchen'];

  return (
  
    <form className="d-flex w-100" onSubmit={handleSubmit} style={{maxWidth: '800px'}}>
      <div className="input-group shadow-sm rounded-pill overflow-hidden border"> 
        
       
        <button 
          className="btn btn-outline-secondary dropdown-toggle" 
          type="button" 
          data-bs-toggle="dropdown" 
          aria-expanded="false"
        >
          {selectedCategory}
        </button>
        <ul className="dropdown-menu">
          {categories.map(cat => (
            <li key={cat}>
              <a 
                className={`dropdown-item ${selectedCategory === cat ? 'active' : ''}`} 
                href="#"
                onClick={(e) => { e.preventDefault(); setSelectedCategory(cat); }}
              >
                {cat}
              </a>
            </li>
          ))}
        </ul>

       
        <input
          className="form-control border-0" 
          type="search"
          placeholder="Search products across 4 stores..."
          aria-label="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        
       
        <button 
          className="btn btn-primary" 
          type="submit"
        >
          <i className="bi bi-search"></i> Search 
        </button>
      </div>
    </form>
  );
};

export default SearchBar;