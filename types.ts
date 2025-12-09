export enum TransactionStatus {
  COMPLETED = 'COMPLETED',
  PENDING = 'PENDING',
  BLOCKED = 'BLOCKED',
  FAILED = 'FAILED'
}

export enum TransactionType {
  INCOMING = 'INCOMING',
  OUTGOING = 'OUTGOING'
}

export interface Transaction {
  id: string;
  amount: number;
  recipient: string;
  recipientName?: string;
  date: Date;
  status: TransactionStatus;
  type: TransactionType;
  riskScore?: number;
  reason?: string;
}

export interface WalletState {
  balance: number;
  transactions: Transaction[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  isThinking?: boolean;
}