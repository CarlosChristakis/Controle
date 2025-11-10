import React, { useState, useMemo } from 'react';
import { StockMovement } from '../types';

interface StockReportProps {
  movementHistory: StockMovement[];
}

// Helper to get today's date as a 'YYYY-MM-DD' string in the user's local timezone.
const getTodayString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const todayWithOffset = new Date(today.getTime() - (offset*60*1000));
    return todayWithOffset.toISOString().split('T')[0];
};

// A type for the accumulator in the reduce function below.
type GroupedProductData = {
    productName: string;
    unit: string;
    entradas: number;
    saidas: number;
    movements: StockMovement[];
};

const StockReport: React.FC<StockReportProps> = ({ movementHistory }) => {
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [selectedMonth, setSelectedMonth] = useState<string>(getTodayString().slice(0, 7)); // YYYY-MM
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const calculateReportData = (startDate: Date, endDate: Date) => {
    const movementsInRange = movementHistory.filter(movement => {
      const movementDate = new Date(movement.date);
      return movementDate >= startDate && movementDate <= endDate;
    });

    if (movementsInRange.length === 0) {
      return null;
    }

    const summary = { totalCost: 0, itemsAdded: 0, itemsRemoved: 0 };
    const groupedByProduct = movementsInRange.reduce((acc, move) => {
      let group = acc.get(move.productId);
      if (!group) {
        group = {
          productName: move.productName,
          unit: move.unit,
          entradas: 0,
          saidas: 0,
          movements: [],
        };
        acc.set(move.productId, group);
      }

      group.movements.push(move);
      if (move.type === 'compra') {
        group.entradas += move.quantity;
        summary.itemsAdded += move.quantity;
        summary.totalCost += move.quantity * move.priceAtTime;
      } else {
        group.saidas += move.quantity;
        summary.itemsRemoved += move.quantity;
      }
      return acc;
    }, new Map<string, GroupedProductData>());

    groupedByProduct.forEach(group => {
        group.movements.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });

    const details = Array.from(groupedByProduct.entries()).map(([productId, data]) => ({ productId, ...data }));
    return { summary, details };
  };

  const dailyReport = useMemo(() => {
    const parts = selectedDate.split('-').map(part => parseInt(part, 10));
    const startOfDay = new Date(parts[0], parts[1] - 1, parts[2]);
    const endOfDay = new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999);
    return calculateReportData(startOfDay, endOfDay);
  }, [selectedDate, movementHistory]);

  const monthlyReport = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(part => parseInt(part, 10));
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);
    return calculateReportData(startOfMonth, endOfMonth);
  }, [selectedMonth, movementHistory]);

  const activeReport = viewMode === 'daily' ? dailyReport : monthlyReport;
  
  const handleDateChange = (daysToAdd: number) => {
    const currentDate = new Date(selectedDate);
    currentDate.setDate(currentDate.getDate() + daysToAdd);
    setSelectedDate(currentDate.toISOString().split('T')[0]);
  };
  
  const handleMonthChange = (monthsToAdd: number) => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const currentDate = new Date(year, month - 1, 1);
    currentDate.setMonth(currentDate.getMonth() + monthsToAdd);
    const newYear = currentDate.getFullYear();
    const newMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
    setSelectedMonth(`${newYear}-${newMonth}`);
  };

  const toggleRow = (productId: string) => {
    setExpandedRows(prev => {
        const newSet = new Set(prev);
        if (newSet.has(productId)) {
            newSet.delete(productId);
        } else {
            newSet.add(productId);
        }
        return newSet;
    });
  };

  const handleExportCSV = () => {
    if (!activeReport) return;
    const formatCell = (cellData: any): string => {
        const cell = String(cellData ?? '');
        if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
            return `"${cell.replace(/"/g, '""')}"`;
        }
        return cell;
    };
    const headers = ['Produto', 'Tipo', 'Quantidade', 'Unidade', 'Preço Unitário (R$)', 'Custo Total (R$)', 'Data', 'Hora'];
    const rows = activeReport.details.flatMap(item => 
        item.movements.map(move => [
            move.productName,
            move.type === 'compra' ? 'Compra' : 'Baixa',
            move.quantity,
            move.unit,
            move.type === 'compra' ? move.priceAtTime.toFixed(2) : '0.00',
            move.type === 'compra' ? (move.priceAtTime * move.quantity).toFixed(2) : '0.00',
            new Date(move.date).toLocaleDateString('pt-BR'),
            new Date(move.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        ])
    );
    const csvContent = [headers.map(formatCell).join(','), ...rows.map(row => row.map(formatCell).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileNameDate = viewMode === 'daily' ? selectedDate : selectedMonth;
    link.setAttribute('download', `relatorio_estoque_${fileNameDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const formattedDateForDisplay = useMemo(() => {
    if (viewMode === 'daily') {
        const date = new Date(selectedDate);
        return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(date);
    } else {
        const [year, month] = selectedMonth.split('-').map(Number);
        const date = new Date(year, month - 1, 1);
        return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(date);
    }
  }, [viewMode, selectedDate, selectedMonth]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex space-x-1 rounded-lg bg-gray-200 p-1 self-start">
          <button
            onClick={() => setViewMode('daily')}
            className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${viewMode === 'daily' ? 'bg-white text-brand-primary shadow' : 'text-gray-600 hover:bg-gray-300'}`}
          >
            Diário
          </button>
          <button
            onClick={() => setViewMode('monthly')}
            className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${viewMode === 'monthly' ? 'bg-white text-brand-primary shadow' : 'text-gray-600 hover:bg-gray-300'}`}
          >
            Mensal
          </button>
        </div>
        <div className="flex items-center space-x-2">
            {viewMode === 'daily' ? (
                <>
                    <button type="button" onClick={() => handleDateChange(-1)} className="p-2 bg-gray-200 text-gray-600 hover:bg-gray-300 rounded-md transition-colors" title="Dia anterior"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg></button>
                    <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm" />
                    <button type="button" onClick={() => handleDateChange(1)} className="p-2 bg-gray-200 text-gray-600 hover:bg-gray-300 rounded-md transition-colors" title="Próximo dia"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg></button>
                </>
            ) : (
                 <>
                    <button type="button" onClick={() => handleMonthChange(-1)} className="p-2 bg-gray-200 text-gray-600 hover:bg-gray-300 rounded-md transition-colors" title="Mês anterior"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg></button>
                    <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-secondary focus:border-brand-secondary sm:text-sm" />
                    <button type="button" onClick={() => handleMonthChange(1)} className="p-2 bg-gray-200 text-gray-600 hover:bg-gray-300 rounded-md transition-colors" title="Próximo mês"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg></button>
                </>
            )}
           <button type="button" onClick={handleExportCSV} disabled={!activeReport} className="p-2 bg-gray-200 text-gray-600 hover:bg-gray-300 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="Exportar para CSV">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
          </button>
        </div>
      </div>
      <h3 className="text-center font-semibold text-gray-700 text-lg">{formattedDateForDisplay}</h3>

      {!activeReport ? (
        <div className="text-center py-10 px-4 bg-gray-50 rounded-lg">
           <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.122 2.122l7.81-7.81" />
           </svg>
          <h3 className="mt-2 text-md font-medium text-gray-800">Nenhuma movimentação</h3>
          <p className="mt-1 text-sm text-gray-500">Não há registros de entrada ou saída para este período.</p>
        </div>
      ) : (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="bg-green-100 p-3 rounded-lg text-center"><p className="text-sm font-semibold text-green-800">Custo das Compras</p><p className="text-xl font-bold text-green-900">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(activeReport.summary.totalCost)}</p></div>
            <div className="bg-blue-100 p-3 rounded-lg text-center"><p className="text-sm font-semibold text-blue-800">Itens Adicionados</p><p className="text-xl font-bold text-blue-900">{activeReport.summary.itemsAdded.toLocaleString('pt-BR')}</p></div>
            <div className="bg-yellow-100 p-3 rounded-lg text-center"><p className="text-sm font-semibold text-yellow-800">Itens Baixados</p><p className="text-xl font-bold text-yellow-900">{activeReport.summary.itemsRemoved.toLocaleString('pt-BR')}</p></div>
          </div>
          <div className="max-h-80 overflow-y-auto border rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                    <tr>
                        <th scope="col" className="w-10"></th>
                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entradas</th>
                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saídas</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {activeReport.details.map(item => {
                        const isExpanded = expandedRows.has(item.productId);
                        return (
                            <React.Fragment key={item.productId}>
                                <tr onClick={() => toggleRow(item.productId)} className="cursor-pointer hover:bg-gray-50">
                                    <td className="pl-3 py-2"><svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg></td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{item.productName}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-green-600 font-semibold">{item.entradas > 0 ? `${item.entradas.toLocaleString('pt-BR')} ${item.unit}` : '-'}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-yellow-600 font-semibold">{item.saidas > 0 ? `${item.saidas.toLocaleString('pt-BR')} ${item.unit}` : '-'}</td>
                                </tr>
                                {isExpanded && (
                                    <tr className="bg-gray-50"><td colSpan={4} className="p-0"><div className="p-3">
                                        <table className="min-w-full">
                                            <thead><tr className="border-b border-gray-200"><th className="py-1 text-left text-xs font-medium text-gray-500">Hora</th><th className="py-1 text-left text-xs font-medium text-gray-500">Tipo</th><th className="py-1 text-left text-xs font-medium text-gray-500">Qtd.</th><th className="py-1 text-left text-xs font-medium text-gray-500">Preço (Un)</th></tr></thead>
                                            <tbody>{item.movements.map(move => (<tr key={move.id} className="text-xs"><td className="py-1 text-gray-600">{new Date(move.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</td><td className={`py-1 font-semibold ${move.type === 'compra' ? 'text-blue-600' : 'text-orange-600'}`}>{move.type === 'compra' ? 'Compra' : 'Baixa'}</td><td className="py-1 text-gray-800">{move.quantity} {move.unit}</td><td className="py-1 text-gray-600">{move.type === 'compra' ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(move.priceAtTime) : '-'}</td></tr>))}</tbody>
                                        </table>
                                    </div></td></tr>
                                )}
                            </React.Fragment>
                        );
                    })}
                </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockReport;
