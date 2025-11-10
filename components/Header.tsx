import React from 'react';

interface HeaderProps {
  onAddProduct: () => void;
  onOpenReport: () => void;
  onManageCategories: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAddProduct, onOpenReport, onManageCategories }) => {
  return (
    <header className="bg-brand-primary shadow-md">
      <div className="container mx-auto px-4 py-4 md:px-8 flex justify-between items-center">
        <div className="flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h.64C20.45 21 22 19.45 22 17.54V11.12C22 8.97 20.17 7.2 18 7.2h-1.32c-.93 0-1.8.46-2.37 1.25L12 11.25l-2.31-2.78A3.75 3.75 0 0 0 7.32 7.2H6C3.83 7.2 2 8.97 2 11.12v6.42C2 19.45 3.55 21 5.36 21h1.79m10.85 0c.41-.42.8-1.03.8-1.72v-5.58c0-.69-.39-1.3-.8-1.72m-10.85 0c-.41-.42-.8-1.03-.8-1.72v-5.58c0-.69.39-1.3.8-1.72" />
            </svg>
            <h1 className="text-xl md:text-2xl font-bold text-white">
                Estoque do Restaurante
            </h1>
        </div>
        <div className="flex items-center space-x-2">
            <button
              onClick={onOpenReport}
              className="bg-brand-dark hover:bg-opacity-80 text-white font-bold p-2.5 rounded-lg transition-transform transform hover:scale-105"
              title="Visualizar Relatório"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
            </button>
            <button
              onClick={onManageCategories}
              className="bg-brand-dark hover:bg-opacity-80 text-white font-bold p-2.5 rounded-lg transition-transform transform hover:scale-105"
              title="Gerenciar Categorias"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A1 1 0 012 10V5a1 1 0 011-1h5a1 1 0 01.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
            </button>
            <button
              onClick={onAddProduct}
              className="bg-brand-secondary hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-lg flex items-center space-x-2 transition-transform transform hover:scale-105"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              <span className="hidden md:inline">Adicionar Item</span>
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;