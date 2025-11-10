import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product } from '../types';

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
  onStockMovement: (product: Product, type: 'compra' | 'baixa') => void;
}

const LowStockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-red-500 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.242-1.21 2.878 0l5.482 10.478c.636 1.21-.242 2.77-1.636 2.77H4.411c-1.394 0-2.272-1.56-1.636-2.77l5.482-10.478zM10 12a1 1 0 110-2 1 1 0 010 2zm0-4a1 1 0 01-1-1V5a1 1 0 112 0v2a1 1 0 01-1 1z" clipRule="evenodd" />
    </svg>
);

const PriceChangeIcon = () => (
    <div className="relative group flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.242-1.21 2.878 0l5.482 10.478c.636 1.21-.242 2.77-1.636 2.77H4.411c-1.394 0-2.272-1.56-1.636-2.77l5.482-10.478zM10 12a1 1 0 110-2 1 1 0 010 2zm0-4a1 1 0 01-1-1V5a1 1 0 112 0v2a1 1 0 01-1 1z" clipRule="evenodd" />
        </svg>
        <div className="absolute bottom-full left-1/2 z-10 mb-2 w-max -translate-x-1/2 rounded-md bg-gray-800 px-2 py-1 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none">
            Preço foi alterado
        </div>
    </div>
);


const ProductItem: React.FC<{ product: Product, onEdit: (product: Product) => void, onDelete: (productId: string) => void, onStockMovement: (product: Product, type: 'compra' | 'baixa') => void }> = ({ product, onEdit, onDelete, onStockMovement }) => {
  const isLowStock = product.quantity < 10;
  const hasPriceChanged = product.previousPrice !== undefined && product.previousPrice !== product.price;
  const quantityColor = isLowStock ? 'text-red-500' : product.quantity < 25 ? 'text-yellow-600' : 'text-green-600';
  const formattedPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price);
  const formattedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(product.lastUpdated));

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden bg-white p-4 rounded-lg shadow-md mb-4 border border-gray-200">
        <div className="flex justify-between items-start">
            <h3 className="font-bold text-lg text-brand-dark flex items-center space-x-1.5">
                <span>{product.name}</span>
                {hasPriceChanged && <PriceChangeIcon />}
            </h3>
            <div className="flex space-x-1">
                <button onClick={() => onStockMovement(product, 'compra')} className="text-green-600 hover:text-green-800 p-1 rounded-full hover:bg-green-100 transition-colors" title="Registrar Compra" aria-label={`Registrar compra para ${product.name}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>
                </button>
                <button onClick={() => onStockMovement(product, 'baixa')} className="text-yellow-600 hover:text-yellow-800 p-1 rounded-full hover:bg-yellow-100 transition-colors" title="Registrar Baixa" aria-label={`Registrar baixa para ${product.name}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
                </button>
                <button onClick={() => onEdit(product)} className="text-blue-600 hover:text-blue-800 p-1 rounded-full hover:bg-blue-100 transition-colors" aria-label={`Editar ${product.name}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                </button>
                <button onClick={() => onDelete(product.id)} className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-100 transition-colors" aria-label={`Excluir ${product.name}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
                </button>
            </div>
        </div>
        <p className="text-sm text-gray-500 bg-gray-100 inline-block px-2 py-1 rounded-full my-2">{product.category}</p>
        <div className="grid grid-cols-2 gap-2 text-sm mt-2">
            <div><strong>Preço Custo:</strong> {formattedPrice}</div>
            <div>
                <strong className="mr-1">Qtd:</strong>
                <span className={`font-bold ${quantityColor} inline-flex items-center`}>
                    {isLowStock && <LowStockIcon />}
                    {product.quantity} {product.unit}
                </span>
            </div>
        </div>
        {product.notes && (
            <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-600">
                    <strong className="font-semibold text-gray-800">Obs:</strong> {product.notes}
                </p>
            </div>
        )}
        <div className="text-xs text-gray-400 mt-3 text-right">Atualizado: {formattedDate}</div>
      </div>
    
      {/* Desktop Table Row */}
      <tr className="hidden md:table-row hover:bg-gray-50 border-b">
        <td className="px-5 py-4 whitespace-nowrap">
            <div className="flex items-center space-x-2">
                <div>
                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                    {product.notes && <div className="text-xs text-gray-500 max-w-xs truncate" title={product.notes}>{product.notes}</div>}
                </div>
                {hasPriceChanged && <PriceChangeIcon />}
            </div>
        </td>
        <td className="px-5 py-4 whitespace-nowrap">
            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">{product.category}</span>
        </td>
        <td className="px-5 py-4 whitespace-nowrap">
            <div className={`text-sm font-bold ${quantityColor} inline-flex items-center`}>
                {isLowStock && <LowStockIcon />}
                {product.quantity} <span className="text-xs text-gray-500 font-normal ml-1.5">{product.unit}</span>
            </div>
        </td>
        <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-700">{formattedPrice}</td>
        <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">{formattedDate}</td>
        <td className="px-5 py-4 whitespace-nowrap text-right text-sm font-medium">
          <div className="flex items-center justify-end space-x-4">
              <button onClick={() => onStockMovement(product, 'compra')} className="text-green-600 hover:text-green-900 transition-colors">Adicionar</button>
              <button onClick={() => onStockMovement(product, 'baixa')} className="text-yellow-600 hover:text-yellow-900 transition-colors">Baixar</button>
              <button onClick={() => onEdit(product)} className="text-blue-600 hover:text-blue-900 transition-colors">Editar</button>
              <button onClick={() => onDelete(product.id)} className="text-red-600 hover:text-red-900 transition-colors">Excluir</button>
          </div>
        </td>
      </tr>
    </>
  );
};

