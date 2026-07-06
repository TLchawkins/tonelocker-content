'use client';

import { useState, useEffect } from 'react';
import KanbanColumn from './KanbanColumn';

const COLUMNS = [
  { id: 'trending', title: 'Trending', color: 'bg-blue-500' },
  { id: 'drafting', title: 'Drafting', color: 'bg-yellow-500' },
  { id: 'review', title: 'Review', color: 'bg-pink-500' },
  { id: 'published', title: 'Published', color: 'bg-green-500' },
];

export default function KanbanBoard() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/cards')
      .then(res => res.json())
      .then(data => {
        setCards(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load cards:', err);
        setLoading(false);
      });
  }, []);

  const handleDrop = async (cardId: string, newStatus: string) => {
    try {
      await fetch(`/api/cards/${cardId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      setCards(prev => prev.map(card =>
        card.id === cardId ? { ...card, status: newStatus } : card
      ));
    } catch (err) {
      console.error('Failed to update card:', err);
    }
  };

  const handleDelete = async (cardId: string) => {
    if (!confirm('Are you sure you want to delete this draft?')) return;

    try {
      await fetch(`/api/cards/${cardId}`, { method: 'DELETE' });
      setCards(prev => prev.filter(card => card.id !== cardId));
    } catch (err) {
      console.error('Failed to delete card:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="kanban-board max-w-7xl mx-auto">
      {COLUMNS.map(column => (
        <KanbanColumn
          key={column.id}
          column={column}
          cards={cards.filter(card => card.status === column.id)}
          onDrop={handleDrop}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
