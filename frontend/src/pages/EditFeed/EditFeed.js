import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { feedService } from '../../services/feedService';
import Button from '../../components/UI/Button/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner/LoadingSpinner';
import toast from 'react-hot-toast';

const EditFeed = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feed, setFeed] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError: setFormError,
    clearErrors,
    setValue
  } = useForm({
    defaultValues: {
      title: '',
      content: '',
      category: 'other',
      tags: '',
    }
  });

  // Fetch feed data
  useEffect(() => {
    const fetchFeed = async () => {
      if (!id) return;

      try {
        setIsLoading(true);
        setError(null);

        const response = await feedService.getFeedById(id);
        console.log('EditFeed API Response:', response);

        const feedData = response.data;

        if (!feedData) {
          throw new Error('No feed data received');
        }

        setFeed(feedData);
        setValue('title', feedData.title || '');
        setValue('content', feedData.content || '');
        setValue('category', feedData.category || 'other');
        setValue('tags', feedData.tags?.join(', ') || '');
      } catch (err) {
        setError(err.message || 'Failed to fetch feed');
        toast.error(err.message || 'Failed to fetch feed');
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeed();
  }, [id, setValue]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    clearErrors();

    try {
      const feedData = {
        ...data,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : []
      };

      const response = await feedService.updateFeed(id, feedData);

      if (response.success) {
        toast.success('Feed updated successfully!');
        navigate('/my-feeds');
      } else {
        throw new Error(response.message || 'Failed to update feed');
      }
    } catch (error) {
      const errorMessage = error.message || 'Failed to update feed';
      setFormError('root', {
        type: 'manual',
        message: errorMessage
      });
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    { value: 'technology', label: 'Technology' },
    { value: 'business', label: 'Business' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'health', label: 'Health' },
    { value: 'education', label: 'Education' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'sports', label: 'Sports' },
    { value: 'other', label: 'Other' }
  ];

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
            <p className="text-gray-600 dark:text-gray-400 mb-8">The feed you're trying to edit doesn't exist or you don't have permission to edit it.</p>
            <Button onClick={() => navigate('/my-feeds')}>
              Back to My Feeds
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Edit Feed</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Update your feed content and settings
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            {errors.root && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                <p className="text-red-600 dark:text-red-400">{errors.root.message}</p>
              </div>
            )}

            <div className="mb-6">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Title *
              </label>
              <input
                id="title"
                type="text"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                  errors.title
                    ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400`}
                placeholder="Enter a compelling title for your feed"
                {...register('title', {
                  required: 'Title is required',
                  minLength: {
                    value: 5,
                    message: 'Title must be at least 5 characters'
                  },
                  maxLength: {
                    value: 100,
                    message: 'Title must be less than 100 characters'
                  }
                })}
              />
              {errors.title && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.title.message}</p>
              )}
            </div>

            <div className="mb-6">
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Content *
              </label>
              <textarea
                id="content"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-vertical ${
                  errors.content
                    ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20'
                    : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400`}
                placeholder="Write your feed content here..."
                rows={12}
                {...register('content', {
                  required: 'Content is required',
                  minLength: {
                    value: 50,
                    message: 'Content must be at least 50 characters'
                  },
                  maxLength: {
                    value: 5000,
                    message: 'Content must be less than 5000 characters'
                  }
                })}
              />
              {errors.content && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.content.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  id="category"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  {...register('category')}
                >
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tags
                </label>
                <input
                  id="tags"
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  placeholder="Enter tags separated by commas"
                  {...register('tags')}
                />
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Separate multiple tags with commas (e.g., react, javascript, web)
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate('/my-feeds')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Feed'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditFeed;
