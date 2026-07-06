import KanbanBoard from "@/components/KanbanBoard";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Tone Locker — Content Pipeline
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Social media content workflow • All drafts stored as markdown in repo
            </p>
          </div>
          <a
            href="/new"
            className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            + New Draft
          </a>
        </div>
      </header>

      {/* Kanban Board */}
      <KanbanBoard />
    </main>
  );
}
