import React, { useState, useEffect } from 'react';
import { Input } from '../common/Input';
import './SearchBar.css';

export interface SearchBarProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
  debounceMs?: number;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = '🔍 Rechercher des templates...',
  value = '',
  onChange,
  onClear,
  debounceMs = 300,
  className = ''
}) => {
  const [searchValue, setSearchValue] = useState(value);

  useEffect(() => {
    setSearchValue(value);
  }, [value]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onChange?.(searchValue);
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [searchValue, onChange, debounceMs]);

  const handleChange = (newValue: string) => {
    setSearchValue(newValue);
  };

  const handleClear = () => {
    setSearchValue('');
    onChange?.('');
    onClear?.();
  };

  return (
    <div className={`search-bar ${className}`}>
      <div className="search-bar__input-wrapper">
        <Input
          type="text"
          placeholder={placeholder}
          value={searchValue}
          onChange={handleChange}
          icon="🔍"
          className="search-bar__input"
        />
        {searchValue && (
          <button
            className="search-bar__clear"
            onClick={handleClear}
            title="Effacer la recherche"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
