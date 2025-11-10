import React, { useState } from 'react';

interface CategoryManagerProps {
  categories: string[];
  onAdd: (name: string) => void;
  onUpdate: (oldName: string, newName: string) => boolean;
  onDelete: (name: string) => void;
  isCategoryInUse: (name: string) => boolean;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, onAdd, onUpdate, onDelete, isCategoryInUse }) => {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<{ oldName: string; newName: string } | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim() === '') {
      alert('O nome da categoria não pode estar vazio.');
      return;
    }
    onAdd(newCategoryName.trim());
    setNewCategoryName('');
  };

  const handleStartEdit = (category: string) => {
    setDeletingCategory(null);
    setEditingCategory({ oldName: category, newName: category });
    setEditError(null);
  };

  const handleCancelEdit = () => {
    setEditingCategory(null);
    setEditError(null);
  };

  const handleSaveEdit = () => {
    if (editingCategory) {
      if (editingCategory.newName.trim() === '') {
        setEditError('O nome da categoria não pode estar vazio.');
        return;
      }
      const success = onUpdate(editingCategory.oldName, editingCategory.newName.trim());
      if (success) {
        setEditingCategory(null);
        setEditError(null);
      } else {
        setEditError('Este nome de categoria já existe.');
      }
    }
  };

  const handleStartDelete = (category: string) => {
    setEditingCategory(null);
    setDeletingCategory(category);
  };
  
  const handleConfirmDelete = (category: string) => {
    onDelete(category);
    setDeletingCategory(null);
  };
  
  const handleCancelDelete = () => {
    setDeletingCategory(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-md font-semibold text-gray-800 mb-2">Adicionar Nova Categoria</h4>
        <form onSubmit={handleAdd} className="flex space-x-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Nome da categoria"
            className="flex-grow mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
          />
          <button
            type="submit"
            className="bg-brand-secondary hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            Adicionar
          </button>
        </form>
      </div>

      <div>
        <h4 className="text-md font-semibold text-gray-800 mb-2">Categorias Existentes</h4>
        <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
          {categories.length > 0 ? (
            categories.map((category) => (
              <div key={category} className="bg-gray-100 p-2 rounded-md transition-all">
                {editingCategory?.oldName === category ? (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={editingCategory.newName}
                        onChange={(e) => {
                           setEditingCategory({ ...editingCategory, newName: e.target.value });
                           if (editError) setEditError(null);
                        }}
                        className="flex-grow block w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                      />
                      <div className="flex space-x-2 flex-shrink-0">
                        <button onClick={handleSaveEdit} className="text-green-600 hover:text-green-800 font-medium text-sm">Salvar</button>
                        <button onClick={handleCancelEdit} className="text-gray-500 hover:text-gray-700 text-sm">Cancelar</button>
                      </div>
                    </div>
                    {editError && <p className="text-xs text-red-600 px-1">{editError}</p>}
                  </div>
                ) : deletingCategory === category ? (
                  <div>
                    <p className="text-sm text-gray-800">Tem certeza que deseja excluir "<strong>{category}</strong>"?</p>
                    {isCategoryInUse(category) ? (
                        <div className="mt-2 text-sm text-yellow-800 bg-yellow-100 p-2 rounded-md">
                            <p>Esta categoria está em uso e não pode ser excluída.</p>
                            <div className="flex justify-end mt-2">
                                <button onClick={handleCancelDelete} className="text-sm bg-gray-200 text-gray-700 hover:bg-gray-300 font-bold py-1 px-3 rounded-lg transition-colors">OK</button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex justify-end space-x-2 mt-2">
                            <button onClick={handleCancelDelete} className="text-sm bg-gray-200 text-gray-700 hover:bg-gray-300 font-bold py-1 px-3 rounded-lg transition-colors">Cancelar</button>
                            <button onClick={() => handleConfirmDelete(category)} className="text-sm bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-lg transition-colors">Excluir</button>
                        </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-800">{category}</span>
                    <div className="flex space-x-3">
                      <button onClick={() => handleStartEdit(category)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Editar</button>
                      <button onClick={() => handleStartDelete(category)} className="text-red-600 hover:text-red-800 text-sm font-medium">Excluir</button>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm py-4 text-center">Nenhuma categoria cadastrada.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;