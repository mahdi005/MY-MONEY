import { useContext } from 'react';
import { MoneyContext } from './moneyContextInstance';

export function useMoney() {
  const ctx = useContext(MoneyContext);
  if (!ctx) {
    throw new Error('useMoney doit être utilisé dans un MoneyProvider');
  }
  return ctx;
}
