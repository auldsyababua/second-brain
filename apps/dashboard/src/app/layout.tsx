import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JFDI Dashboard',
  description: 'Task and CRM Dashboard for JFDI System',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              🧠 JFDI Dashboard
            </h1>
            <div className="flex gap-4">
              <a
                href="/"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Tasks
              </a>
              <a
                href="/contacts"
                className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Contacts
              </a>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
