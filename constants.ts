import { Activity, BookOpen, Briefcase, Dumbbell, Heart, Leaf, Zap } from 'lucide-react';
import { Category, Account } from './types';

export const CATEGORY_ICONS: Record<Category, any> = {
  [Category.HEALTH]: Heart,
  [Category.STUDY]: BookOpen,
  [Category.FITNESS]: Dumbbell,
  [Category.GROWTH]: Zap,
  [Category.WORK]: Briefcase,
  [Category.MINDFULNESS]: Leaf,
};

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.HEALTH]: 'text-red-400',
  [Category.STUDY]: 'text-blue-400',
  [Category.FITNESS]: 'text-orange-400',
  [Category.GROWTH]: 'text-yellow-400',
  [Category.WORK]: 'text-indigo-400',
  [Category.MINDFULNESS]: 'text-emerald-400',
};

export const EXPENSE_CATEGORIES = [
  'Groceries',
  'Utilities',
  'Rent/Mortgage',
  'Transport',
  'Dining Out',
  'Entertainment',
  'Shopping',
  'Health',
  'Education',
  'Travel',
  'Savings',
  'Other'
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Business',
  'Gift',
  'Other'
];

// Initial seed data if local storage is empty
export const SEED_HABITS = [
  {
    id: '1',
    title: 'Morning Run 5k',
    description: 'Start the day with energy.',
    category: Category.FITNESS,
    createdAt: Date.now(),
    streak: 3,
    bestStreak: 12,
    lastCompletedDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    reminderTime: '07:00',
    completedDates: {},
  },
  {
    id: '2',
    title: 'Read 30 mins',
    description: 'Focus on philosophy or tech.',
    category: Category.STUDY,
    createdAt: Date.now(),
    streak: 0,
    bestStreak: 5,
    lastCompletedDate: null,
    reminderTime: '20:00',
    completedDates: {},
  },
  {
    id: '3',
    title: 'Drink 2L Water',
    description: 'Stay hydrated.',
    category: Category.HEALTH,
    createdAt: Date.now(),
    streak: 1,
    bestStreak: 1,
    lastCompletedDate: new Date().toISOString().split('T')[0], // Today
    reminderTime: '10:00',
    completedDates: { [new Date().toISOString().split('T')[0]]: true },
  },
];

export const SEED_ACCOUNTS: Account[] = [
  {
    id: '1',
    name: 'Cash',
    type: 'cash',
    balance: 150.00,
    color: 'text-emerald-400'
  },
  {
    id: '2',
    name: 'Main Bank',
    type: 'bank',
    balance: 2450.00,
    color: 'text-blue-400'
  },
  {
    id: '3',
    name: 'Investment Portfolio',
    type: 'investment',
    balance: 5000.00,
    color: 'text-purple-400'
  }
];