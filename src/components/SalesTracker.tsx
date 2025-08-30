import React, { useState, useEffect } from 'react';
import { Calculator, TrendingUp, DollarSign, CreditCard, Receipt, Calendar, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

interface DailySales {
  cashSales: number;
  cardSales: number;
  expenses: number;
}

interface WeekData {
  [key: string]: DailySales;
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function SalesTracker() {
  const [currentWeek, setCurrentWeek] = useState<string>(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1);
    return monday.toISOString().split('T')[0];
  });

  const [weekData, setWeekData] = useState<WeekData>(() => {
    const saved = localStorage.getItem(`sales-data-${currentWeek}`);
    return saved ? JSON.parse(saved) : {};
  });

  const [activeDay, setActiveDay] = useState<string>('');

  useEffect(() => {
    const saved = localStorage.getItem(`sales-data-${currentWeek}`);
    setWeekData(saved ? JSON.parse(saved) : {});
  }, [currentWeek]);

  useEffect(() => {
    localStorage.setItem(`sales-data-${currentWeek}`, JSON.stringify(weekData));
  }, [weekData, currentWeek]);

  const updateDayData = (day: string, field: keyof DailySales, value: number) => {
    setWeekData(prev => ({
      ...prev,
      [day]: {
        cashSales: prev[day]?.cashSales || 0,
        cardSales: prev[day]?.cardSales || 0,
        expenses: prev[day]?.expenses || 0,
        [field]: value
      }
    }));
  };

  const clearDayData = (day: string) => {
    setWeekData(prev => {
      const newData = { ...prev };
      delete newData[day];
      return newData;
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const currentDate = new Date(currentWeek);
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newDate.toISOString().split('T')[0]);
    setActiveDay('');
  };

  const getWeekRange = () => {
    const startDate = new Date(currentWeek);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    
    return `${startDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - ${endDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  };

  const calculateTotals = () => {
    const totals = DAYS_OF_WEEK.reduce(
      (acc, day) => {
        const dayData = weekData[day] || { cashSales: 0, cardSales: 0, expenses: 0 };
        acc.cashSales += dayData.cashSales;
        acc.cardSales += dayData.cardSales;
        acc.expenses += dayData.expenses;
        return acc;
      },
      { cashSales: 0, cardSales: 0, expenses: 0 }
    );

    const totalSales = totals.cashSales + totals.cardSales;
    const profit = totalSales - totals.expenses;

    return { ...totals, totalSales, profit };
  };

  const totals = calculateTotals();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-xl">
                <Calculator className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Weekly Sales Tracker</h1>
                <p className="text-gray-600">Track your takeaway's daily performance</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateWeek('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg">
                <Calendar className="w-4 h-4 text-gray-600" />
                <span className="font-medium text-gray-800">{getWeekRange()}</span>
              </div>
              <button
                onClick={() => navigateWeek('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Weekly Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <DollarSign className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="text-sm text-blue-600 font-medium">Cash Sales</p>
                  <p className="text-2xl font-bold text-blue-800">£{totals.cashSales.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <CreditCard className="w-6 h-6 text-purple-600" />
                <div>
                  <p className="text-sm text-purple-600 font-medium">Card Sales</p>
                  <p className="text-2xl font-bold text-purple-800">£{totals.cardSales.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className="bg-red-50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <Receipt className="w-6 h-6 text-red-600" />
                <div>
                  <p className="text-sm text-red-600 font-medium">Total Expenses</p>
                  <p className="text-2xl font-bold text-red-800">£{totals.expenses.toFixed(2)}</p>
                </div>
              </div>
            </div>
            <div className={`${totals.profit >= 0 ? 'bg-green-50' : 'bg-red-50'} rounded-xl p-4`}>
              <div className="flex items-center gap-3">
                <TrendingUp className={`w-6 h-6 ${totals.profit >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                <div>
                  <p className={`text-sm font-medium ${totals.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    Weekly {totals.profit >= 0 ? 'Profit' : 'Loss'}
                  </p>
                  <p className={`text-2xl font-bold ${totals.profit >= 0 ? 'text-green-800' : 'text-red-800'}`}>
                    £{Math.abs(totals.profit).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Entries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {DAYS_OF_WEEK.map((day) => {
            const dayData = weekData[day] || { cashSales: 0, cardSales: 0, expenses: 0 };
            const dailyTotal = dayData.cashSales + dayData.cardSales;
            const dailyProfit = dailyTotal - dayData.expenses;
            const isExpanded = activeDay === day;

            return (
              <div
                key={day}
                className={`bg-white rounded-xl shadow-lg transition-all duration-300 ${
                  isExpanded ? 'ring-2 ring-green-200 scale-105' : 'hover:shadow-xl'
                }`}
              >
                <div
                  className="p-6 cursor-pointer"
                  onClick={() => setActiveDay(isExpanded ? '' : day)}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-gray-800">{day}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        clearDayData(day);
                      }}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Clear day data"
                    >
                      <RotateCcw className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>

                  {isExpanded ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cash Sales (£)
                        </label>
                        <input
                          type="number"
                          value={dayData.cashSales || ''}
                          onChange={(e) => updateDayData(day, 'cashSales', parseFloat(e.target.value) || 0)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Card Sales (£)
                        </label>
                        <input
                          type="number"
                          value={dayData.cardSales || ''}
                          onChange={(e) => updateDayData(day, 'cardSales', parseFloat(e.target.value) || 0)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expenses (£)
                        </label>
                        <input
                          type="number"
                          value={dayData.expenses || ''}
                          onChange={(e) => updateDayData(day, 'expenses', parseFloat(e.target.value) || 0)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Total Sales</span>
                        <span className="font-semibold text-gray-800">£{dailyTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Expenses</span>
                        <span className="font-semibold text-gray-800">£{dayData.expenses.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="text-sm font-medium text-gray-700">Profit</span>
                        <span className={`font-bold ${dailyProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          £{dailyProfit.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Total Sales Summary */}
        <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Weekly Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <p className="text-2xl font-bold text-blue-800">£{totals.cashSales.toFixed(2)}</p>
              <p className="text-sm text-blue-600 font-medium">Total Cash Sales</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <p className="text-2xl font-bold text-purple-800">£{totals.cardSales.toFixed(2)}</p>
              <p className="text-sm text-purple-600 font-medium">Total Card Sales</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-800">£{totals.totalSales.toFixed(2)}</p>
              <p className="text-sm text-gray-600">Combined Sales</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-800">£{totals.expenses.toFixed(2)}</p>
              <p className="text-sm text-red-600 font-medium">Total Expenses</p>
            </div>
          </div>
          
          {/* Net Profit/Loss - Separate prominent display */}
          <div className="mt-6 text-center">
            <div className={`inline-block p-6 rounded-2xl ${totals.profit >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
              <p className={`text-4xl font-bold ${totals.profit >= 0 ? 'text-green-800' : 'text-red-800'}`}>
                £{Math.abs(totals.profit).toFixed(2)}
              </p>
              <p className={`text-lg font-medium ${totals.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                Weekly Net {totals.profit >= 0 ? 'Profit' : 'Loss'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}