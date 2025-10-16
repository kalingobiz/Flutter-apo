import React from 'react';
import { Tag, Filter } from 'lucide-react';
import './CategoryFilter.css';

const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
  return (
    <div className="category-filter">
      <Filter size={16} />
      <select
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="category-select"
      >
        <option value="">All Categories</option>
        {categories.map(category => (
          <option key={category.id} value={category.id}>
            {category.name} ({category.task_count || 0})
          </option>
        ))}
      </select>
    </div>
  );
};

export default CategoryFilter;