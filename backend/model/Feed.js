const mongoose = require("mongoose");
const { v4: uuidv4 } = require('uuid');

const feedSchema = new mongoose.Schema({
    _id: { type: String, default: uuidv4, required: true },
    authorId: { type: String, ref: 'User', required: true },
    authorName: { type: String, required: true },
    title: { type: String, required: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 2000 },
    tags: [{ type: String, maxlength: 50 }],
    visibility: {
        type: String,
        enum: ["public", "private"],
        default: "public"
    },
    likes: [{
        userId: { type: String, ref: 'User', required: true },
        likedAt: { type: Date, default: Date.now }
    }],
    comments: [{
        _id: { type: String, default: uuidv4 },
        authorId: { type: String, ref: 'User', required: true },
        authorName: { type: String, required: true },
        content: { type: String, required: true, maxlength: 500 },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
    }],
    isActive: { type: Boolean, default: true },
    isPinned: { type: Boolean, default: false },
    engagement: {
        totalLikes: { type: Number, default: 0 },
        totalComments: { type: Number, default: 0 },
        totalViews: { type: Number, default: 0 },
        lastActivity: { type: Date, default: Date.now }
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Indexes for better query performance
feedSchema.index({ authorId: 1 });
feedSchema.index({ visibility: 1 });
feedSchema.index({ tags: 1 });
feedSchema.index({ createdAt: -1 });
feedSchema.index({ isActive: 1, isPinned: 1, createdAt: -1 });
feedSchema.index({ "engagement.lastActivity": -1 });

// Text search index
feedSchema.index({
    title: "text",
    content: "text",
    tags: "text"
});

// Virtual for like count
feedSchema.virtual('likeCount').get(function() {
    return this.likes.length;
});

// Virtual for comment count
feedSchema.virtual('commentCount').get(function() {
    return this.comments.length;
});

// Virtual for total engagement
feedSchema.virtual('totalEngagement').get(function() {
    return this.likes.length + this.comments.length + this.engagement.totalViews;
});

// Pre-save middleware to update timestamps and engagement counts
feedSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    this.engagement.totalLikes = this.likes.length;
    this.engagement.totalComments = this.comments.length;
    this.engagement.lastActivity = Date.now();
    next();
});

// Method to add a like
feedSchema.methods.addLike = function(userId) {
    const existingLike = this.likes.find(like => like.userId === userId);
    if (!existingLike) {
        this.likes.push({ userId, likedAt: Date.now() });
        return true;
    }
    return false;
};

// Method to remove a like
feedSchema.methods.removeLike = function(userId) {
    const likeIndex = this.likes.findIndex(like => like.userId === userId);
    if (likeIndex > -1) {
        this.likes.splice(likeIndex, 1);
        return true;
    }
    return false;
};

// Method to add a comment
feedSchema.methods.addComment = function(authorId, authorName, content) {
    const comment = {
        _id: uuidv4(),
        authorId,
        authorName,
        content,
        createdAt: Date.now(),
        updatedAt: Date.now(),
    };
    this.comments.push(comment);
    return comment;
};

// Method to check if user can view the feed
feedSchema.methods.canView = function(userId) {
    if (this.visibility === 'public') return true;
    if (this.visibility === 'private' && this.authorId === userId) return true;
    return false;
};

// Static method to get feeds for a user
feedSchema.statics.getFeedsForUser = function(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    return this.find({
        isActive: true,
        $or: [
            { visibility: 'public' },
            { visibility: 'private', authorId: userId },
        ]
    })
    .sort({ isPinned: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('authorId', 'name email')
    .exec();
};

// Static method to search feeds
feedSchema.statics.searchFeeds = function(query, userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    return this.find({
        isActive: true,
        $text: { $search: query },
        $or: [
            { visibility: 'public' },
            { visibility: 'private', authorId: userId },
        ]
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('authorId', 'name email')
    .exec();
};

const Feed = mongoose.model('Feed', feedSchema);

module.exports = Feed;
