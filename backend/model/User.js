const mongoose = require("mongoose");
const {v4:uuidv4}=require("uuid");

const userSchema=new mongoose.Schema({
    _id:{type:String,default:uuidv4,required:true},
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,unique:true,lowercase:true,trim:true},
    password:{type:String,required:true,minlength:6},
    isDeleted:{type:Boolean,default:false},
    createdAt:{type:Date,default:Date.now},
    updatedAt:{type:Date,default:Date.now},
});

// Indexes
userSchema.index({ name: 1 });
userSchema.index({ email: 1 });
userSchema.index({ isDeleted: 1 });

// Pre-save middleware to update updatedAt
userSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

// Method to exclude password from JSON output
userSchema.methods.toJSON = function() {
    const userObject = this.toObject();
    delete userObject.password;
    return userObject;
};

const User=mongoose.model('User',userSchema);

module.exports=User;