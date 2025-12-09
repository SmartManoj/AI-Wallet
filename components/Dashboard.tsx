import React from 'react';
import { WalletState } from '../types';
import { Wallet, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
    wallet: WalletState;
    onOpenTransfer: () => void;
}

// Simulated data for the chart based on current balance
const generateChartData = (currentBalance: number) => {
    const data = [];
    let bal = currentBalance * 0.8;
    for(let i = 0; i < 7; i++) {
        bal = bal + (Math.random() * 1000 - 300);
        data.push({ name: `Day ${i+1}`, value: bal });
    }
    data.push({ name: 'Today', value: currentBalance });
    return data;
};

export const Dashboard: React.FC<Props> = ({ wallet, onOpenTransfer }) => {
    const data = generateChartData(wallet.balance);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Balance Card */}
                <div className="col-span-1 md:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                     <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                             <div className="p-2 bg-blue-500/20 rounded-lg">
                                <Wallet className="text-blue-400 w-5 h-5" />
                             </div>
                             <span className="text-slate-400 font-medium">Total Balance</span>
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-1">
                            ${wallet.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </h1>
                        <p className="text-emerald-400 text-sm flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> +2.5% this week
                        </p>
                        
                        <div className="mt-8 flex gap-3">
                            <button 
                                onClick={onOpenTransfer}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-blue-900/20"
                            >
                                Send Money
                            </button>
                            <button className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors border border-slate-700">
                                Receive
                            </button>
                        </div>
                     </div>
                </div>

                {/* Stat Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-6">
                        <Activity className="text-purple-400 w-5 h-5" />
                        <span className="text-slate-400 font-medium">Security Level</span>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-white mb-2">High</div>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full w-[95%]"></div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">AI Guardian Active</p>
                    </div>
                </div>
            </div>

            {/* Chart Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                 <h3 className="text-lg font-semibold text-white mb-6">Portfolio History</h3>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis 
                                stroke="#64748b" 
                                fontSize={12} 
                                tickLine={false} 
                                axisLine={false} 
                                tickFormatter={(value) => `$${value}`}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                                itemStyle={{ color: '#60a5fa' }}
                            />
                            <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
                        </AreaChart>
                    </ResponsiveContainer>
                 </div>
            </div>
        </div>
    );
};