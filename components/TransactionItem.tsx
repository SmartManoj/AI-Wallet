import React from 'react';
import { Transaction, TransactionStatus, TransactionType } from '../types';
import { ArrowUpRight, ArrowDownLeft, ShieldAlert, ShieldCheck, Clock } from 'lucide-react';

interface Props {
  transaction: Transaction;
}

export const TransactionItem: React.FC<Props> = ({ transaction }) => {
  const isIncoming = transaction.type === TransactionType.INCOMING;
  
  const getIcon = () => {
    if (transaction.status === TransactionStatus.BLOCKED) return <ShieldAlert className="w-5 h-5 text-red-500" />;
    if (transaction.status === TransactionStatus.PENDING) return <Clock className="w-5 h-5 text-yellow-500" />;
    return isIncoming 
      ? <ArrowDownLeft className="w-5 h-5 text-emerald-500" /> 
      : <ArrowUpRight className="w-5 h-5 text-slate-200" />;
  };

  const getStatusColor = () => {
    switch (transaction.status) {
      case TransactionStatus.COMPLETED: return 'text-slate-400';
      case TransactionStatus.BLOCKED: return 'text-red-400 font-medium';
      case TransactionStatus.PENDING: return 'text-yellow-400';
      default: return 'text-slate-500';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 hover:bg-slate-800/50 transition-colors border-b border-slate-800 last:border-0">
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-full ${transaction.status === TransactionStatus.BLOCKED ? 'bg-red-500/10' : 'bg-slate-800'}`}>
          {getIcon()}
        </div>
        <div>
          <h4 className="font-medium text-slate-100">
            {transaction.recipientName || transaction.recipient}
          </h4>
          <p className="text-xs text-slate-500">
            {transaction.date.toLocaleDateString()} • {transaction.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </p>
          {transaction.status === TransactionStatus.BLOCKED && (
            <p className="text-xs text-red-400 mt-1">Intervention: {transaction.reason}</p>
          )}
        </div>
      </div>
      <div className="text-right">
        <p className={`font-semibold ${isIncoming ? 'text-emerald-400' : 'text-slate-100'}`}>
          {isIncoming ? '+' : '-'}${transaction.amount.toLocaleString()}
        </p>
        <p className={`text-xs ${getStatusColor()}`}>
          {transaction.status}
        </p>
      </div>
    </div>
  );
};