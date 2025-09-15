import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { feedService } from '../../services/feedService';
import Button from '../../components/UI/Button/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner/LoadingSpinner';
import FeedCard from '../../components/Feed/FeedCard/FeedCard';
import SearchBar from '../../components/UI/SearchBar/SearchBar';
import CategoryFilter from '../../components/UI/CategoryFilter/CategoryFilter';
import Pagination from '../../components/UI/Pagination/Pagination';
import toast from 'react-hot-toast';

const Home = () => {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [feedsData, setFeedsData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch feeds function
  const fetchFeeds = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = {
        page,
        limit: 12,
        ...(category !== 'all' && { category }),
        ...(search && { search })
      };

      const response = await feedService.getAllFeeds(params);
      console.log('Home API Response:', response);
      setFeedsData(response);
    } catch (err) {
      console.log("heree")
      setError(err.message || 'Failed to fetch feeds');
      toast.error(err.message || 'Failed to fetch feeds');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch feeds when dependencies change
  useEffect(() => {
    console.log("heree4")
    fetchFeeds();
  }, [page, category, search]);

  const handleSearch = (searchTerm) => {
    setSearch(searchTerm);
    setPage(1); // Reset to first page when searching
  };

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setPage(1); // Reset to first page when changing category
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'technology', label: 'Technology' },
    { value: 'business', label: 'Business' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'health', label: 'Health' },
    { value: 'education', label: 'Education' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'sports', label: 'Sports' },
    { value: 'other', label: 'Other' }
  ];

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Something went wrong</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">Unable to load feeds. Please try again.</p>
            <Button onClick={fetchFeeds}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-800 dark:to-gray-900 py-20">
        <div className="container">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Discover Amazing <span className="text-primary-600 dark:text-primary-400">Content</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              Explore feeds and articles from creators around the world.
              Share your thoughts and connect with like-minded people.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="primary" size="lg" as={Link} to="/register">
                Get Started
              </Button>
              <Button variant="ghost" size="lg" as={Link} to="/dashboard">
                Explore Feeds
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-12 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <SearchBar
                  value={searchInput}
                  onChange={setSearchInput}
                  onSearch={handleSearch}
                  placeholder="Search feeds and articles..."
                />
              </div>
              <div className="lg:w-64">
                <CategoryFilter
                  categories={categories}
                  selectedCategory={category}
                  onCategoryChange={handleCategoryChange}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feeds Section */}
      <section className="py-12">
        <div className="container">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {search ? `Search Results for "${search}"` : 'Latest Feeds'}
            </h2>
            {feedsData?.data && (
              <p className="text-gray-600 dark:text-gray-400">
                {feedsData.data.length} feeds found
              </p>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" text="Loading feeds..." />
            </div>
          ) : feedsData?.data?.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {feedsData.data.map((feed) => (
                  <FeedCard key={feed._id} feed={feed} />
                ))}
              </div>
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
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No feeds found</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {search
                    ? `No feeds match your search for "${search}"`
                    : 'No feeds available at the moment'
                  }
                </p>
                {!search && (
                  <Button as={Link} to="/create-feed">
                    Create First Feed
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
