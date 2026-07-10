import React, { useMemo } from 'react';
import { Order, Product } from '../types';
import { formatRupiah } from '../data';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, LineChart, Line 
} from 'recharts';
import { TrendingUp, DollarSign, ArrowDown, Activity } from 'lucide-react';

interface FinanceReportProps {
  orders: Order[];
  products: Product[];
}

export default function FinanceReport({ orders, products }: FinanceReportProps) {
  // Compute finances
  const financeData = useMemo(() => {
    let totalRevenue = 0;
    let totalHPP = 0;
    const salesByDate: Record<string, { date: string; revenue: number; profit: number }> = {};

    orders.forEach(order => {
      // Only consider completed/delivered orders, or all? Usually all that are paid. We assume all orders are paid
      if (order.status !== 'delivered') return; // Optional: restrict to delivered or keep all

      const orderDate = new Date(order.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short'
      });

      if (!salesByDate[orderDate]) {
        salesByDate[orderDate] = { date: orderDate, revenue: 0, profit: 0 };
      }

      let orderHPP = 0;
      order.items.forEach(item => {
        // use costPrice if available, else assume 60% of price is HPP as a fallback
        const itemHPP = item.product.costPrice || (item.product.price * 0.6);
        orderHPP += (itemHPP * item.quantity);
      });

      totalRevenue += order.totalPrice;
      totalHPP += orderHPP;

      salesByDate[orderDate].revenue += order.totalPrice;
      salesByDate[orderDate].profit += (order.totalPrice - orderHPP);
    });

    const profit = totalRevenue - totalHPP;
    const chartData = Object.values(salesByDate).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return { totalRevenue, totalHPP, profit, chartData };
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="text-xs font-bold text-slate-500 uppercase">Total Pendapatan</h3>
          </div>
          <p className="text-2xl font-black text-slate-800 font-mono">
            {formatRupiah(financeData.totalRevenue)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
              <ArrowDown className="h-5 w-5" />
            </div>
            <h3 className="text-xs font-bold text-slate-500 uppercase">Total HPP (Modal)</h3>
          </div>
          <p className="text-2xl font-black text-slate-800 font-mono">
            {formatRupiah(financeData.totalHPP)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <DollarSign className="h-5 w-5" />
            </div>
            <h3 className="text-xs font-bold text-slate-500 uppercase">Keuntungan Bersih</h3>
          </div>
          <p className="text-2xl font-black text-slate-800 font-mono">
            {formatRupiah(financeData.profit)}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center space-x-2">
          <Activity className="h-5 w-5 text-indigo-600" />
          <span>Grafik Penjualan & Keuntungan Harian</span>
        </h3>
        
        {financeData.chartData.length > 0 ? (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeData.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis 
                  tickFormatter={(val) => `Rp${val / 1000}k`} 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <RechartsTooltip 
                  formatter={(value: number) => formatRupiah(value)}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <Bar dataKey="revenue" name="Pendapatan" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Keuntungan" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-slate-400 text-xs font-bold bg-slate-50 rounded-lg border border-dashed border-slate-200">
            Belum ada data transaksi yang selesai (Delivered).
          </div>
        )}
      </div>
    </div>
  );
}
