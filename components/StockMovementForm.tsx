import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';

interface StockMovementFormProps {
  product: Product;
  type: 'compra' | 'baixa';
  onSave: (productId: string, quantity: number, type: 'compra' | 'baixa', newPrice?: number) => void;
  onCancel: () => void;
}

const StockMovementForm: React.FC<StockMovementFormProps> = ({ product, type, onSave, onCancel }) => {
  const [quantity, setQuantity] = useState(0);
  const [newPrice, setNewPrice] = useState<number | undefined>(undefined);
  const quantityInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      quantityInputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      alert("A quantidade deve ser um número positivo.");
      return;
    }
    if (type === 'baixa' && quantity > product.quantity) {
      alert(`Não é possível dar baixa em ${quantity} ${product.unit}. Estoque atual: ${product.quantity} ${product.unit}.`);
      return;
    }
    onSave(product.id, quantity, type, newPrice);
  };

  const isCompra = type === 'compra';
  const buttonText = isCompra ? 'Adicionar ao Estoque' : 'Confirmar Baixa';
  const buttonClass = isCompra ? 'bg-green-600 hover:bg-green-700' : 'bg-yellow-600 hover:bg-yellow-700';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-sm text-gray-500">Item: <strong className="text-gray-800">{product.name}</strong></p>
        <p className="text-sm text-gray-500">Estoque Atual: <strong className="text-gray-800">{product.quantity} {product.unit}</strong></p>
      </div>
      <div>
        <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
          Quantidade a {isCompra ? 'Adicionar' : 'Retirar'}
        </label>
        <div className="mt-1 relative rounded-md shadow-sm">
          <input
            type="number"
            id="quantity"
            ref={quantityInputRef}
            step="0.01"
            min="0.01"
            value={quantity === 0 ? '' : quantity}
            onChange={(e) => setQuantity(Math.max(0, parseFloat(e.target.value) || 0))}
            className="block w-full pr-12 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
            required
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <span className="text-gray-500 sm:text-sm">{product.unit}</span>
          </div>
        </div>
      </div>
      {isCompra && (
        <div>
          <label htmlFor="newPrice" className="block text-sm font-medium text-gray-700">
            Novo Preço de Custo (Opcional)
          </label>
          <div className="mt-1 relative rounded-md shadow-sm">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">R$</span>
            </div>
            <input
              type="number"
              id="newPrice"
              step="0.01"
              min="0.01"
              placeholder={product.price.toString()}
              value={newPrice === undefined ? '' : newPrice}
              onChange={(e) => setNewPrice(e.target.value ? parseFloat(e.target.value) : undefined)}
              className="block w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
            />
          </div>
          <p className="mt-1 text-xs text-gray-500">Deixe em branco para manter o preço atual de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}.</p>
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
          className={`${buttonClass} text-white font-bold py-2 px-4 rounded-lg transition-colors`}
        >
          {buttonText}
        </button>
      </div>
    </form>
  );
};

export default StockMovementForm;
