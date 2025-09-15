import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../UI/Button/Button';

const FeedCard = ({ feed }) => {
  const { isAuthenticated } = useAuth();

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 168) { // 7 days
      const days = Math.floor(diffInHours / 24);
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getCategoryColor = (tag) => {
    const colors = {
      hours: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
      schedule: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
      change: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
      wifi: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
      password: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      security: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
      handbook: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/20 dark:text-cyan-300',
      policies: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300',
      procedures: 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-300',
      other: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
    };
    return colors[tag] || colors.other;
  };

  const truncateText = (text, maxLength) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
  };

  return (
    <article className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {feed.authorId?.avatar ? (
                <img src={feed.authorId.avatar} alt={feed.authorId.name} className="w-10 h-10 rounded-full" />
              ) : (
                <span>{feed.authorName?.charAt(0).toUpperCase() || 'U'}</span>
              )}
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">{feed.authorName}</h4>
              <span className="text-sm text-gray-500 dark:text-gray-400">{formatDate(feed.createdAt)}</span>
            </div>
          </div>
          {feed.isPinned && (
            <div className="px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300 rounded-full text-xs font-medium">
              📌 Pinned
            </div>
          )}
        </div>

        <div className="mb-4">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
            <Link to={`/feed/${feed._id}`} className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              {feed.title}
            </Link>
          </h3>

          <p className="text-gray-600 dark:text-gray-300 line-clamp-3">
            {truncateText(feed.content, 150)}
          </p>

          {feed.tags && feed.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {feed.tags.slice(0, 3).map((tag, index) => (
                <span key={index} className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(tag)}`}>
                  #{tag}
                </span>
              ))}
              {feed.tags.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs rounded-md">
                  +{feed.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              <span>{feed.engagement?.totalViews || 0}</span>
            </div>
            <div className="flex items-center space-x-1">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              <span>{feed.engagement?.totalLikes || 0}</span>
            </div>
            <div className="flex items-center space-x-1">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <span>{feed.engagement?.totalComments || 0}</span>
            </div>
          </div>

          <Button
            as={Link}
            to={`/feed/${feed._id}`}
            variant="ghost"
            size="sm"
          >
            Read More
          </Button>
        </div>
      </div>
    </article>
  );
};

export default FeedCard;
