import React from 'react';
import { HistoricalValue } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface SummaryData {
    totalValue: number;
    totalItems: number;
    productTypes: number;
}

interface DashboardProps {
  summaryData: SummaryData;
  historicalData: HistoricalValue[];
  stockValueByCategory: { name: string, value: number }[];
}

const Dashboard: React.FC<DashboardProps> = ({ summaryData, historicalData, stockValueByCategory }) => {

  const formattedChartData = historicalData.map(item => ({
      ...item,
      // Format date for display on the X-axis
      date: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(new Date(item.date)),
  })).slice(-30); // Show last 30 data points for clarity

  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md mb-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-brand-light p-5 rounded-lg flex items-center shadow-sm">
          <div className="p-3 bg-brand-primary rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-brand-dark">Valor Total do Estoque</p>
            <p className="text-2xl font-bold text-brand-primary">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summaryData.totalValue)}
            </p>
          </div>
        </div>
        <div className="bg-gray-100 p-5 rounded-lg flex items-center shadow-sm">
          <div className="p-3 bg-gray-500 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-700">Itens Totais no Estoque</p>
            <p className="text-2xl font-bold text-gray-800">
              {summaryData.totalItems.toLocaleString('pt-BR')}
            </p>
          </div>
        </div>
        <div className="bg-purple-100 p-5 rounded-lg flex items-center shadow-sm">
          <div className="p-3 bg-purple-600 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-purple-800">Tipos de Produto</p>
            <p className="text-2xl font-bold text-purple-900">
              {summaryData.productTypes}
            </p>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="mt-8 grid grid-cols-1 xl:grid-cols-2 gap-8">
        {historicalData.length > 1 && (
            <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Evolução do Valor do Estoque</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                    <LineChart
                        data={formattedChartData}
                        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="date" stroke="#6b7280" />
                        <YAxis
                        stroke="#6b7280"
                        tickFormatter={(value) =>
                            new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                            notation: 'compact',
                            compactDisplay: 'short'
                            }).format(value)
                        }
                        domain={['dataMin - 1000', 'dataMax + 1000']}
                        />
                        <Tooltip
                        formatter={(value: number) => [
                            new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                            }).format(value),
                            "Valor Total"
                        ]}
                        contentStyle={{
                            borderRadius: '0.5rem',
                            borderColor: '#d1d5db',
                        }}
                        labelStyle={{ fontWeight: 'bold' }}
                        />
                        <Legend formatter={() => "Valor do Estoque"} />
                        <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#1e40af"
                        strokeWidth={2}
                        activeDot={{ r: 8 }}
                        dot={{ r: 4, fill: '#1e40af' }}
                        />
                    </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        )}

        {stockValueByCategory.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Valor por Categoria</h3>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart
                  data={stockValueByCategory}
                  margin={{ top: 5, right: 20, left: 10, bottom: 70 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis dataKey="name" stroke="#6b7280" angle={-45} textAnchor="end" interval={0} tick={{ fontSize: 12 }} />
                  <YAxis
                    stroke="#6b7280"
                    tickFormatter={(value) =>
                      new Intl.NumberFormat('pt-BR', {
                        notation: 'compact',
                        compactDisplay: 'short'
                      }).format(value)
                    }
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      }).format(value),
                      "Valor Total"
                    ]}
                    contentStyle={{
                      borderRadius: '0.5rem',
                      borderColor: '#d1d5db',
                    }}
                    labelStyle={{ fontWeight: 'bold' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" name="Valor do Estoque" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;