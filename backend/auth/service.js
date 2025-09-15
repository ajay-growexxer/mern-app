const User=require('../model/User');
const bcrypt=require('bcrypt');
const {v4:uuidv4}=require('uuid');
const { generateToken } = require('../util/jwt');
const {setExAsync}=require('../redis');

const registerUser=async(body)=>{
    const {name,email,password}=body;

    // Check if user already exists
    const existingUser=await User.findOne({email});
    if(existingUser){
        throw new Error('User already exists!');
    }

    // Validate password strength
    if(!password || password.length < 6){
        throw new Error('Password must be at least 6 characters long!');
    }

    // Hash password with bcrypt (salt rounds: 12 for better security)
    const hashedPassword=await bcrypt.hash(password, 12);

    // Create user with hashed password
    const user=await User.create({
        _id: uuidv4(),
        name,
        email,
        password: hashedPassword
    });

    return user;
}

const loginUser=async(email,password)=>{
    // Find user by email
    const user = await User.findOne({ email });
    console.log('user',user);
    if(!user){
        throw new Error('Invalid email or password!');
    }

    // Check if user is deleted
    if(user.isDeleted){
        throw new Error('Account has been deactivated!');
    }

    // Compare provided password with hashed password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    console.log('isPasswordCorrect',isPasswordCorrect);
    if(!isPasswordCorrect){
        throw new Error('Invalid email or password!');
    }

    // Generate JWT token
    const token = await generateToken({
        _id: user._id,
        email: user.email,
        name: user.name
    });

    console.log('token',token);
    // Return token and user data (without password)
    return {
        token,
        user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt
        }
    };
}

const logoutUser = async (token) => {
    try {
      // Add token to blacklist in Redis (expires in 24 hours)
      await setExAsync(`blacklist:${token}`, 86400, 'true');
      return { message: 'Logged out successfully' };
    } catch (error) {
      console.error('Error blacklisting token:', error);
      throw new Error('Logout failed');
    }
};

const changePassword = async (userId, currentPassword, newPassword) => {
    try {
        // Find user
        const user = await User.findById(userId);
        if (!user) {
            throw new Error('User not found!');
        }

        // Verify current password
        const isCurrentPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentPasswordCorrect) {
            throw new Error('Current password is incorrect!');
        }

        // Validate new password
        if (!newPassword || newPassword.length < 6) {
            throw new Error('New password must be at least 6 characters long!');
        }

        // Hash new password
        const hashedNewPassword = await bcrypt.hash(newPassword, 12);

        // Update password
        user.password = hashedNewPassword;
        user.updatedAt = new Date();
        await user.save();

        return { message: 'Password changed successfully!' };
    } catch (error) {
        console.error('Error changing password:', error);
        throw error;
    }
};

module.exports={
    registerUser,
    loginUser,
    logoutUser,
    changePassword
}