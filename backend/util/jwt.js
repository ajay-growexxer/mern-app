const jwt = require('jsonwebtoken');

const generateToken = (data) => {
    try {
        const secret = process.env.JWT_SECRET || 'super-jwt-key';
        console.log('JWT Secret being used:', secret);
        return jwt.sign(data, secret, {algorithm: 'HS256', expiresIn:'1h'});
    } catch (error) {
        console.error('Error generating token:', error);
        throw new Error('Failed to generate token');
    }
}

const verifyToken = (token) => {
    try {
        const secret = process.env.JWT_SECRET || 'super-jwt-key';
        console.log('JWT Secret for verification:', secret);
        return jwt.verify(token, secret);
    } catch (error) {
        console.error('Error verifying token:', error);

        if (error.name === 'TokenExpiredError') {
            throw new Error('Token has expired');
        } else if (error.name === 'JsonWebTokenError') {
            throw new Error('Invalid token');
        } else if (error.name === 'NotBeforeError') {
            throw new Error('Token not active');
        } else {
            throw new Error('Failed to verify token');
        }
    }
}

module.exports={
    generateToken,
    verifyToken
}