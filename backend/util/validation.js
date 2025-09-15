const { body, validationResult } = require('express-validator');

// Validation middleware to handle validation results
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg,
                value: error.value
            }))
        });
    }
    next();
};

// Auth validation rules
const authValidation = {
    // Register validation
    register: [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Name is required')
            .isLength({ min: 3, max: 50 })
            .withMessage('Name must be between 2 and 50 characters'),

        body('email')
            .trim()
            .notEmpty()
            .withMessage('Email is required')
            .isEmail()
            .withMessage('Please provide a valid email address')
            .normalizeEmail(),

        body('password')
            .notEmpty()
            .withMessage('Password is required')
            .isLength({ min: 6, max: 128 })
            .withMessage('Password must be between 6 and 128 characters')
            .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
            .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),

        handleValidationErrors
    ],

    // Login validation
    login: [
        body('email')
            .trim()
            .notEmpty()
            .withMessage('Email is required')
            .isEmail()
            .withMessage('Please provide a valid email address')
            .normalizeEmail(),

        body('password')
            .notEmpty()
            .withMessage('Password is required')
            .isLength({ min: 1 })
            .withMessage('Password cannot be empty'),

        handleValidationErrors
    ]
};

// Feed validation rules (for future use)
const feedValidation = {
    // Create feed validation
    createFeed: [
        body('title')
            .trim()
            .notEmpty()
            .withMessage('Title is required')
            .isLength({ min: 1, max: 200 })
            .withMessage('Title must be between 1 and 200 characters'),

        body('content')
            .trim()
            .notEmpty()
            .withMessage('Content is required')
            .isLength({ min: 1, max: 2000 })
            .withMessage('Content must be between 1 and 2000 characters'),

        body('tags')
            .optional()
            .isArray()
            .withMessage('Tags must be an array')
            .custom((tags) => {
                if (tags && tags.length > 10) {
                    throw new Error('Maximum 10 tags allowed');
                }
                if (tags) {
                    for (const tag of tags) {
                        if (typeof tag !== 'string' || tag.length > 50) {
                            throw new Error('Each tag must be a string with maximum 50 characters');
                        }
                    }
                }
                return true;
            }),

        body('visibility')
            .optional()
            .isIn(['public', 'private'])
            .withMessage('Visibility must be either "public" or "private"'),

        handleValidationErrors
    ],

    // Update feed validation
    updateFeed: [
        body('title')
            .optional()
            .trim()
            .isLength({ min: 1, max: 200 })
            .withMessage('Title must be between 1 and 200 characters'),

        body('content')
            .optional()
            .trim()
            .isLength({ min: 1, max: 2000 })
            .withMessage('Content must be between 1 and 2000 characters'),

        body('tags')
            .optional()
            .isArray()
            .withMessage('Tags must be an array')
            .custom((tags) => {
                if (tags && tags.length > 10) {
                    throw new Error('Maximum 10 tags allowed');
                }
                if (tags) {
                    for (const tag of tags) {
                        if (typeof tag !== 'string' || tag.length > 50) {
                            throw new Error('Each tag must be a string with maximum 50 characters');
                        }
                    }
                }
                return true;
            }),

        body('visibility')
            .optional()
            .isIn(['public', 'private'])
            .withMessage('Visibility must be either "public" or "private"'),

        handleValidationErrors
    ],

    // Add comment validation
    addComment: [
        body('content')
            .trim()
            .notEmpty()
            .withMessage('Comment content is required')
            .isLength({ min: 1, max: 500 })
            .withMessage('Comment must be between 1 and 500 characters'),

        handleValidationErrors
    ]
};

// User validation rules
const userValidation = {
    // Update user validation
    updateUser: [
        body('name')
            .trim()
            .isLength({ min: 2, max: 20 })
            .withMessage('Name must be between 2 and 20 characters'),

        handleValidationErrors
    ]
};

// Query parameter validation
const queryValidation = {
    // Pagination validation
    pagination: [
        body('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer'),

        body('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100'),

        handleValidationErrors
    ],

    // Search validation
    search: [
        body('search')
            .optional()
            .trim()
            .isLength({ max: 100 })
            .withMessage('Search term must not exceed 100 characters')
            .matches(/^[a-zA-Z0-9\s@._-]*$/)
            .withMessage('Search term contains invalid characters'),

        handleValidationErrors
    ]
};

module.exports = {
    authValidation,
    feedValidation,
    userValidation,
    queryValidation,
    handleValidationErrors
};