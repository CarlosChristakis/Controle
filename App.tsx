





import React, { useState, useMemo, useEffect } from 'react';
import Header from './components/Header';
import CategoryTabs from './components/CategoryTabs';
import ProductList from './components/ProductList';
import Modal from './components/Modal';
import ProductForm from './components/ProductForm';
import { Product, StockMovement, HistoricalValue } from './types';
import CategoryManager from './components/CategoryManager';
import Dashboard from './components/Dashboard';
import StockMovementForm from './components/StockMovementForm';
import StockReport from './components/StockReport';

// Mock initial data
const initialProducts: Product[] = [
  { id: '1', name: 'Tomate', quantity: 50, unit: 'kg', category: 'Hortifruti', price: 5.50, previousPrice: 5.25, lastUpdated: new Date('2023-10-26T10:00:00Z').toISOString(), notes: 'Preferir os mais maduros para molho.' },
  { id: '2', name: 'Alface Crespa', quantity: 30, unit: 'un', category: 'Hortifruti', price: 2.50, lastUpdated: new Date('2023-10-26T10:00:00Z').toISOString() },
  { id: '3', name: 'Batata', quantity: 100, unit: 'kg', category: 'Hortifruti', price: 4.20, previousPrice: 4.30, lastUpdated: new Date('2023-10-25T14:30:00Z').toISOString() },
  { id: '4', name: 'Picanha', quantity: 25, unit: 'kg', category: 'Açougue', price: 79.90, previousPrice: 82.50, lastUpdated: new Date('2023-10-24T09:00:00Z').toISOString(), notes: 'Peças de 1kg a 1.2kg' },
  { id: '5', name: 'Linguiça Toscana', quantity: 40, unit: 'kg', category: 'Açougue', price: 25.00, lastUpdated: new Date('2023-10-24T09:00:00Z').toISOString() },
  { id: '6', name: 'Queijo Mussarela', quantity: 15, unit: 'kg', category: 'Frios e Laticínios', price: 45.00, previousPrice: 44.50, lastUpdated: new Date('2023-10-26T11:00:00Z').toISOString() },
  { id: '7', name: 'Refrigerante Cola', quantity: 120, unit: 'un', category: 'Bebidas', price: 8.00, lastUpdated: new Date('2023-10-23T18:00:00Z').toISOString() },
  { id: '8', name: 'Água Mineral com Gás', quantity: 80, unit: 'un', category: 'Bebidas', price: 3.50, lastUpdated: new Date('2023-10-23T18:00:00Z').toISOString() },
  { id: '9', name: 'Farinha de Trigo', quantity: 8, unit: 'kg', category: 'Mercearia', price: 6.00, lastUpdated: new Date('2023-10-22T12:00:00Z').toISOString() },
  { id: '10', name: 'Óleo de Soja', quantity: 22, unit: 'L', category: 'Mercearia', price: 9.50, previousPrice: 9.80, lastUpdated: new Date('2023-10-22T12:00:00Z').toISOString() },
];

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [movementHistory, setMovementHistory] = useState<StockMovement[]>([]);
  const [historicalData, setHistoricalData] = useState<HistoricalValue[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [movementState, setMovementState] = useState<{
    isOpen: boolean;
    product: Product | null;
    type: 'compra' | 'baixa' | null;
  }>({ isOpen: false, product: null, type: null });

  // Load state from localStorage on initial render
  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem('stock_products');
      const storedCategories = localStorage.getItem('stock_categories');
      const storedHistory = localStorage.getItem('stock_movementHistory');
      const storedHistoricalData = localStorage.getItem('stock_historicalData');

      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        setProducts(initialProducts); // Load mock data if nothing is stored
      }
      
      if (storedCategories) {
        setCategories(JSON.parse(storedCategories));
      } else {
        setCategories([...new Set(initialProducts.map(p => p.category))].sort());
      }

      if (storedHistory) {
        setMovementHistory(JSON.parse(storedHistory));
      }

      if(storedHistoricalData){
        setHistoricalData(JSON.parse(storedHistoricalData));
      }

    // FIX: Explicitly type the error in the catch block to avoid potential parsing issues with some TypeScript configurations.
    } catch (error: any) {
      console.error("Failed to parse from localStorage", error);
      // Fallback to initial data if localStorage is corrupt
      setProducts(initialProducts);
      setCategories([...new Set(initialProducts.map(p => p.category))].sort());
      setMovementHistory([]);
      setHistoricalData([]);
    }
  }, []);

  // Save products to localStorage and update historical data
  useEffect(() => {
    // Avoid recording an empty initial state or running on first render before products are loaded
    if (products.length === 0) {
        localStorage.setItem('stock_products', JSON.stringify([]));
        return;
    }
    
    localStorage.setItem('stock_products', JSON.stringify(products));

    // FIX: Ensure product values are treated as numbers for correct calculation.
    const currentValue = products.reduce((acc, product) => acc + (Number(product.price || 0) * Number(product.quantity || 0)), 0);

    setHistoricalData(prev => {
        const todayISO = new Date().toISOString();
        const lastEntry = prev.length > 0 ? prev[prev.length - 1] : null;

        // Check if the last entry is from the same day
        const lastEntryDate = lastEntry ? new Date(lastEntry.date).toISOString().split('T')[0] : null;
        const todayDate = todayISO.split('T')[0];

        if (lastEntryDate === todayDate) {
            // Last entry is from today, update it with the latest value
            const updatedHistory = [...prev];
            updatedHistory[updatedHistory.length - 1] = { date: todayISO, value: currentValue };
            return updatedHistory;
        } else {
            // Last entry is from a different day, add a new one
            return [...prev, { date: todayISO, value: currentValue }];
        }
    });
  }, [products]);

  // Save categories to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('stock_categories', JSON.stringify(categories));
  }, [categories]);
  
  // Save movement history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('stock_movementHistory', JSON.stringify(movementHistory));
  }, [movementHistory]);

  // Save historical data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('stock_historicalData', JSON.stringify(historicalData));
  }, [historicalData]);


  const categoriesWithTodos = useMemo(() => {
    return ['Todos', ...categories];
  }, [categories]);

  const existingUnits = useMemo(() => {
    return [...new Set(products.map(p => p.unit))].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'Todos') {
      return products;
    }
    return products.filter(p => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const summaryData = useMemo(() => {
    // FIX: Ensure product values are treated as numbers to prevent type errors and incorrect calculations.
    const totalValue = products.reduce((acc, product) => acc + (Number(product.price || 0) * Number(product.quantity || 0)), 0);
    // FIX: Ensure product.quantity is treated as a number to prevent string concatenation. This was causing the reported error.
    const totalItems = products.reduce((acc, product) => acc + Number(product.quantity || 0), 0);
    const productTypes = products.length;
    return { totalValue, totalItems, productTypes };
  }, [products]);

  const stockValueByCategory = useMemo(() => {
    const valueMap = products.reduce((acc, product) => {
        // FIX: Ensure product values are treated as numbers for correct calculation.
        const categoryValue = Number(product.price || 0) * Number(product.quantity || 0);
        acc[product.category] = (acc[product.category] || 0) + categoryValue;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(valueMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
  }, [products]);


  const handleOpenAddModal = () => {
    setProductToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setProductToEdit(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setProductToEdit(null);
  };

  const handleSaveProduct = (productData: Omit<Product, 'id' | 'lastUpdated' | 'previousPrice'> & { id?: string }) => {
    if (!categories.includes(productData.category)) {
      setCategories(prev => [...prev, productData.category].sort());
    }
  
    if (productData.id) { // Editing existing product
      setProducts(products.map(p => {
        if (p.id === productData.id) {
          const isPriceChanged = p.price !== productData.price;
          return {
            ...p,
            ...productData,
            previousPrice: isPriceChanged ? p.price : p.previousPrice,
            lastUpdated: new Date().toISOString(),
          };
        }
        return p;
      }));
    } else { // Adding new product
      const newProduct: Product = {
        ...productData,
        id: new Date().getTime().toString(), // simple unique id
        lastUpdated: new Date().toISOString(),
      };
      setProducts([...products, newProduct]);
    }
    handleCloseModal();
  };

  const handleDeleteProduct = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
        setProductToDelete(product);
    }
  };

  const handleConfirmDelete = () => {
    if (productToDelete) {
        setProducts(products.filter(p => p.id !== productToDelete.id));
        setProductToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setProductToDelete(null);
  };

  const handleAddCategory = (name: string) => {
    if (categories.some(c => c.toLowerCase() === name.toLowerCase())) {
      alert(`A categoria "${name}" já existe.`);
      return;
    }
    setCategories(prev => [...prev, name].sort());
  };

  const handleUpdateCategory = (oldName: string, newName: string): boolean => {
    if (categories.some(c => c.toLowerCase() === newName.toLowerCase() && c.toLowerCase() !== oldName.toLowerCase())) {
        return false;
    }
    setProducts(prevProducts => prevProducts.map(p => 
      p.category === oldName ? { ...p, category: newName } : p
    ));
    setCategories(prev => prev.map(c => c === oldName ? newName : c).sort());
    if (selectedCategory === oldName) {
      setSelectedCategory(newName);
    }
    return true;
  };

  const handleDeleteCategory = (name: string) => {
    const isCatInUse = products.some(p => p.category === name);
    if (isCatInUse) {
      return;
    }
    setCategories(prev => prev.filter(c => c !== name));
    if (selectedCategory === name) {
        setSelectedCategory('Todos');
    }
  };
  
  const isCategoryInUse = (name: string) => products.some(p => p.category === name);

  const handleOpenMovementModal = (product: Product, type: 'compra' | 'baixa') => {
    setMovementState({ isOpen: true, product, type });
  };

  const handleCloseMovementModal = () => {
      setMovementState({ isOpen: false, product: null, type: null });
  };

  const handleSaveStockMovement = (productId: string, movementQuantity: number, type: 'compra' | 'baixa', newPrice?: number) => {
      let updatedProduct: Product | undefined;
      setProducts(products.map(p => {
          if (p.id === productId) {
              // FIX: Ensure p.quantity is treated as a number before performing arithmetic operations to prevent string concatenation on 'compra'.
              const newQuantity = type === 'compra'
                  ? Number(p.quantity || 0) + movementQuantity
                  : Math.max(0, Number(p.quantity || 0) - movementQuantity);

              const hasNewPrice = type === 'compra' && newPrice !== undefined && newPrice > 0 && newPrice !== p.price;
              
              updatedProduct = {
                  ...p,
                  quantity: newQuantity,
                  price: hasNewPrice ? newPrice : p.price,
                  previousPrice: hasNewPrice ? p.price : p.previousPrice,
                  lastUpdated: new Date().toISOString(),
              };
              return updatedProduct;
          }
          return p;
      }));

      if (updatedProduct) {
        const newMovement: StockMovement = {
          id: new Date().getTime().toString(),
          productId: updatedProduct.id,
          productName: updatedProduct.name,
          type: type,
          quantity: movementQuantity,
          unit: updatedProduct.unit,
          priceAtTime: type === 'compra' && newPrice ? newPrice : updatedProduct.price,
          date: new Date().toISOString(),
        };
        setMovementHistory(prev => [...prev, newMovement]);
      }
      handleCloseMovementModal();
  };
  
  const handleOpenReportModal = () => setIsReportModalOpen(true);
  const handleCloseReportModal = () => setIsReportModalOpen(false);
  const handleOpenCategoryModal = () => setIsCategoryModalOpen(true);


  return (
    <div className="bg-gray-100 min-h-screen">
      <Header 
        onAddProduct={handleOpenAddModal} 
        onOpenReport={handleOpenReportModal} 
        onManageCategories={handleOpenCategoryModal}
      />
      <main className="container mx-auto p-4 md:p-8">
        <Dashboard 
          summaryData={summaryData}
          historicalData={historicalData}
          stockValueByCategory={stockValueByCategory}
        />
        <CategoryTabs 
          categories={categoriesWithTodos} 
          selectedCategory={selectedCategory} 
          onSelectCategory={setSelectedCategory} 
        />
        <ProductList 
          products={filteredProducts} 
          onEdit={handleOpenEditModal} 
          onDelete={handleDeleteProduct}
          onStockMovement={handleOpenMovementModal}
        />
      </main>
      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={productToEdit ? 'Editar Item' : 'Adicionar Novo Item'}
      >
        <ProductForm 
          productToEdit={productToEdit}
          onSave={handleSaveProduct}
          onCancel={handleCloseModal}
          existingCategories={categories}
          existingUnits={existingUnits}
          movementHistory={movementHistory}
        />
      </Modal>
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title="Gerenciar Categorias"
      >
        <CategoryManager
          categories={categories}
          onAdd={handleAddCategory}
          onUpdate={handleUpdateCategory}
          onDelete={handleDeleteCategory}
          isCategoryInUse={isCategoryInUse}
        />
      </Modal>
      <Modal
        isOpen={productToDelete !== null}
        onClose={handleCancelDelete}
        title="Confirmar Exclusão"
      >
        {productToDelete && (
          <div>
            <p className="text-gray-700 mb-6">
              Tem certeza que deseja excluir o item <strong className="font-semibold text-brand-dark">{productToDelete.name}</strong>? Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancelDelete}
                className="bg-gray-200 text-gray-700 hover:bg-gray-300 font-bold py-2 px-4 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        )}
      </Modal>
      <Modal
          isOpen={movementState.isOpen}
          onClose={handleCloseMovementModal}
          title={movementState.type === 'compra' ? `Registrar Compra: ${movementState.product?.name}` : `Registrar Baixa: ${movementState.product?.name}`}
      >
          {movementState.product && movementState.type && (
              <StockMovementForm
                  product={movementState.product}
                  type={movementState.type}
                  onSave={handleSaveStockMovement}
                  onCancel={handleCloseMovementModal}
              />
          )}
      </Modal>
      <Modal
        isOpen={isReportModalOpen}
        onClose={handleCloseReportModal}
        title="Relatório de Movimentação Diária"
      >
        <StockReport movementHistory={movementHistory} />
      </Modal>
    </div>
  );
};

export default App;