const ProductList: React.FC<ProductListProps> = ({ products, onEdit, onDelete, onStockMovement }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [toastItems, setToastItems] = useState<Product[]>([]);
  const [isToastVisible, setIsToastVisible] = useState(false);
  const alertedItemsRef = useRef(new Set<string>());

  const filteredProducts = useMemo(() => {
    let tempProducts = products;

    if (showLowStockOnly) {
      tempProducts = tempProducts.filter(p => p.quantity < 10);
    }

    if (searchTerm.trim() !== '') {
      tempProducts = tempProducts.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return tempProducts;
  }, [products, searchTerm, showLowStockOnly]);

  useEffect(() => {
    // Check all products in the current category for low stock, not just filtered results.
    const newLowStockItems = products.filter(
      p => p.quantity < 10 && !alertedItemsRef.current.has(p.id)
    );

    if (newLowStockItems.length > 0) {
      setToastItems(currentToastItems => {
        const currentToastIds = new Set(currentToastItems.map(item => item.id));
        const itemsToAdd = newLowStockItems.filter(item => !currentToastIds.has(item.id));
        return [...currentToastItems, ...itemsToAdd];
      });
      setIsToastVisible(true);
      newLowStockItems.forEach(p => alertedItemsRef.current.add(p.id));
    }
  }, [products]);

  const handleDismissToastItem = (productId: string) => {
    // Add to ref to ensure it's not re-added in this session
    alertedItemsRef.current.add(productId);
    
    setToastItems(prevItems => {
      const newItems = prevItems.filter(item => item.id !== productId);
      if (newItems.length === 0) {
        setIsToastVisible(false);
      }
      return newItems;
    });
  };

  const LowStockToast = () => {
    if (!isToastVisible || toastItems.length === 0) return null;

    return (
        <>
            <div className="fixed bottom-4 right-4 z-50 w-full max-w-md bg-white rounded-lg shadow-2xl pointer-events-auto ring-1 ring-black ring-opacity-5 transform transition-all duration-300 ease-in-out animate-toast-enter">
                <div className="p-4 border-l-4 border-yellow-400">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.257 3.099c.636-1.21 2.242-1.21 2.878 0l5.482 10.478c.636 1.21-.242 2.77-1.636 2.77H4.411c-1.394 0-2.272-1.56-1.636-2.77l5.482-10.478zM10 12a1 1 0 110-2 1 1 0 010 2zm0-4a1 1 0 01-1-1V5a1 1 0 112 0v2a1 1 0 01-1 1z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3 w-0 flex-1">
                            <p className="text-md font-semibold text-gray-900">
                                Alerta de Estoque Baixo
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                                Os seguintes itens precisam de atenção:
                            </p>
                            <ul className="mt-2 text-sm text-gray-700 list-disc list-inside space-y-1">
                               {toastItems.map(item => (
                                   <li key={item.id} className="flex justify-between items-center group">
                                       <span>
                                         <span className="font-semibold text-brand-dark">{item.name}</span>: Restam <span className="font-bold text-red-600">{item.quantity} {item.unit}</span>.
                                       </span>
                                       <button
                                          type="button"
                                          onClick={() => handleDismissToastItem(item.id)}
                                          className="ml-2 text-xs text-gray-400 hover:text-gray-700 font-semibold px-2 py-1 rounded hover:bg-gray-100 transition-opacity opacity-0 group-hover:opacity-100 focus:opacity-100"
                                          aria-label={`Dispensar alerta para ${item.name}`}
                                          title="Não alertar sobre este item novamente nesta sessão"
                                       >
                                          Dispensar
                                       </button>
                                   </li>
                               ))}
                            </ul>
                        </div>
                        <div className="ml-4 flex-shrink-0 flex">
                            <button
                                type="button"
                                onClick={() => setIsToastVisible(false)}
                                className="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-600 p-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary"
                                aria-label="Fechar notificação"
                            >
                                <span className="sr-only">Fechar</span>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes toast-enter {
                    from { opacity: 0; transform: translateY(20px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-toast-enter { animation: toast-enter 0.3s ease-out forwards; }
            `}</style>
        </>
    );
};

  const lowStockFilterButton = (
    <div className="mb-4">
      <button
        onClick={() => setShowLowStockOnly(!showLowStockOnly)}
        aria-pressed={showLowStockOnly}
        className={`flex items-center space-x-2 px-3 py-2 text-sm font-semibold rounded-lg transition-colors border ${
            showLowStockOnly
            ? 'bg-red-100 text-red-800 border-red-300 shadow-sm'
            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
        }`}
      >
        <LowStockIcon />
        <span>{showLowStockOnly ? 'Mostrando Apenas Estoque Baixo' : 'Filtrar por Estoque Baixo'}</span>
      </button>
    </div>
  );

  const searchBar = (
    <div className="mb-6">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar item pelo nome..."
          className="block w-full bg-white pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 text-gray-900 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
        />
      </div>
    </div>
  );

  if (products.length === 0 && searchTerm.trim() === '') {
    return (
      <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-gray-900">Nenhum item encontrado</h3>
        <p className="mt-1 text-sm text-gray-500">
          Não há itens nesta categoria. Tente selecionar outra ou adicione um novo item.
        </p>
      </div>
    );
  }

  const getEmptyResultMessage = () => {
    if (showLowStockOnly && searchTerm) {
        return `Sua busca por "${searchTerm}" não encontrou itens com estoque baixo.`;
    }
    if (showLowStockOnly) {
        return "Não há itens com estoque baixo nesta categoria.";
    }
    return `Sua busca por "${searchTerm}" não encontrou nenhum item.`;
  }

  return (
    <>
      {lowStockFilterButton}
      {searchBar}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white rounded-lg shadow-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900">Nenhum resultado</h3>
          <p className="mt-1 text-sm text-gray-500">{getEmptyResultMessage()}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Mobile view needs no table wrapper */}
          <div className="md:hidden p-2 bg-gray-50">
            {filteredProducts.map((product) => (
              <ProductItem key={product.id} product={product} onEdit={onEdit} onDelete={onDelete} onStockMovement={onStockMovement} />
            ))}
          </div>
    
          {/* Desktop table */}
          <div className="hidden md:block">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome do Item</th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantidade / Un.</th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preço de Custo</th>
                  <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Atualização</th>
                  <th scope="col" className="relative px-5 py-3"><span className="sr-only">Ações</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.map((product) => (
                  <ProductItem key={product.id} product={product} onEdit={onEdit} onDelete={onDelete} onStockMovement={onStockMovement} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <LowStockToast />
    </>
  );
};

export default ProductList;