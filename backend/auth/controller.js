const authService=require('./service');
const User=require('../model/User');

const register=async(req,res)=>{
    try{
        const user=await authService.registerUser(req.body);
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const login=async(req,res)=>{
    try{
        const {email,password}=req.body;
        const result=await authService.loginUser(email,password);
        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token: result.token,
                user: result.user
            }
        });
    }catch(error){
        res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

const logout = async (req, res) => {
    try {
      const token = req.headers.authorization;
      const result = await authService.logoutUser(token);
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };

module.exports={
    register,
    login,
    logout
}