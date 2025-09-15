const feedService = require('./service');

/**
 * Create a new feed post
 */
const createFeed = async (req, res) => {
    try {
        const { title, content, tags, visibility } = req.body;
        const authorId = req.user._id;
        const authorName = req.user.name;

        const feedData = {
            authorId,
            authorName,
            title,
            content,
            tags: tags || [],
            visibility: visibility || 'public'
        };

        const feed = await feedService.createFeed(feedData);

        res.status(201).json({
            success: true,
            message: 'Feed post created successfully',
            data: feed
        });
    } catch (error) {
        console.error('Create feed error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create feed post',
            error: error.message
        });
    }
};

/**
 * Get all feeds with pagination
 */
const getAllFeeds = async (req, res) => {
    try {
        const userId = req.user._id;
        const { page = 1, limit = 10, search } = req.query;

        let feeds;
        if (search) {
            feeds = await feedService.searchFeeds(search, userId, parseInt(page), parseInt(limit));
        } else {
            feeds = await feedService.getFeedsForUser(userId, parseInt(page), parseInt(limit));
        }

        res.status(200).json({
            success: true,
            message: 'Feeds retrieved successfully',
            data: feeds
        });
    } catch (error) {
        console.error('Get feeds error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve feeds',
            error: error.message
        });
    }
};

/**
 * Get a specific feed by ID
 */
const getFeedById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const feed = await feedService.getFeedById(id, userId);

        if (!feed) {
            return res.status(404).json({
                success: false,
                message: 'Feed not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Feed retrieved successfully',
            data: feed
        });
    } catch (error) {
        console.error('Get feed by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve feed',
            error: error.message
        });
    }
};

/**
 * Update a feed post
 */
const updateFeed = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, tags, visibility } = req.body;
        const userId = req.user._id;

        const updateData = {
            title,
            content,
            tags: tags || [],
            visibility: visibility || 'public'
        };

        const feed = await feedService.updateFeed(id, userId, updateData);

        if (!feed) {
            return res.status(404).json({
                success: false,
                message: 'Feed not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Feed updated successfully',
            data: feed
        });
    } catch (error) {
        console.error('Update feed error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update feed',
            error: error.message
        });
    }
};

/**
 * Delete a feed post
 */
const deleteFeed = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const result = await feedService.deleteFeed(id, userId);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Feed not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Feed deleted successfully'
        });
    } catch (error) {
        console.error('Delete feed error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete feed',
            error: error.message
        });
    }
};

/**
 * Like a feed post
 */
const likeFeed = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const result = await feedService.likeFeed(id, userId);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Feed not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: result.liked ? 'Feed liked successfully' : 'Feed unliked successfully',
            data: { liked: result.liked, likeCount: result.likeCount }
        });
    } catch (error) {
        console.error('Like feed error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to like feed',
            error: error.message
        });
    }
};

/**
 * Add a comment to a feed post
 */
const addComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const userId = req.user._id;
        const authorName = req.user.name;

        const comment = await feedService.addComment(id, userId, authorName, content);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Feed not found or unauthorized'
            });
        }

        res.status(201).json({
            success: true,
            message: 'Comment added successfully',
            data: comment
        });
    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add comment',
            error: error.message
        });
    }
};

/**
 * Get user's own feeds
 */
const getMyFeeds = async (req, res) => {
    try {
        const userId = req.user._id;
        const { page = 1, limit = 10 } = req.query;

        const feeds = await feedService.getUserFeeds(userId, parseInt(page), parseInt(limit));

        res.status(200).json({
            success: true,
            message: 'Your feeds retrieved successfully',
            data: feeds
        });
    } catch (error) {
        console.error('Get my feeds error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve your feeds',
            error: error.message
        });
    }
};

/**
 * Pin/unpin a feed post
 */
const togglePinFeed = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const result = await feedService.togglePinFeed(id, userId);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: 'Feed not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: result.pinned ? 'Feed pinned successfully' : 'Feed unpinned successfully',
            data: { pinned: result.pinned }
        });
    } catch (error) {
        console.error('Toggle pin feed error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to toggle pin feed',
            error: error.message
        });
    }
};

module.exports = {
    createFeed,
    getAllFeeds,
    getFeedById,
    updateFeed,
    deleteFeed,
    likeFeed,
    addComment,
    getMyFeeds,
    togglePinFeed
};
