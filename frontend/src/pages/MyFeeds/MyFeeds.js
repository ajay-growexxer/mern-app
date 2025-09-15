import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { feedService } from '../../services/feedService';
import Button from '../../components/UI/Button/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner/LoadingSpinner';
import FeedCard from '../../components/Feed/FeedCard/FeedCard';
import Pagination from '../../components/UI/Pagination/Pagination';
import toast from 'react-hot-toast';

const MyFeeds = () => {
  const [page, setPage] = useState(1);
  const [feedsData, setFeedsData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch my feeds function
  const fetchMyFeeds = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = {
        page,
        limit: 12
      };

      const response = await feedService.getMyFeeds(params);
      console.log('MyFeeds API Response:', response);
      setFeedsData(response);
    } catch (err) {
      setError(err.message || 'Failed to fetch feeds');
      toast.error(err.message || 'Failed to fetch feeds');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch feeds when page changes
  useEffect(() => {
    fetchMyFeeds();
  }, [page]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Something went wrong</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">Unable to load your feeds. Please try again.</p>
            <Button onClick={fetchMyFeeds}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">My Feeds</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Manage and view all your feeds
            </p>
          </div>
          <Button as={Link} to="/create-feed" variant="primary" size="lg">
            Create New Feed
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="Loading your feeds..." />
          </div>
        ) : feedsData?.success && feedsData?.data?.length > 0 ? (
          <>
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <p className="text-gray-600 dark:text-gray-400">
                {feedsData.data.length} feed{feedsData.data.length !== 1 ? 's' : ''} found
              </p>
              <div className="mt-2 sm:mt-0 flex gap-2">
                <Button
                  onClick={fetchMyFeeds}
                  variant="ghost"
                  size="sm"
                  disabled={isLoading}
                >
                  {isLoading ? 'Refreshing...' : 'Refresh'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {feedsData.data.map((feed) => (
                <div key={feed._id} className="relative group">
                  <FeedCard feed={feed} />

                  {/* Action buttons overlay */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="flex gap-2">
                      <Button
                        as={Link}
                        to={`/edit-feed/${feed._id}`}
                        variant="secondary"
                        size="sm"
                        className="bg-white/90 hover:bg-white shadow-md"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        className="bg-red-500/90 hover:bg-red-600 shadow-md"
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this feed?')) {
                            // TODO: Implement delete functionality
                            console.log('Delete feed:', feed._id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination can be added later when backend supports it */}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <svg className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" viewBox="0 0 24 24" fill="none">
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No feeds yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">You haven't created any feeds yet. Start sharing your thoughts!</p>
              <Button as={Link} to="/create-feed">
                Create Your First Feed
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyFeeds;
