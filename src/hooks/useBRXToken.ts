import { useState, useEffect, useCallback } from 'react';
import { useAccount } from 'wagmi';

const INITIAL_BRX_BALANCE = 10000; // Each wallet gets 10,000 BRX tokens for demo

export interface BRXTransaction {
  id: string;
  type: 'credit' | 'debit' | 'purchase';
  amount: number;
  description: string;
  timestamp: Date;
  propertySlug?: string;
}

export function useBRXToken() {
  const { address, isConnected } = useAccount();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<BRXTransaction[]>([]);

  // Get storage key for wallet
  const getStorageKey = useCallback((walletAddress: string) => {
    return `brx_balance_${walletAddress.toLowerCase()}`;
  }, []);

  const getTransactionsKey = useCallback((walletAddress: string) => {
    return `brx_transactions_${walletAddress.toLowerCase()}`;
  }, []);

  // Load balance from localStorage
  useEffect(() => {
    if (!address || !isConnected) {
      setBalance(0);
      setTransactions([]);
      return;
    }

    const storageKey = getStorageKey(address);
    const transactionsKey = getTransactionsKey(address);
    
    const storedBalance = localStorage.getItem(storageKey);
    const storedTransactions = localStorage.getItem(transactionsKey);

    if (storedBalance === null) {
      // First time user - give them initial tokens
      localStorage.setItem(storageKey, INITIAL_BRX_BALANCE.toString());
      setBalance(INITIAL_BRX_BALANCE);
      
      // Add initial credit transaction
      const initialTx: BRXTransaction = {
        id: `tx_${Date.now()}`,
        type: 'credit',
        amount: INITIAL_BRX_BALANCE,
        description: 'Welcome bonus - Initial BRX tokens',
        timestamp: new Date(),
      };
      localStorage.setItem(transactionsKey, JSON.stringify([initialTx]));
      setTransactions([initialTx]);
    } else {
      setBalance(parseFloat(storedBalance));
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : []);
    }
  }, [address, isConnected, getStorageKey, getTransactionsKey]);

  // Spend BRX tokens
  const spendBRX = useCallback((amount: number, description: string, propertySlug?: string): boolean => {
    if (!address || !isConnected) return false;
    if (amount > balance) return false;

    const newBalance = balance - amount;
    const storageKey = getStorageKey(address);
    const transactionsKey = getTransactionsKey(address);

    localStorage.setItem(storageKey, newBalance.toString());
    setBalance(newBalance);

    // Add transaction
    const newTx: BRXTransaction = {
      id: `tx_${Date.now()}`,
      type: 'purchase',
      amount: amount,
      description,
      timestamp: new Date(),
      propertySlug,
    };

    const updatedTransactions = [newTx, ...transactions];
    localStorage.setItem(transactionsKey, JSON.stringify(updatedTransactions));
    setTransactions(updatedTransactions);

    return true;
  }, [address, isConnected, balance, transactions, getStorageKey, getTransactionsKey]);

  // Add BRX tokens (for demo purposes)
  const addBRX = useCallback((amount: number, description: string): boolean => {
    if (!address || !isConnected) return false;

    const newBalance = balance + amount;
    const storageKey = getStorageKey(address);
    const transactionsKey = getTransactionsKey(address);

    localStorage.setItem(storageKey, newBalance.toString());
    setBalance(newBalance);

    // Add transaction
    const newTx: BRXTransaction = {
      id: `tx_${Date.now()}`,
      type: 'credit',
      amount: amount,
      description,
      timestamp: new Date(),
    };

    const updatedTransactions = [newTx, ...transactions];
    localStorage.setItem(transactionsKey, JSON.stringify(updatedTransactions));
    setTransactions(updatedTransactions);

    return true;
  }, [address, isConnected, balance, transactions, getStorageKey, getTransactionsKey]);

  // Reset balance (for demo)
  const resetBalance = useCallback(() => {
    if (!address || !isConnected) return;

    const storageKey = getStorageKey(address);
    const transactionsKey = getTransactionsKey(address);

    localStorage.setItem(storageKey, INITIAL_BRX_BALANCE.toString());
    setBalance(INITIAL_BRX_BALANCE);

    const resetTx: BRXTransaction = {
      id: `tx_${Date.now()}`,
      type: 'credit',
      amount: INITIAL_BRX_BALANCE,
      description: 'Balance reset - Demo tokens restored',
      timestamp: new Date(),
    };
    localStorage.setItem(transactionsKey, JSON.stringify([resetTx]));
    setTransactions([resetTx]);
  }, [address, isConnected, getStorageKey, getTransactionsKey]);

  return {
    balance,
    transactions,
    spendBRX,
    addBRX,
    resetBalance,
    isConnected,
  };
}
