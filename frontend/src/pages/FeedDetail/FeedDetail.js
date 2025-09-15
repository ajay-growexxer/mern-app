import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { feedService } from '../../services/feedService';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/UI/Button/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner/LoadingSpinner';
import toast from 'react-hot-toast';

const FeedDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [feed, setFeed] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);

  // Fetch feed data
  useEffect(() => {
    const fetchFeed = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        setError(null);

        const response = await feedService.getFeedById(id);
        setFeed(response.data);
      } catch (err) {
        setError(err.message || 'Failed to fetch feed');
        toast.error(err.message || 'Failed to fetch feed');
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeed();
  }, [id]);

  // Handle like/unlike feed
  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like this feed');
      return;
    }

    try {
      setIsLiking(true);
      const response = await feedService.likeFeed(id);

      // Debug: Log the response structure
      console.log('Like API Response:', response);

      // Update the feed state with new like data
      if (response.data) {
        setFeed(prevFeed => ({
          ...prevFeed,
          engagement: {
            ...prevFeed.engagement,
            totalLikes: response.data.likeCount || prevFeed.engagement?.totalLikes || 0
          },
          likes: response.data.liked ?
            [...(prevFeed.likes || []), { userId: user._id, likedAt: new Date().toISOString() }] :
            (prevFeed.likes || []).filter(like => like.userId !== user._id)
        }));
      }

      toast.success(response.data.liked ? 'Feed liked!' : 'Like removed!');
    } catch (err) {
      toast.error(err.message || 'Failed to like feed');
    } finally {
      setIsLiking(false);
    }
  };

  // Handle add comment
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to comment');
      return;
    }

    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    try {
      setIsCommenting(true);
      const response = await feedService.addComment(id, {
        content: newComment.trim()
      });

      // Debug: Log the response structure
      console.log('Comment API Response:', response);

      // Update the feed state with new comment
      if (response.data && response.data._id) {
        setFeed(prevFeed => ({
          ...prevFeed,
          engagement: {
            ...prevFeed.engagement,
            totalComments: (prevFeed.engagement?.totalComments || 0) + 1
          },
          comments: [
            ...(prevFeed.comments || []),
            {
              _id: response.data._id,
              authorId: response.data.authorId,
              authorName: response.data.authorName,
              content: response.data.content,
              createdAt: new Date(response.data.createdAt).toISOString(),
              updatedAt: new Date(response.data.updatedAt).toISOString()
            }
          ]
        }));
      }

      setNewComment('');
      toast.success('Comment added successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to add comment');
    } finally {
      setIsCommenting(false);
    }
  };

  // Check if current user has liked this feed
  const isLikedByUser = () => {
    if (!isAuthenticated || !user || !feed?.likes) return false;
    return feed.likes.some(like => like.userId === user._id);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCommentDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container py-16">
          <div className="flex justify-center">
            <LoadingSpinner size="lg" text="Loading feed..." />
          </div>
        </div>
      </div>
    );
  }

  if (error || !feed) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Feed not found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">The feed you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => navigate('/')}>
              Go Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container py-8">
        <article className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <header className="p-8 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center overflow-hidden">
                  {feed.author?.avatar ? (
                    <img
                      src={feed.author.avatar}
                      alt={feed.author.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-primary-600 dark:text-primary-400 font-semibold text-lg">
                      {feed.author?.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{feed.author?.name}</h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(feed.createdAt)}
                  </span>
                </div>
              </div>
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-200">
                {feed.category}
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{feed.title}</h1>
            {feed.tags && feed.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {feed.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Content */}
          <div className="p-8">
            <div className="prose prose-lg max-w-none dark:prose-invert">
              {feed.content.split('\n').map((paragraph, index) => (
                <p key={index} className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Actions */}
          <footer className="px-8 py-6 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-6">
                <div className="flex items-center text-gray-600 dark:text-gray-400">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none">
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
                  <span>{feed.engagement?.totalViews || 0} views</span>
                </div>
                <button
                  onClick={handleLike}
                  disabled={isLiking}
                  className={`flex items-center text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-50 ${
                    isLikedByUser() ? 'text-red-500 dark:text-red-400' : ''
                  }`}
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    viewBox="0 0 24 24"
                    fill={isLikedByUser() ? 'currentColor' : 'none'}
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                  <span>{feed.engagement?.totalLikes || 0} likes</span>
                </button>
                <button
                  onClick={() => setShowComments(!showComments)}
                  className="flex items-center text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none">
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <span>{feed.engagement?.totalComments || 0} comments</span>
                </button>
              </div>

              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  onClick={() => navigate(-1)}
                >
                  ← Back
                </Button>
                {isAuthenticated && (
                  <Button
                    variant={isLikedByUser() ? "primary" : "outline"}
                    onClick={handleLike}
                    disabled={isLiking}
                    className="flex items-center space-x-2"
                  >
                    {isLiking ? (
                      <LoadingSpinner size="sm" />
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    )}
                    <span>{isLikedByUser() ? 'Liked' : 'Like'}</span>
                  </Button>
                )}
              </div>
            </div>
          </footer>
        </article>

        {/* Comments Section */}
        {showComments && (
          <div className="max-w-4xl mx-auto mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Comments ({feed.engagement?.totalComments || 0})
              </h3>
            </div>

            {/* Add Comment Form */}
            {isAuthenticated && (
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <form onSubmit={handleAddComment} className="space-y-4">
                  <div>
                    <label htmlFor="comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Add a comment
                    </label>
                    <textarea
                      id="comment"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                      disabled={isCommenting}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isCommenting || !newComment.trim()}
                      className="flex items-center space-x-2"
                    >
                      {isCommenting ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <path
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                          />
                        </svg>
                      )}
                      <span>{isCommenting ? 'Posting...' : 'Post Comment'}</span>
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Comments List */}
            <div className="p-6">
              {feed.comments && feed.comments.length > 0 ? (
                <div className="space-y-6">
                  {feed.comments.map((comment) => (
                    <div key={comment._id} className="flex space-x-4">
                      <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {comment.authorAvatar ? (
                          <img
                            src={comment.authorAvatar}
                            alt={comment.authorName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-primary-600 dark:text-primary-400 font-semibold text-sm">
                            {comment.authorName?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                            {comment.authorName}
                          </h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatCommentDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500 mb-4" viewBox="0 0 24 24" fill="none">
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <p className="text-gray-500 dark:text-gray-400">
                    No comments yet. Be the first to share your thoughts!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedDetail;
