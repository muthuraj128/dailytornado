import React, { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, BookOpen } from 'lucide-react';
import { Habit, Category, JournalEntry } from '../types';
import { getJournalEntries } from '../services/storageService';
import { CATEGORY_COLORS } from '../constants';

interface AnalyticsProps {
  habits: Habit[];
}

const Analytics: React.FC<AnalyticsProps> = ({ habits }) => {
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setJournalEntries(getJournalEntries());
  }, []);

  const data = useMemo(() => {
    // Calculate last 7 days completion
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      
      let count = 0;
      habits.forEach(h => {
        if (h.completedDates[dateStr]) count++;
      });
      days.push({ name: dayName, completed: count });
    }
    return days;
  }, [habits]);

  const totalCompletions = useMemo(() => {
    return habits.reduce((acc, curr) => acc + Object.keys(curr.completedDates).length, 0);
  }, [habits]);

  const bestStreak = useMemo(() => {
    return Math.max(...habits.map(h => h.bestStreak), 0);
  }, [habits]);

  const activeStreaks = useMemo(() => {
    return habits.filter(h => h.streak > 0).length;
  }, [habits]);

  // Calendar Logic
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];

    // Padding
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: null, key: `pad-${i}` });
    }

    // Days
    for (let i = 1; i <= daysInMonth; i++) {
      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({ day: i, key: dateKey });
    }
    return days;
  }, [viewDate]);

  const changeMonth = (delta: number) => {
    const newDate = new Date(viewDate);
    newDate.setMonth(newDate.getMonth() + delta);
    setViewDate(newDate);
  };

  const selectedHabits = useMemo(() => {
    return habits.filter(h => h.completedDates[selectedDateStr]);
  }, [habits, selectedDateStr]);

  const selectedJournal = useMemo(() => {
    return journalEntries.filter(j => j.date === selectedDateStr);
  }, [journalEntries, selectedDateStr]);

  const hasData = (dateKey: string) => {
    const hasHabit = habits.some(h => h.completedDates[dateKey]);
    const hasJournal = journalEntries.some(j => j.date === dateKey);
    return { hasHabit, hasJournal };
  };

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    // Construct local date from parts to avoid UTC shift
    const date = new Date(y, m - 1, d); 
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-white mb-4">Analytics</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-obsidian-800 p-4 rounded-xl border border-obsidian-700">
          <p className="text-obsidian-400 text-xs uppercase tracking-wider font-semibold">Total Done</p>
          <p className="text-3xl font-bold text-accent mt-1">{totalCompletions}</p>
        </div>
        <div className="bg-obsidian-800 p-4 rounded-xl border border-obsidian-700">
          <p className="text-obsidian-400 text-xs uppercase tracking-wider font-semibold">Best Streak</p>
          <p className="text-3xl font-bold text-orange-400 mt-1">{bestStreak} <span className="text-sm text-obsidian-500 font-normal">days</span></p>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="bg-obsidian-800 p-6 rounded-xl border border-obsidian-700 shadow-lg">
        <h3 className="text-lg font-semibold text-white mb-4">Weekly Progress</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis hide />
              <Tooltip 
                cursor={{fill: 'transparent'}}
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }}
                itemStyle={{ color: '#8b5cf6' }}
              />
              <Bar dataKey="completed" radius={[4, 4, 4, 4]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.completed > 0 ? '#8b5cf6' : '#334155'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Calendar Section */}
      <div className="bg-obsidian-800 rounded-xl border border-obsidian-700 shadow-lg overflow-hidden">
        <div className="p-4 flex items-center justify-between border-b border-obsidian-700">
            <h3 className="font-semibold text-white flex items-center">
                <CalendarIcon size={18} className="mr-2 text-accent" />
                History
            </h3>
            <div className="flex items-center space-x-2">
                <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-obsidian-700 rounded-full text-obsidian-400 hover:text-white transition-colors">
                    <ChevronLeft size={20} />
                </button>
                <span className="text-sm font-medium w-24 text-center">
                    {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
                <button onClick={() => changeMonth(1)} className="p-1 hover:bg-obsidian-700 rounded-full text-obsidian-400 hover:text-white transition-colors">
                    <ChevronRight size={20} />
                </button>
            </div>
        </div>
        
        <div className="p-4">
            <div className="grid grid-cols-7 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                    <div key={day} className="text-center text-xs text-obsidian-500 font-medium py-1">{day}</div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((item, idx) => {
                    if (!item.day) return <div key={item.key} className="aspect-square"></div>;
                    
                    const { hasHabit, hasJournal } = hasData(item.key);
                    const isSelected = item.key === selectedDateStr;
                    
                    return (
                        <button
                            key={item.key}
                            onClick={() => setSelectedDateStr(item.key)}
                            className={`
                                aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all
                                ${isSelected ? 'bg-accent text-white shadow-lg shadow-accent/25 scale-105 z-10' : 'hover:bg-obsidian-700 text-obsidian-300'}
                            `}
                        >
                            <span className="text-sm font-medium">{item.day}</span>
                            <div className="flex space-x-0.5 mt-1 h-1.5">
                                {hasHabit && <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-success'}`}></div>}
                                {hasJournal && <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-blue-400'}`}></div>}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
      </div>

      {/* Selected Date Details */}
      <div className="bg-obsidian-900 border border-obsidian-800 rounded-xl p-5 animate-fade-in">
         <h4 className="text-obsidian-400 text-xs uppercase tracking-wider font-semibold mb-4 border-b border-obsidian-800 pb-2">
            Activity for {formatDate(selectedDateStr)}
         </h4>

         <div className="space-y-6">
            {/* Habits Section */}
            <div>
                <div className="flex items-center mb-3">
                    <CheckCircle2 size={16} className="text-success mr-2" />
                    <span className="text-sm font-semibold text-white">Habits Completed</span>
                </div>
                {selectedHabits.length > 0 ? (
                    <div className="grid gap-2">
                        {selectedHabits.map(h => (
                            <div key={h.id} className="bg-obsidian-800 p-3 rounded-lg border border-obsidian-700 flex items-center justify-between">
                                <span className="text-sm text-obsidian-200">{h.title}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full bg-obsidian-900 ${CATEGORY_COLORS[h.category] || 'text-white'}`}>
                                    {h.category}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-obsidian-500 italic pl-6">No habits completed this day.</p>
                )}
            </div>

            {/* Journal Section */}
            <div>
                <div className="flex items-center mb-3">
                    <BookOpen size={16} className="text-blue-400 mr-2" />
                    <span className="text-sm font-semibold text-white">Journal Entries</span>
                </div>
                {selectedJournal.length > 0 ? (
                    <div className="space-y-3">
                        {selectedJournal.map(j => (
                            <div key={j.id} className="bg-obsidian-800 p-3 rounded-lg border border-obsidian-700 text-sm text-obsidian-300">
                                <p className="whitespace-pre-wrap">{j.content}</p>
                                <p className="text-[10px] text-obsidian-500 mt-2 text-right">
                                    {new Date(j.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-obsidian-500 italic pl-6">No journal entries.</p>
                )}
            </div>
         </div>
      </div>
    </div>
  );
};

export default Analytics;