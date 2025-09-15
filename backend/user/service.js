const User = require('../model/User');
const { getAsync, setExAsync, delAsync } = require('../redis');

/**
 * Get logged-in user details
 */
const getLoggedInUserData = async (userId) => {
    const cacheKey = `user:${userId}`;

    try {
        // Try to get from cache first
        const cachedData = await getAsync(cacheKey);
        if (cachedData) {
            console.log('User data retrieved from cache');
            return JSON.parse(cachedData);
        }

        // Get from database
        const user = await User.findById(userId).select('-password');
        if (!user) {
            throw new Error('User not found');
        }

        // Check if user is deleted
        if (user.isDeleted) {
            throw new Error('User account has been deleted');
        }

        const userData = {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };

        // Cache the result for 10 minutes
        await setExAsync(cacheKey, 600, JSON.stringify(userData));
        console.log('User data cached');

        return userData;
    } catch (error) {
        throw new Error(`Error fetching user data: ${error.message}`);
    }
};

/**
 * Update user details
 */
const updateUserDetails = async (userId, updateData) => {
    try {
        const user = await User.findOne({ _id: userId, isDeleted: false });
        if (!user) {
            throw new Error('User not found');
        }

        // Update user fields
        if (updateData.name) user.name = updateData.name;

        user.updatedAt = new Date();
        await user.save();

        // Invalidate cache
        await delAsync(`user:${userId}`);
        console.log(`User cache cleared for userId: ${userId}`);

        // Return updated user data (without password)
        const updatedUser = {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        };

        return updatedUser;
    } catch (error) {
        throw new Error(`Error updating user details: ${error.message}`);
    }
};

module.exports = {
    getLoggedInUserData,
    updateUserDetails
};
