const Feed = require('../model/Feed');
const { getAsync, setExAsync, delAsync, keysAsync } = require('../redis');

class FeedService {
    constructor() {
        this.cacheExpiry = 300; // 5 minutes
    }

    /**
     * Create a new feed post
     */
    async createFeed(feedData) {
        try {
            const feed = new Feed(feedData);
            const savedFeed = await feed.save();

            // Invalidate relevant caches
            await this.invalidateUserCaches(feedData.authorId);
            await this.invalidateGlobalCaches();

            return savedFeed;
        } catch (error) {
            throw new Error(`Failed to create feed: ${error.message}`);
        }
    }

    /**
     * Get feeds for a user with caching
     */
    async getFeedsForUser(userId, page = 1, limit = 10) {
        try {
            const cacheKey = `feeds:user:${userId}:page:${page}:limit:${limit}`;

            // Try to get from cache first
            const cachedData = await getAsync(cacheKey);
            if (cachedData) {
                return JSON.parse(cachedData);
            }

            // Get from database
            const feeds = await Feed.getFeedsForUser(userId, page, limit);

            // Cache the result
            await setExAsync(cacheKey, this.cacheExpiry, JSON.stringify(feeds));

            return feeds;
        } catch (error) {
            throw new Error(`Failed to get feeds for user: ${error.message}`);
        }
    }

    /**
     * Search feeds with caching
     */
    async searchFeeds(query, userId, page = 1, limit = 10) {
        try {
            const cacheKey = `feeds:search:${query}:user:${userId}:page:${page}:limit:${limit}`;

            // Try to get from cache first
            const cachedData = await getAsync(cacheKey);
            if (cachedData) {
                return JSON.parse(cachedData);
            }

            // Get from database
            const feeds = await Feed.searchFeeds(query, userId, page, limit);

            // Cache the result
            await setExAsync(cacheKey, this.cacheExpiry, JSON.stringify(feeds));

            return feeds;
        } catch (error) {
            throw new Error(`Failed to search feeds: ${error.message}`);
        }
    }

    /**
     * Get a specific feed by ID with caching
     */
    async getFeedById(feedId, userId) {
        try {
            const cacheKey = `feed:${feedId}:user:${userId}`;

            // Try to get from cache first
            const cachedData = await getAsync(cacheKey);
            if (cachedData) {
                return JSON.parse(cachedData);
            }

            // Get from database
            const feed = await Feed.findById(feedId)
                .populate('authorId', 'name email')
                .exec();

            if (!feed) {
                return null;
            }

            // Check if user can view the feed
            if (!feed.canView(userId)) {
                return null;
            }

            // Cache the result
            await setExAsync(cacheKey, this.cacheExpiry, JSON.stringify(feed));

            return feed;
        } catch (error) {
            throw new Error(`Failed to get feed by ID: ${error.message}`);
        }
    }

    /**
     * Update a feed post
     */
    async updateFeed(feedId, userId, updateData) {
        try {
            const feed = await Feed.findById(feedId);

            if (!feed) {
                return null;
            }

            // Check if user is the author
            if (feed.authorId !== userId) {
                return null;
            }

            // Update the feed
            Object.assign(feed, updateData);
            const updatedFeed = await feed.save();

            // Invalidate caches
            await this.invalidateFeedCaches(feedId);
            await this.invalidateUserCaches(userId);
            await this.invalidateGlobalCaches();

            return updatedFeed;
        } catch (error) {
            throw new Error(`Failed to update feed: ${error.message}`);
        }
    }

    /**
     * Delete a feed post (soft delete)
     */
    async deleteFeed(feedId, userId) {
        try {
            const feed = await Feed.findById(feedId);

            if (!feed) {
                return null;
            }

            // Check if user is the author
            if (feed.authorId !== userId) {
                return null;
            }

            // Soft delete
            feed.isActive = false;
            await feed.save();

            // Invalidate caches
            await this.invalidateFeedCaches(feedId);
            await this.invalidateUserCaches(userId);
            await this.invalidateGlobalCaches();

            return true;
        } catch (error) {
            throw new Error(`Failed to delete feed: ${error.message}`);
        }
    }

    /**
     * Like/unlike a feed post
     */
    async likeFeed(feedId, userId) {
        try {
            const feed = await Feed.findById(feedId);

            if (!feed) {
                return null;
            }

            // Check if user can view the feed
            if (!feed.canView(userId)) {
                return null;
            }

            const existingLike = feed.likes.find(like => like.userId === userId);
            let liked;

            if (existingLike) {
                // Unlike
                feed.removeLike(userId);
                liked = false;
            } else {
                // Like
                feed.addLike(userId);
                liked = true;
            }

            await feed.save();

            // Invalidate caches
            await this.invalidateFeedCaches(feedId);
            await this.invalidateUserCaches(userId);

            return {
                liked,
                likeCount: feed.likes.length
            };
        } catch (error) {
            throw new Error(`Failed to like feed: ${error.message}`);
        }
    }

