import React from 'react';
import { cn } from '../../utils/cn';

const CategoryFilters = ({ activeCategory, onCategoryChange, categories = [] }) => {
  return (
    <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar">
      {categories.map((category) => (
        <button
          key={category.name}
          onClick={() => onCategoryChange(category.name)}
          className={cn(
            "group relative whitespace-nowrap px-6 py-2.5 rounded-2xl text-sm font-medium transition-all duration-300 flex items-center gap-2",
            activeCategory === category.name
              ? "bg-primary text-white shadow-lg shadow-primary/20"
              : "bg-surface/50 border border-white/5 text-textSecondary hover:border-white/20 hover:text-white"
          )}
        >
          {category.name}
          <span className={cn(
            "px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-all",
            activeCategory === category.name
              ? "bg-white/20 text-white"
              : "bg-white/5 text-textSecondary group-hover:bg-white/10 group-hover:text-white"
          )}>
            {category.count}
          </span>
        </button>
      ))}
    </div>
  );
};

export default CategoryFilters;
