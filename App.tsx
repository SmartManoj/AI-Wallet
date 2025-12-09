import React, { useState } from 'react';
import { Layout, History, Settings, ShieldCheck, LogOut } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { TransactionItem } from './components/TransactionItem';
import { TransferModal } from './components/TransferModal';
import { WalletState, Transaction, TransactionType, TransactionStatus } from './types';

// Initial Mock Data
const INITIAL_WALLET: WalletState = {
  balance: 14520.50,
  transactions: [
    {
      id: '1',
      amount: 120.00,
      recipient: 'Amazon Inc.',
      recipientName: 'Amazon',
      date: new Date(Date.now() - 1000 * 60 * 60 * 2),
      status: TransactionStatus.COMPLETED,
      type: TransactionType.OUTGOING
    },
    {
      id: '2',
      amount: 5000.00,
      recipient: '0x34...8a9',
      recipientName: 'Direct Deposit',
      date: new Date(Date.now() - 1000 * 60 * 60 * 24),
      status: TransactionStatus.COMPLETED,
      type: TransactionType.INCOMING
    }
  ]
};

export default function App() {
  const [wallet, setWallet] = useState<WalletState>(INITIAL_WALLET);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');

  const handleTransferComplete = (recipient: string, amount: number, approved: boolean, reason?: string) => {
      const newTransaction: Transaction = {
          id: Date.now().toString(),
          amount: amount,
          recipient: recipient,
          date: new Date(),
          status: approved ? TransactionStatus.COMPLETED : TransactionStatus.BLOCKED,
          type: TransactionType.OUTGOING,
          reason: reason
      };

      setWallet(prev => ({
          balance: approved ? prev.balance - amount : prev.balance,
          transactions: [newTransaction, ...prev.transactions]
      }));

      if (approved) {
         // Close modal after short delay if successful, or immediately? 
         // The modal handles its own "Success" view, let the user close it.
         setTimeout(() => setIsTransferModalOpen(false), 2000);
      } else {
         // Blocked, keep modal open to show reason until user dismisses
      }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-200">
      
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col items-center lg:items-start py-8 transition-all fixed h-full z-10">
        <div className="flex items-center gap-3 px-4 mb-12">
            <div className="p-2 bg-blue-600 rounded-lg">
                <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <span className="hidden lg:block text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                Aegis
            </span>
        </div>

        <nav className="w-full space-y-2 px-2">
            <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
                <Layout className="w-5 h-5 mx-auto lg:mx-0" />
                <span className="hidden lg:block font-medium">Dashboard</span>
            </button>
            <button 
                onClick={() => setActiveTab('history')}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-blue-600/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
                <History className="w-5 h-5 mx-auto lg:mx-0" />
                <span className="hidden lg:block font-medium">History</span>
            </button>
            <button className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
                <Settings className="w-5 h-5 mx-auto lg:mx-0" />
                <span className="hidden lg:block font-medium">Settings</span>
            </button>
        </nav>

        <div className="mt-auto w-full px-2">
            <button className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-500 hover:text-red-400 transition-all">
                <LogOut className="w-5 h-5 mx-auto lg:mx-0" />
                <span className="hidden lg:block font-medium">Disconnect</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-20 lg:ml-64 p-4 lg:p-8 max-w-7xl mx-auto w-full">
         <header className="flex justify-between items-center mb-8">
             <div>
                 <h2 className="text-2xl font-bold text-white">
                    {activeTab === 'dashboard' ? 'Overview' : 'Transaction History'}
                 </h2>
                 <p className="text-slate-500 text-sm">Welcome back, User</p>
             </div>
             <div className="flex items-center gap-4">
                 <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-full border border-slate-800">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-xs text-slate-400 font-mono">Mainnet Active</span>
                 </div>
                 <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
                    <img src="https://picsum.photos/100/100" alt="Avatar" className="w-full h-full object-cover" />
                 </div>
             </div>
         </header>

         {activeTab === 'dashboard' && (
             <>
                <Dashboard wallet={wallet} onOpenTransfer={() => setIsTransferModalOpen(true)} />
                <div className="mt-8">
                    <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                        {wallet.transactions.slice(0, 5).map(tx => (
                            <TransactionItem key={tx.id} transaction={tx} />
                        ))}
                    </div>
                </div>
             </>
         )}

         {activeTab === 'history' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {wallet.transactions.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">No transactions found.</div>
                ) : (
                    wallet.transactions.map(tx => (
                        <TransactionItem key={tx.id} transaction={tx} />
                    ))
                )}
            </div>
         )}
      </main>

      {isTransferModalOpen && (
          <TransferModal 
            onClose={() => setIsTransferModalOpen(false)}
            onComplete={handleTransferComplete}
            currentBalance={wallet.balance}
          />
      )}
    </div>
  );
}