    /**
     * Add a comment to a feed post
     */
    async addComment(feedId, userId, authorName, content) {
        try {
            const feed = await Feed.findById(feedId);

            if (!feed) {
                return null;
            }

            // Check if user can view the feed
            if (!feed.canView(userId)) {
                return null;
            }

            const comment = feed.addComment(userId, authorName, content);
            await feed.save();

            // Invalidate caches
            await this.invalidateFeedCaches(feedId);
            await this.invalidateUserCaches(userId);

            return comment;
        } catch (error) {
            throw new Error(`Failed to add comment: ${error.message}`);
        }
    }

    /**
     * Get user's own feeds
     */
    async getUserFeeds(userId, page = 1, limit = 10) {
        try {
            const cacheKey = `feeds:my:${userId}:page:${page}:limit:${limit}`;

            // Try to get from cache first
            const cachedData = await getAsync(cacheKey);
            if (cachedData) {
                return JSON.parse(cachedData);
            }

            // Get from database
            const feeds = await Feed.find({
                authorId: userId,
                isActive: true
            })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('authorId', 'name email')
            .exec();

            // Cache the result
            await setExAsync(cacheKey, this.cacheExpiry, JSON.stringify(feeds));

            return feeds;
        } catch (error) {
            throw new Error(`Failed to get user feeds: ${error.message}`);
        }
    }

    /**
     * Toggle pin status of a feed post
     */
    async togglePinFeed(feedId, userId) {
        try {
            const feed = await Feed.findById(feedId);

            if (!feed) {
                return null;
            }

            // Check if user is the author
            if (feed.authorId !== userId) {
                return null;
            }

            feed.isPinned = !feed.isPinned;
            await feed.save();

            // Invalidate caches
            await this.invalidateFeedCaches(feedId);
            await this.invalidateUserCaches(userId);
            await this.invalidateGlobalCaches();

            return {
                pinned: feed.isPinned
            };
        } catch (error) {
            throw new Error(`Failed to toggle pin feed: ${error.message}`);
        }
    }

    /**
     * Get feed statistics
     */
    async getFeedStats(userId) {
        try {
            const cacheKey = `feed:stats:${userId}`;

            // Try to get from cache first
            const cachedData = await getAsync(cacheKey);
            if (cachedData) {
                return JSON.parse(cachedData);
            }

            const stats = await Feed.aggregate([
                {
                    $match: {
                        authorId: userId,
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalPosts: { $sum: 1 },
                        totalLikes: { $sum: { $size: '$likes' } },
                        totalComments: { $sum: { $size: '$comments' } },
                        totalViews: { $sum: '$engagement.totalViews' }
                    }
                }
            ]);

            const result = stats[0] || {
                totalPosts: 0,
                totalLikes: 0,
                totalComments: 0,
                totalViews: 0
            };

            // Cache the result
            await setExAsync(cacheKey, this.cacheExpiry, JSON.stringify(result));

            return result;
        } catch (error) {
            throw new Error(`Failed to get feed stats: ${error.message}`);
        }
    }

    /**
     * Invalidate feed-specific caches
     */
    async invalidateFeedCaches(feedId) {
        try {
            const pattern = `feed:${feedId}:*`;
            const keys = await keysAsync(pattern);
            if (keys.length > 0) {
                await delAsync(...keys);
            }
        } catch (error) {
            console.error('Error invalidating feed caches:', error);
        }
    }

    /**
     * Invalidate user-specific caches
     */
    async invalidateUserCaches(userId) {
        try {
            const patterns = [
                `feeds:user:${userId}:*`,
                `feeds:my:${userId}:*`,
                `feeds:search:*:user:${userId}:*`,
                `feed:stats:${userId}`
            ];

            for (const pattern of patterns) {
                const keys = await keysAsync(pattern);
                if (keys.length > 0) {
                    await delAsync(...keys);
                }
            }
        } catch (error) {
            console.error('Error invalidating user caches:', error);
        }
    }

    /**
     * Invalidate global caches
     */
    async invalidateGlobalCaches() {
        try {
            const patterns = [
                'feeds:user:*',
                'feeds:search:*',
                'feeds:my:*'
            ];

            for (const pattern of patterns) {
                const keys = await keysAsync(pattern);
                if (keys.length > 0) {
                    await delAsync(...keys);
                }
            }
        } catch (error) {
            console.error('Error invalidating global caches:', error);
        }
    }
}

module.exports = new FeedService();
