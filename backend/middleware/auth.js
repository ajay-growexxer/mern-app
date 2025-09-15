const User=require('../model/User');
const { verifyToken } = require('../util/jwt');
const {getAsync,setExAsync}=require('../redis');

const authenticateToken=async(req,res,next)=>{
    try {
        const authHeader = req.headers.authorization;
        if(!authHeader){
            return res.status(401).json({
                success: false,
                message:'Unauthorized - No token provided'
            });
        }

        // Extract token from "Bearer <token>"
        const token = authHeader.startsWith('Bearer ')
            ? authHeader.slice(7)
            : authHeader;

        if(!token){
            return res.status(401).json({
                success: false,
                message:'Unauthorized - Invalid token format'
            });
        }

        console.log('authenticateToken', token);
        const isBlacklisted = await getAsync(`blacklist:${token}`);
        if (isBlacklisted) {
          return res.status(401).json({
            success: false,
            message: 'Token has been revoked'
          });
        }
        const decoded=await verifyToken(token);
        console.log('decoded ',decoded);

        if (!decoded._id) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token - missing user ID'
            });
        }

        const cachedUser=await getAsync(`user:${decoded._id}`);
        let user;

        if(cachedUser){
            user=JSON.parse(cachedUser);
        }else{
            user=await User.findById(decoded._id);
            if (user) {
              // Cache user data for 10 minutes
              await setExAsync(`user:${decoded._id}`, 600, JSON.stringify(user));
            }
        }

        if(!user){
            return res.status(401).json({
                success: false,
                message: 'Invalid token - user not found'
            });
        }
        req.user=user;
        next();
  }catch(error){
    console.error('Authentication error:', error);

    // Handle specific JWT errors
    if (error.message === 'Token has expired') {
        return res.status(401).json({
            success: false,
            message: 'Token has expired'
        });
    } else if (error.message === 'Invalid token') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Authentication error'
      });
}
}

// Simple authorization middleware - can be extended as needed
const authorizeUser=(req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }
    next();
}

module.exports={
    authenticateToken,
    authorizeUser
}
