import React from 'react';
import { Select, SelectOption } from '../common/Select';
import './FilterControls.css';

export interface FilterState {
  category: string;
  onlyFavorites: boolean;
}

export interface FilterControlsProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  categoryOptions?: SelectOption[];
  className?: string;
}

const DEFAULT_CATEGORY_OPTIONS: SelectOption[] = [
  { value: '', label: 'Toutes les catégories' },
  { value: 'web', label: 'Web API' },
  { value: 'console', label: 'Console' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'mobile', label: 'Mobile' }
];

export const FilterControls: React.FC<FilterControlsProps> = ({
  filters,
  onFiltersChange,
  categoryOptions = DEFAULT_CATEGORY_OPTIONS,
  className = ''
}) => {
  const handleCategoryChange = (category: string) => {
    onFiltersChange({
      ...filters,
      category
    });
  };

  const handleFavoritesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      onlyFavorites: e.target.checked
    });
  };

  return (
    <div className={`filter-controls ${className}`}>
      <div className="filter-controls__category">
        <Select
          options={categoryOptions}
          value={filters.category}
          onChange={handleCategoryChange}
          placeholder="Toutes les catégories"
        />
      </div>
      
      <div className="filter-controls__favorites">
        <label className="filter-controls__checkbox">
          <input
            type="checkbox"
            checked={filters.onlyFavorites}
            onChange={handleFavoritesChange}
          />
          <span className="filter-controls__checkbox-text">
            Favoris uniquement
          </span>
        </label>
      </div>
    </div>
  );
};
