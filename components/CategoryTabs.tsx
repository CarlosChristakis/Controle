import React from 'react';

interface CategoryTabsProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <div className="mb-6">
      <div className="flex items-center border-b-2 border-gray-200">
        <div className="flex space-x-2 md:space-x-4 pb-2 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              className={`px-4 py-2 text-sm md:text-base font-semibold rounded-t-lg whitespace-nowrap transition-colors duration-200 ${
                selectedCategory === category
                  ? 'border-b-4 border-brand-primary text-brand-primary'
                  : 'text-gray-500 hover:text-brand-dark'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;