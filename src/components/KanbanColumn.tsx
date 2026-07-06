'use client';

import { useState } from 'react';
import KanbanCard from './KanbanCard';

interface Column {
  id: string;
  title: string;
  color: string;
}

interface Card {
  id: string;
  title: string;
  status: string;
  platform: string;
  created_at: string;
}

interface KanbanColumnProps {
  column: Column;
  cards: Card[];
  onDrop: (cardId: string, newStatus: string) => void;
  onDelete: (cardId: string) => void;
}

export default function KanbanColumn({ column, cards, onDrop, onDelete }: KanbanColumnProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const cardId = e.dataTransfer.getData('text/plain');
    if (cardId) {
      onDrop(cardId, column.id);
    }
  };

  return (
    <div
      className={`kanban-column transition-colors ${dragOver ? 'bg-gray-200 dark:bg-gray-800' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-3 h-3 rounded-full ${column.color}`} />
        <h2 className="font-semibold text-gray-900 dark:text-white">{column.title}</h2>
        <span className="text-sm text-gray-500 dark:text-gray-400 ml-auto">
          {cards.length}
        </span>
      </div>

      <div className="min-h-[200px]">
        {cards.map(card => (
          <KanbanCard key={card.id} card={card} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
