import React, { useState, useRef, useEffect } from 'react';
import { Check, Flame, Clock, MoreVertical, X, Edit2, Trash2 } from 'lucide-react';
import { Habit, Category } from '../types';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../constants';

interface HabitCardProps {
  habit: Habit;
  onComplete: (id: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
  isCompletedToday: boolean;
}

const HabitCard: React.FC<HabitCardProps> = ({ habit, onComplete, onEdit, onDelete, isCompletedToday }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const Icon = CATEGORY_ICONS[habit.category] || CATEGORY_ICONS[Category.GROWTH];
  const colorClass = CATEGORY_COLORS[habit.category] || 'text-white';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu]);

  return (
    <div className={`
      relative overflow-visible rounded-xl p-4 mb-3 border transition-all duration-300
      ${isCompletedToday 
        ? 'bg-obsidian-900 border-obsidian-700 opacity-70' 
        : 'bg-obsidian-800 border-obsidian-700 hover:border-accent hover:shadow-[0_0_15px_rgba(139,92,246,0.15)]'}
    `}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1 min-w-0 mr-2">
          <div className={`p-2 rounded-lg bg-obsidian-900 ${colorClass} flex-shrink-0`}>
            <Icon size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-lg truncate ${isCompletedToday ? 'text-obsidian-400 line-through' : 'text-white'}`}>
              {habit.title}
            </h3>
            {habit.description && (
              <p className="text-xs text-obsidian-400 truncate max-w-full">{habit.description}</p>
            )}
            <div className="flex items-center space-x-3 mt-1">
              <span className={`text-xs flex items-center ${habit.streak > 0 ? 'text-orange-400' : 'text-obsidian-500'}`}>
                <Flame size={12} className="mr-1" /> {habit.streak} streak
              </span>
              {habit.reminderTime && (
                <span className="text-xs text-obsidian-500 flex items-center">
                  <Clock size={12} className="mr-1" /> {habit.reminderTime}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            onClick={() => onComplete(habit.id)}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`
              w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
              ${isCompletedToday 
                ? 'bg-success text-obsidian-950 hover:bg-danger hover:text-white scale-100' 
                : 'bg-obsidian-700 text-obsidian-400 hover:bg-accent hover:text-white hover:scale-110 active:scale-95'}
            `}
            title={isCompletedToday ? "Undo completion" : "Complete habit"}
          >
            {isCompletedToday && isHovered ? <X size={20} strokeWidth={3} /> : <Check size={20} strokeWidth={3} />}
          </button>

          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-obsidian-500 hover:bg-obsidian-700 hover:text-white transition-colors"
            >
              <MoreVertical size={18} />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-10 w-32 bg-obsidian-900 border border-obsidian-700 rounded-xl shadow-xl z-20 overflow-hidden animate-fade-in">
                <button 
                  onClick={() => { onEdit(habit); setShowMenu(false); }}
                  className="w-full text-left px-4 py-3 text-sm text-obsidian-200 hover:bg-obsidian-800 hover:text-white flex items-center transition-colors"
                >
                  <Edit2 size={14} className="mr-2" /> Edit
                </button>
                <button 
                  onClick={() => { onDelete(habit.id); setShowMenu(false); }}
                  className="w-full text-left px-4 py-3 text-sm text-danger hover:bg-danger/10 flex items-center transition-colors"
                >
                  <Trash2 size={14} className="mr-2" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitCard;