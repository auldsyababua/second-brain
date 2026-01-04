'use client';

import { useState, useEffect } from 'react';
import { TaskCard } from '@/components/TaskCard';

const ENGINE_URL = process.env.NEXT_PUBLIC_ENGINE_URL || 'http://localhost:8000';

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  created: string;
  due?: string;
  tags: string[];
  content?: string;
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${ENGINE_URL}/tasks`);
      const data = await response.json();
      setTasks(data.tasks || []);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const tasksByStatus = {
    todo: filteredTasks.filter((t) => t.status === 'todo'),
    in_progress: filteredTasks.filter((t) => t.status === 'in_progress'),
    done: filteredTasks.filter((t) => t.status === 'done'),
  };

  return (
    <main className="max-w-7xl mx-auto p-6">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Tasks
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your tasks from the JFDI Brain
        </p>
      </header>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {['all', 'todo', 'in_progress', 'done'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            {status === 'all' ? 'All' : status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin text-4xl">🔄</div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl">
          <p className="text-6xl mb-4">📝</p>
          <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
            No tasks yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Use the Bridge to capture your first task!
          </p>
          <a
            href="http://localhost:3000"
            className="inline-block mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
          >
            Open Bridge →
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Kanban Columns */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              📋 To Do
              <span className="bg-gray-200 dark:bg-gray-700 text-sm px-2 py-1 rounded">
                {tasksByStatus.todo.length}
              </span>
            </h3>
            {tasksByStatus.todo.map((task) => (
              <TaskCard key={task.id} task={task} onUpdate={fetchTasks} />
            ))}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              🚧 In Progress
              <span className="bg-blue-200 dark:bg-blue-900 text-sm px-2 py-1 rounded">
                {tasksByStatus.in_progress.length}
              </span>
            </h3>
            {tasksByStatus.in_progress.map((task) => (
              <TaskCard key={task.id} task={task} onUpdate={fetchTasks} />
            ))}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              ✅ Done
              <span className="bg-green-200 dark:bg-green-900 text-sm px-2 py-1 rounded">
                {tasksByStatus.done.length}
              </span>
            </h3>
            {tasksByStatus.done.map((task) => (
              <TaskCard key={task.id} task={task} onUpdate={fetchTasks} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
