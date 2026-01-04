'use client';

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

interface TaskCardProps {
  task: Task;
  onUpdate: () => void;
}

const priorityColors = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-100 text-blue-600',
  high: 'bg-orange-100 text-orange-600',
  urgent: 'bg-red-100 text-red-600',
};

const priorityIcons = {
  low: '⬇️',
  medium: '➡️',
  high: '⬆️',
  urgent: '🔥',
};

export function TaskCard({ task, onUpdate }: TaskCardProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-gray-900 dark:text-white flex-1">
          {task.title}
        </h4>
        <span
          className={`text-xs px-2 py-1 rounded ${
            priorityColors[task.priority as keyof typeof priorityColors] ||
            priorityColors.medium
          }`}
        >
          {priorityIcons[task.priority as keyof typeof priorityIcons] || '➡️'}{' '}
          {task.priority}
        </span>
      </div>

      {task.content && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {task.content}
        </p>
      )}

      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center text-xs text-gray-500">
        <span>ID: {task.id}</span>
        <span>{formatDate(task.created)}</span>
      </div>

      {task.due && (
        <div className="mt-2 text-xs text-orange-600 dark:text-orange-400">
          📅 Due: {formatDate(task.due)}
        </div>
      )}
    </div>
  );
}
