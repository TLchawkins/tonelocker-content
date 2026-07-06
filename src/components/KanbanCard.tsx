'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface Card {
  id: string;
  title: string;
  status: string;
  platform: string;
  created_at: string;
}

interface KanbanCardProps {
  card: Card;
  onDelete: (cardId: string) => void;
}

export default function KanbanCard({ card, onDelete }: KanbanCardProps) {
  const [showPreview, setShowPreview] = useState(false);

  const statusColors: Record<string, string> = {
    trending: 'status-trending',
    drafting: 'status-drafting',
    review: 'status-review',
    published: 'status-published',
  };

  const platformIcons: Record<string, string> = {
    instagram: '📷',
    tiktok: '🎵',
    youtube: '▶️',
    twitter: '🐦',
  };

  return (
    <>
      <div
        className="kanban-card"
        draggable
        onDragStart={(e) => e.dataTransfer.setData('text/plain', card.id)}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <span className={`status-badge ${statusColors[card.status] || 'bg-gray-100'}`}>
            {card.status}
          </span>
          <button
            onClick={() => onDelete(card.id)}
            className="text-gray-400 hover:text-red-500 transition-colors"
            title="Delete draft"
          >
            ✕
          </button>
        </div>

        {/* Title */}
        <h3 className="font-medium text-gray-900 dark:text-white mb-2">
          {card.title}
        </h3>

        {/* Platform & Date */}
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span>{platformIcons[card.platform] || '📱'} {card.platform}</span>
          <span>•</span>
          <span>{new Date(card.created_at).toLocaleDateString()}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
          <a
            href={`/drafts/${card.id}`}
            className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Edit →
          </a>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400"
          >
            {showPreview ? 'Hide' : 'Preview'}
          </button>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm markdown-content">
            <MarkdownContent cardId={card.id} />
          </div>
        )}
      </div>
    </>
  );
}

function MarkdownContent({ cardId }: { cardId: string }) {
  const [content, setContent] = useState('');

  useEffect(() => {
    fetch(`/api/cards/${cardId}/raw`)
      .then(res => res.text())
      .then(text => setContent(text))
      .catch(() => setContent('Failed to load content'));
  }, [cardId]);

  return <ReactMarkdown>{content}</ReactMarkdown>;
}
