import { Habit, JournalEntry, Account, Transaction } from '../types';
import { SEED_HABITS, SEED_ACCOUNTS } from '../constants';

const HABITS_KEY = 'obsidian_habits_v1';
const JOURNAL_KEY = 'obsidian_journal_v1';
const ACCOUNTS_KEY = 'obsidian_accounts_v1';
const TRANSACTIONS_KEY = 'obsidian_transactions_v1';

export const getHabits = (): Habit[] => {
  const stored = localStorage.getItem(HABITS_KEY);
  if (!stored) {
    // Seed initial data
    localStorage.setItem(HABITS_KEY, JSON.stringify(SEED_HABITS));
    return SEED_HABITS;
  }
  return JSON.parse(stored);
};

export const saveHabits = (habits: Habit[]) => {
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
};

export const addHabit = (habit: Habit) => {
  const habits = getHabits();
  habits.push(habit);
  saveHabits(habits);
};

export const updateHabit = (updatedHabit: Habit) => {
  const habits = getHabits();
  const index = habits.findIndex(h => h.id === updatedHabit.id);
  if (index !== -1) {
    habits[index] = updatedHabit;
    saveHabits(habits);
  }
};

export const deleteHabit = (id: string) => {
  const habits = getHabits();
  const filtered = habits.filter(h => h.id !== id);
  saveHabits(filtered);
};

export const getJournalEntries = (): JournalEntry[] => {
  const stored = localStorage.getItem(JOURNAL_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const addJournalEntry = (entry: JournalEntry) => {
  const entries = getJournalEntries();
  entries.unshift(entry);
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries));
};

export const deleteJournalEntry = (id: string) => {
  const entries = getJournalEntries();
  const filtered = entries.filter(e => e.id !== id);
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(filtered));
};

// --- Finance Storage ---

export const getAccounts = (): Account[] => {
  const stored = localStorage.getItem(ACCOUNTS_KEY);
  if (!stored) {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(SEED_ACCOUNTS));
    return SEED_ACCOUNTS;
  }
  return JSON.parse(stored);
};

export const saveAccounts = (accounts: Account[]) => {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const getTransactions = (): Transaction[] => {
  const stored = localStorage.getItem(TRANSACTIONS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const addTransaction = (transaction: Transaction) => {
  const transactions = getTransactions();
  transactions.unshift(transaction);
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));

  // Update account balance
  const accounts = getAccounts();
  const accountIndex = accounts.findIndex(a => a.id === transaction.accountId);
  if (accountIndex !== -1) {
    if (transaction.type === 'income') {
      accounts[accountIndex].balance += transaction.amount;
    } else {
      accounts[accountIndex].balance -= transaction.amount;
    }
    saveAccounts(accounts);
  }
};

export const addAccount = (account: Account) => {
  const accounts = getAccounts();
  accounts.push(account);
  saveAccounts(accounts);
};

export const deleteTransaction = (id: string) => {
  const transactions = getTransactions();
  const txToDelete = transactions.find(t => t.id === id);
  
  if (txToDelete) {
    // Revert balance
    const accounts = getAccounts();
    const accountIndex = accounts.findIndex(a => a.id === txToDelete.accountId);
    if (accountIndex !== -1) {
       if (txToDelete.type === 'income') {
         accounts[accountIndex].balance -= txToDelete.amount;
       } else {
         accounts[accountIndex].balance += txToDelete.amount;
       }
       saveAccounts(accounts);
    }
  }

  const filtered = transactions.filter(t => t.id !== id);
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(filtered));
};

export const resetApp = () => {
  localStorage.clear();
  window.location.reload();
};