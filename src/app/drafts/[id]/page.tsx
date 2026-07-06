'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';

interface CardData {
  id: string;
  title: string;
  platform: string;
  status: string;
  content: string;
  created_at: string;
}

export default function DraftEditor() {
  const router = useRouter();
  const params = useParams();
  const cardId = params?.id as string;

  const [card, setCard] = useState<CardData | null>(null);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState('instagram');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!cardId) return;

    fetch(`/api/cards?id=${cardId}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          router.push('/');
          return;
        }
        setCard(data);
        setTitle(data.title);
        setPlatform(data.platform);
        setContent(data.content);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load draft:', err);
        setLoading(false);
      });
  }, [cardId, router]);

  const handleSave = async () => {
    if (!cardId) return;
    setSaving(true);

    try {
      await fetch(`/api/cards/${cardId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, platform, content }),
      });

      router.push('/');
    } catch (err) {
      console.error('Failed to save draft:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!cardId || !card) return;

    try {
      await fetch(`/api/cards/${cardId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      setCard(prev => prev ? { ...prev, status: newStatus } : null);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Loading draft...</div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Draft not found</div>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    trending: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    drafting: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    review: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
    published: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <a href="/" className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400">
            ← Back to Pipeline
          </a>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[card.status] || 'bg-gray-100'}`}>
            {card.status}
          </span>
        </div>

        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-3xl font-bold bg-transparent border-none focus:outline-none text-gray-900 dark:text-white mb-4"
          placeholder="Draft title..."
        />

        {/* Platform selector */}
        <div className="flex gap-2 mb-6">
          {['instagram', 'tiktok', 'youtube', 'twitter'].map(p => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                platform === p
                  ? 'bg-black dark:bg-white text-white dark:text-black'
                  : 'bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {/* Content editor */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-96 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm mb-6"
          placeholder="Write your draft here..."
        />

        {/* Preview */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Preview</h3>
          <div className="p-6 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 markdown-content prose dark:prose-invert max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>

        {/* Status actions */}
        <div className="flex gap-4 mb-8">
          {card.status !== 'trending' && (
            <button
              onClick={() => handleStatusChange('trending')}
              className="px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-lg font-medium hover:opacity-90"
            >
              Move to Trending
            </button>
          )}
          {card.status !== 'drafting' && (
            <button
              onClick={() => handleStatusChange('drafting')}
              className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-lg font-medium hover:opacity-90"
            >
              Move to Drafting
            </button>
          )}
          {card.status !== 'review' && (
            <button
              onClick={() => handleStatusChange('review')}
              className="px-4 py-2 bg-pink-100 dark:bg-pink-900 text-pink-800 dark:text-pink-200 rounded-lg font-medium hover:opacity-90"
            >
              Move to Review
            </button>
          )}
          {card.status !== 'published' && (
            <button
              onClick={() => handleStatusChange('published')}
              className="px-4 py-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-lg font-medium hover:opacity-90"
            >
              Mark Published
            </button>
          )}
        </div>

        {/* Save button */}
        <div className="flex gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <a
            href="/"
            className="px-6 py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </a>
        </div>

        {/* Brand Voice Reference */}
        <div className="mt-12 p-6 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
            🎯 Tone Locker Brand Voice Reference
          </h3>
          <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
            <p><strong>Voice:</strong> The friend at a music shop who knows an unreasonable amount about gear.</p>
            <p><strong>Tone:</strong> Curious, confident but not arrogant, slightly tongue-in-cheek. Never corporate or hype-driven.</p>
            <p><strong>Avoid:</strong> revolutionary, disruptive, game changing, ecosystem, creators, synergy</p>
            <p><strong>Prefer:</strong> gear, rig, setup, collection, locker, tone, player, build, story</p>
          </div>
        </div>
      </div>
    </div>
  );
}
