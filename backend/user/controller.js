const userService = require('./service');

/**
 * Get logged-in user details
 */
const getLoggedInUserData = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await userService.getLoggedInUserData(userId);

        res.status(200).json({
            success: true,
            message: 'User details retrieved successfully',
            data: user
        });
    } catch (error) {
        console.error('Get user data error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve user details',
            error: error.message
        });
    }
};

/**
 * Update user details
 */
const updateUserDetails = async (req, res) => {
    try {
        const userId = req.user._id;
        const { name, email } = req.body;

        // Validate that at least one field is provided
        if (!name && !email) {
            return res.status(400).json({
                success: false,
                message: 'At least one field (name or email) must be provided for update'
            });
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;

        const updatedUser = await userService.updateUserDetails(userId, updateData);

        res.status(200).json({
            success: true,
            message: 'User details updated successfully',
            data: updatedUser
        });
    } catch (error) {
        console.error('Update user details error:', error);

        if (error.message.includes('not found')) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (error.message.includes('already exists')) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update user details',
            error: error.message
        });
    }
};

module.exports = {
    getLoggedInUserData,
    updateUserDetails
};
