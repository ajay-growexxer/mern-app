#!/usr/bin/env node

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Set default values if not provided
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-app';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'super-jwt-key';

console.log('🚀 Starting Database Migration');
console.log('================================');
console.log(`Database: ${process.env.MONGODB_URI}`);
console.log(`JWT Secret: ${process.env.JWT_SECRET}`);
console.log('================================\n');

// Import and run the migration
const { runMigration } = require('./001_initial_setup');

runMigration();
