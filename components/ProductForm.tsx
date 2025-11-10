import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, StockMovement } from '../types';

interface ProductFormProps {
  productToEdit?: Product | null;
  onSave: (product: Omit<Product, 'id' | 'lastUpdated' | 'previousPrice'> & { id?: string }) => void;
  onCancel: () => void;
  existingCategories: string[];
  existingUnits: string[];
  movementHistory: StockMovement[];
}

const ProductForm: React.FC<ProductFormProps> = ({ productToEdit, onSave, onCancel, existingCategories, existingUnits, movementHistory }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [price, setPrice] = useState(0);
  const [unit, setUnit] = useState('');
  const [notes, setNotes] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name);
      setCategory(productToEdit.category);
      setQuantity(productToEdit.quantity);
      setPrice(productToEdit.price);
      setUnit(productToEdit.unit);
      setNotes(productToEdit.notes || '');
    } else {
      // Reset form for new product
      setName('');
      setCategory('');
      setQuantity(0);
      setPrice(0);
      setUnit('');
      setNotes('');
    }
    // Set focus on the first input field when the form appears.
    // A timeout helps ensure the element is focusable, especially with modal animations.
    const timer = setTimeout(() => {
      nameInputRef.current?.focus();
    }, 100); 

    return () => clearTimeout(timer); // Cleanup the timer on unmount or re-render
  }, [productToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !category || !unit) {
        alert("Nome, categoria e unidade são obrigatórios.");
        return;
    }
    if (quantity < 0) {
      alert("A quantidade não pode ser um número negativo.");
      return;
    }
    if (price <= 0) {
      alert("O preço de custo deve ser um número positivo.");
      return;
    }
    onSave({
      id: productToEdit?.id,
      name,
      category,
      quantity,
      price,
      unit,
      notes,
    });
  };
  
  const priceChangeInfo = useMemo(() => {
    if (!productToEdit || productToEdit.price === price) {
      return null;
    }

    const difference = price - productToEdit.price;
    const percentage = productToEdit.price > 0 ? (difference / productToEdit.price) * 100 : 0;
    
    const isIncrease = difference > 0;
    const formattedDifference = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(difference));

    const text = `${isIncrease ? 'Aumento' : 'Redução'} de ${formattedDifference} (${isIncrease ? '+' : ''}${percentage.toFixed(1)}%)`;
    const bgClass = isIncrease ? 'bg-yellow-100' : 'bg-green-100';
    const textClass = isIncrease ? 'text-yellow-800' : 'text-green-800';
    const icon = isIncrease ? (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-3.707-9.293l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 10.586V7a1 1 0 11-2 0v3.586L7.707 9.293a1 1 0 01-1.414-1.414z" clipRule="evenodd" />
      </svg>
    );

    return { text, bgClass, textClass, icon };

  }, [price, productToEdit]);

  const priceHistory = useMemo(() => {
    if (!productToEdit) {
      return [];
    }
    
    const purchaseMovements = movementHistory
      .filter(m => m.productId === productToEdit.id && m.type === 'compra')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
    if (purchaseMovements.length === 0) {
      return [];
    }

    const history: { date: string; price: number }[] = [];
    let lastPrice = -1;

    purchaseMovements.forEach(move => {
      if (move.priceAtTime !== lastPrice) {
        history.push({ date: move.date, price: move.priceAtTime });
        lastPrice = move.priceAtTime;
      }
    });

    return history.reverse();
  }, [productToEdit, movementHistory]);


  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nome do Item</label>
        <input
          type="text"
          id="name"
          ref={nameInputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
          required
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">Categoria</label>
            <input
            type="text"
            id="category"
            list="category-suggestions"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
            required
            />
            <datalist id="category-suggestions">
            {existingCategories.map(cat => <option key={cat} value={cat} />)}
            </datalist>
        </div>
        <div>
            <label htmlFor="unit" className="block text-sm font-medium text-gray-700">Unidade (kg, L, un)</label>
            <input
            type="text"
            id="unit"
            list="unit-suggestions"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
            required
            />
            <datalist id="unit-suggestions">
                {existingUnits.map(u => <option key={u} value={u} />)}
                <option value="kg" />
                <option value="g" />
                <option value="L" />
                <option value="ml" />
                <option value="un" />
            </datalist>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantidade</label>
          <input
            type="number"
            id="quantity"
            step="0.01"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(0, parseFloat(e.target.value) || 0))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700">Preço de Custo (R$)</label>
          <input
            type="number"
            id="price"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(Math.max(0, parseFloat(e.target.value) || 0))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
          />
          {priceChangeInfo && (
            <div className={`mt-2 p-2 rounded-md text-sm flex items-center font-medium ${priceChangeInfo.bgClass} ${priceChangeInfo.textClass}`}>
              {priceChangeInfo.icon}
              <span className="ml-2">{priceChangeInfo.text}</span>
            </div>
          )}
          {productToEdit && productToEdit.previousPrice !== undefined && (
            <div className="mt-2 p-2 bg-gray-50 rounded-md border border-gray-200">
                <p className="text-xs font-medium text-gray-500">Preço Anterior (Apenas consulta)</p>
                <p className="font-semibold text-gray-800 tracking-wide">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(productToEdit.previousPrice)}
                </p>
            </div>
          )}
        </div>
      </div>
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Observações (Opcional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
          placeholder="Ex: Preferir os mais maduros, verificar validade, etc."
        />
      </div>

      {productToEdit && priceHistory.length > 1 && (
        <div className="mt-4 pt-4 border-t">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Histórico de Preços</h4>
          <div className="max-h-32 overflow-y-auto space-y-2 pr-2 bg-gray-50 p-2 rounded-md border">
            {priceHistory.map((entry, index) => {
              const formattedPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(entry.price);
              const formattedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(entry.date));
              
              const previousEntry = priceHistory[index + 1];
              let changeIndicator = null;
              if (previousEntry) {
                if (entry.price > previousEntry.price) {
                  changeIndicator = <span className="text-red-500 ml-2" title="Aumento">▲</span>;
                } else if (entry.price < previousEntry.price) {
                  changeIndicator = <span className="text-green-500 ml-2" title="Redução">▼</span>;
                }
              }

              return (
                <div key={`${entry.date}-${entry.price}`} className="flex justify-between items-center text-sm text-gray-600">
                  <span>{formattedDate}</span>
                  <span className="font-semibold text-gray-800 flex items-center">
                    {formattedPrice}
                    {changeIndicator}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-200 text-gray-700 hover:bg-gray-300 font-bold py-2 px-4 rounded-lg transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="bg-brand-primary hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          Salvar
        </button>
      </div>
    </form>
  );
};

export default ProductForm;