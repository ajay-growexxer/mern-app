const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const User = require('../model/User');
const Feed = require('../model/Feed');


// Database connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-app', {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000
        });
        console.log('MongoDB connected for migration');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

// Dummy users data
const dummyUsers = [
    {
        name: 'John Doe',
        email: 'john.doe@example.com'
    },
    {
        name: 'Jane Smith',
        email: 'jane.smith@example.com'
    },
    {
        name: 'Mike Johnson',
        email: 'mike.johnson@example.com'
    },
    {
        name: 'Sarah Wilson',
        email: 'sarah.wilson@example.com'
    },
    {
        name: 'David Brown',
        email: 'david.brown@example.com'
    },
    {
        name: 'Lisa Davis',
        email: 'lisa.davis@example.com'
    },
    {
        name: 'Tom Anderson',
        email: 'tom.anderson@example.com'
    },
    {
        name: 'Emma Taylor',
        email: 'emma.taylor@example.com'
    },
    {
        name: 'Chris Miller',
        email: 'chris.miller@example.com'
    },
    {
        name: 'Amy Garcia',
        email: 'amy.garcia@example.com'
    }
];

// Dummy feeds data
const dummyFeeds = [
    {
        title: 'Welcome to our new platform!',
        content: 'We are excited to announce the launch of our new employee management platform. This will help us stay connected and share important updates.',
        tags: ['announcement', 'welcome', 'platform'],
        visibility: 'public'
    },
    {
        title: 'Team building event next Friday',
        content: 'Don\'t forget about our team building event next Friday at 3 PM. We\'ll have pizza and games!',
        tags: ['team', 'event', 'fun'],
        visibility: 'public'
    },
    {
        title: 'New project guidelines',
        content: 'Please review the new project guidelines that have been uploaded to the shared drive. All team members should familiarize themselves with these changes.',
        tags: ['project', 'guidelines', 'update'],
        visibility: 'public'
    },
    {
        title: 'Office hours change',
        content: 'Starting next week, our office hours will be 9 AM to 5 PM. Please adjust your schedules accordingly.',
        tags: ['office', 'hours', 'schedule'],
        visibility: 'public'
    },
    {
        title: 'Holiday party planning',
        content: 'We need volunteers to help plan the annual holiday party. Please let me know if you\'re interested in joining the planning committee.',
        tags: ['holiday', 'party', 'volunteer'],
        visibility: 'public'
    },
    {
        title: 'Remote work policy update',
        content: 'The remote work policy has been updated. Please check your email for the detailed changes and new requirements.',
        tags: ['remote', 'policy', 'update'],
        visibility: 'public'
    },
    {
        title: 'New employee onboarding',
        content: 'We have several new employees joining us this month. Please make them feel welcome and help them get settled in.',
        tags: ['onboarding', 'new', 'employees'],
        visibility: 'public'
    },
    {
        title: 'System maintenance scheduled',
        content: 'Our system will be under maintenance this weekend from Saturday 10 PM to Sunday 6 AM. Please plan accordingly.',
        tags: ['maintenance', 'system', 'downtime'],
        visibility: 'public'
    },
    {
        title: 'Training session next week',
        content: 'We\'ll be conducting a training session on the new software next Tuesday. Attendance is mandatory for all team members.',
        tags: ['training', 'software', 'mandatory'],
        visibility: 'public'
    },
    {
        title: 'Performance review period',
        content: 'The performance review period is starting next month. Please prepare your self-assessments and gather feedback from colleagues.',
        tags: ['performance', 'review', 'assessment'],
        visibility: 'public'
    },
    {
        title: 'Coffee machine is fixed!',
        content: 'Great news! The coffee machine in the break room has been repaired and is working perfectly again.',
        tags: ['coffee', 'break', 'good news'],
        visibility: 'public'
    },
    {
        title: 'Parking lot renovation',
        content: 'The parking lot will be under renovation for the next two weeks. Please use the alternative parking area behind the building.',
        tags: ['parking', 'renovation', 'alternative'],
        visibility: 'public'
    },
    {
        title: 'Lunch and learn session',
        content: 'Join us for a lunch and learn session about cybersecurity best practices. Pizza will be provided!',
        tags: ['lunch', 'learn', 'cybersecurity'],
        visibility: 'public'
    },
    {
        title: 'New benefits package',
        content: 'We\'re excited to announce our new benefits package starting next year. Check your email for details about the enhanced coverage.',
        tags: ['benefits', 'package', 'coverage'],
        visibility: 'public'
    },
    {
        title: 'Office temperature adjustment',
        content: 'We\'ve received feedback about the office temperature. The thermostat has been adjusted to a more comfortable setting.',
        tags: ['office', 'temperature', 'comfort'],
        visibility: 'public'
    },
    {
        title: 'Project deadline reminder',
        content: 'Just a friendly reminder that the Q4 project deadline is approaching. Please ensure all deliverables are completed on time.',
        tags: ['project', 'deadline', 'reminder'],
        visibility: 'public'
    },
    {
        title: 'New security protocols',
        content: 'We\'ve implemented new security protocols. Please review the updated guidelines and ensure compliance.',
        tags: ['security', 'protocols', 'compliance'],
        visibility: 'public'
    },
    {
        title: 'Team meeting moved',
        content: 'The weekly team meeting has been moved from Tuesday to Wednesday at the same time. Please update your calendars.',
        tags: ['meeting', 'schedule', 'calendar'],
        visibility: 'public'
    },
    {
        title: 'Office supplies restocked',
        content: 'All office supplies have been restocked. Please check the supply closet for pens, paper, and other essentials.',
        tags: ['supplies', 'office', 'restocked'],
        visibility: 'public'
    },
    {
        title: 'New software licenses',
        content: 'We\'ve acquired new software licenses for the design team. Please contact IT to get your access set up.',
        tags: ['software', 'licenses', 'design'],
        visibility: 'public'
    },
    {
        title: 'Health and safety inspection',
        content: 'The annual health and safety inspection is scheduled for next week. Please ensure your work areas are clean and organized.',
        tags: ['health', 'safety', 'inspection'],
        visibility: 'public'
    },
    {
        title: 'Company picnic planning',
        content: 'We\'re planning the annual company picnic for next month. Please RSVP by the end of this week.',
        tags: ['picnic', 'company', 'rsvp'],
        visibility: 'public'
    },
    {
        title: 'New parking permits',
        content: 'New parking permits are available at the front desk. Please pick yours up before the end of the week.',
        tags: ['parking', 'permits', 'front desk'],
        visibility: 'public'
    },
    {
        title: 'WiFi password updated',
        content: 'The office WiFi password has been updated for security reasons. Check the bulletin board for the new password.',
        tags: ['wifi', 'password', 'security'],
        visibility: 'public'
    },
    {
        title: 'Meeting room booking system',
        content: 'We\'ve implemented a new meeting room booking system. Please use the online portal to reserve rooms.',
        tags: ['meeting', 'room', 'booking'],
        visibility: 'public'
    },
    {
        title: 'Employee of the month',
        content: 'Congratulations to Sarah for being named employee of the month! Her dedication and hard work have been outstanding.',
        tags: ['congratulations', 'employee', 'month'],
        visibility: 'public'
    },
    {
        title: 'New recycling program',
        content: 'We\'re launching a new recycling program to help reduce our environmental impact. Please participate actively.',
        tags: ['recycling', 'environment', 'program'],
        visibility: 'public'
    },
    {
        title: 'Office hours extension',
        content: 'Due to increased workload, we\'re extending office hours to 7 PM on weekdays. Overtime pay will be provided.',
        tags: ['hours', 'overtime', 'workload'],
        visibility: 'public'
    },
    {
        title: 'New employee handbook',
        content: 'The updated employee handbook is now available online. Please review the new policies and procedures.',
        tags: ['handbook', 'policies', 'procedures'],
        visibility: 'public'
    },
    {
        title: 'Team building survey',
        content: 'Please complete the team building survey by Friday. Your feedback will help us plan better activities.',
        tags: ['survey', 'team', 'feedback'],
        visibility: 'public'
    },
    {
        title: 'Office renovation complete',
        content: 'The office renovation is complete! The new layout looks amazing. Please take a tour of the updated spaces.',
        tags: ['renovation', 'complete', 'tour'],
        visibility: 'public'
    },
    {
        title: 'New project kickoff',
        content: 'We\'re kicking off a new exciting project next week. All team members will receive detailed briefings.',
        tags: ['project', 'kickoff', 'briefing'],
        visibility: 'public'
    },
    {
        title: 'Health insurance update',
        content: 'Our health insurance provider has updated their coverage options. Please review the new plan details.',
        tags: ['insurance', 'health', 'coverage'],
        visibility: 'public'
    },
    {
        title: 'Office party success',
        content: 'Thank you to everyone who made the office party a huge success! We had a great time celebrating together.',
        tags: ['party', 'success', 'celebration'],
        visibility: 'public'
    },
    {
        title: 'New parking spaces',
        content: 'We\'ve added 10 new parking spaces to accommodate our growing team. First come, first served!',
        tags: ['parking', 'spaces', 'team'],
        visibility: 'public'
    },
    {
        title: 'Software training completed',
        content: 'All team members have successfully completed the new software training. Great job everyone!',
        tags: ['training', 'software', 'completed'],
        visibility: 'public'
    },
    {
        title: 'Office temperature fixed',
        content: 'The office temperature issue has been resolved. The HVAC system is now working properly.',
        tags: ['temperature', 'hvac', 'fixed'],
        visibility: 'public'
    },
    {
        title: 'New security badges',
        content: 'New security badges are ready for pickup. Please visit the security desk to get yours.',
        tags: ['security', 'badges', 'pickup'],
        visibility: 'public'
    },
    {
        title: 'Team lunch tomorrow',
        content: 'Don\'t forget about our team lunch tomorrow at 12 PM. We\'ll be going to the new restaurant downtown.',
        tags: ['lunch', 'team', 'restaurant'],
        visibility: 'public'
    },
    {
        title: 'Project milestone achieved',
        content: 'Congratulations to the entire team for achieving this month\'s project milestone ahead of schedule!',
        tags: ['milestone', 'achievement', 'congratulations'],
        visibility: 'public'
    },
    {
        title: 'Office supplies order',
        content: 'We\'re placing a bulk order for office supplies. Please submit your requests by the end of the week.',
        tags: ['supplies', 'order', 'request'],
        visibility: 'public'
    },
    {
        title: 'New employee orientation',
        content: 'New employee orientation sessions will be held every Monday. Please welcome our new team members.',
        tags: ['orientation', 'new', 'employees'],
        visibility: 'public'
    },
    {
        title: 'Office cleaning schedule',
        content: 'The office cleaning schedule has been updated. Deep cleaning will occur every Friday after hours.',
        tags: ['cleaning', 'schedule', 'friday'],
        visibility: 'public'
    },
    {
        title: 'Team building activity',
        content: 'We\'re organizing a team building activity for next month. More details will be shared soon.',
        tags: ['team', 'building', 'activity'],
        visibility: 'public'
    },
    {
        title: 'Office renovation update',
        content: 'The office renovation is progressing well. The new conference room will be ready next week.',
        tags: ['renovation', 'conference', 'room'],
        visibility: 'public'
    },
    {
        title: 'New project guidelines',
        content: 'Updated project guidelines have been published. Please review them before starting new projects.',
        tags: ['guidelines', 'project', 'updated'],
        visibility: 'public'
    },
    {
        title: 'Office hours change',
        content: 'Starting next month, office hours will be 8 AM to 6 PM. Please adjust your schedules accordingly.',
        tags: ['hours', 'schedule', 'change'],
        visibility: 'public'
    },
    {
        title: 'Team meeting agenda',
        content: 'The agenda for this week\'s team meeting has been posted. Please review it before the meeting.',
        tags: ['meeting', 'agenda', 'team'],
        visibility: 'public'
    },
    {
        title: 'New software release',
        content: 'The new version of our software has been released. Please update your systems as soon as possible.',
        tags: ['software', 'release', 'update'],
        visibility: 'public'
    },
    {
        title: 'Office safety reminder',
        content: 'Please remember to follow all safety protocols. Your safety is our top priority.',
        tags: ['safety', 'protocols', 'reminder'],
        visibility: 'public'
    },
    {
        title: 'Team collaboration tools',
        content: 'We\'ve introduced new collaboration tools to improve team communication. Training sessions will be provided.',
        tags: ['collaboration', 'tools', 'communication'],
        visibility: 'public'
    },
    {
        title: 'Office maintenance',
        content: 'Regular office maintenance is scheduled for this weekend. The building will be closed on Sunday.',
        tags: ['maintenance', 'weekend', 'closed'],
        visibility: 'public'
    },
    {
        title: 'New employee benefits',
        content: 'We\'re excited to announce new employee benefits including gym membership and flexible hours.',
        tags: ['benefits', 'gym', 'flexible'],
        visibility: 'public'
    },
    {
        title: 'Project deadline extension',
        content: 'The project deadline has been extended by one week. Please use this time to ensure quality deliverables.',
        tags: ['deadline', 'extension', 'quality'],
        visibility: 'public'
    },
    {
        title: 'Office party planning',
        content: 'We\'re planning the annual office party. Please share your ideas and preferences for the event.',
        tags: ['party', 'planning', 'ideas'],
        visibility: 'public'
    },
    {
        title: 'New security measures',
        content: 'We\'ve implemented new security measures. Please familiarize yourself with the updated protocols.',
        tags: ['security', 'measures', 'protocols'],
        visibility: 'public'
    },
    {
        title: 'Team performance review',
        content: 'Team performance reviews are scheduled for next month. Please prepare your self-assessments.',
        tags: ['performance', 'review', 'assessment'],
        visibility: 'public'
    },
    {
        title: 'Office renovation complete',
        content: 'The office renovation is finally complete! The new space looks amazing and is ready for use.',
        tags: ['renovation', 'complete', 'amazing'],
        visibility: 'public'
    }
];

// Hash password function
const hashPassword = async (password) => {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
};

// Create dummy users
const createDummyUsers = async () => {
    console.log('Creating dummy users...');
    const password = 'Test@1234';
    const hashedPassword = await hashPassword(password);

    const users = [];
    for (const userData of dummyUsers) {
        const user = new User({
            _id: uuidv4(),
            name: userData.name,
            email: userData.email,
            password: hashedPassword,
            isDeleted: false,
            createdAt: new Date(),
            updatedAt: new Date()
        });

        await user.save();
        users.push(user);
        console.log(`Created user: ${userData.name} (${userData.email})`);
    }

    return users;
};

// Create dummy feeds
const createDummyFeeds = async (users) => {
    console.log('Creating dummy feeds...');
    const feeds = [];

    for (let i = 0; i < dummyFeeds.length; i++) {
        const feedData = dummyFeeds[i];
        const randomUser = users[Math.floor(Math.random() * users.length)];

        const feed = new Feed({
            _id: uuidv4(),
            authorId: randomUser._id,
            authorName: randomUser.name,
            title: feedData.title,
            content: feedData.content,
            tags: feedData.tags,
            visibility: feedData.visibility,
            likes: [],
            comments: [],
            isActive: true,
            isPinned: Math.random() < 0.1, // 10% chance of being pinned
            engagement: {
                totalLikes: 0,
                totalComments: 0,
                totalViews: Math.floor(Math.random() * 100),
                lastActivity: new Date()
            },
            createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last 30 days
            updatedAt: new Date()
        });

        await feed.save();
        feeds.push(feed);
        console.log(`Created feed: ${feedData.title}`);
    }

    return feeds;
};

// Add some likes and comments to feeds
const addEngagement = async (users, feeds) => {
    console.log('Adding engagement data...');

    for (const feed of feeds) {
        // Add random likes
        const numLikes = Math.floor(Math.random() * 10);
        const likedUsers = users.sort(() => 0.5 - Math.random()).slice(0, numLikes);

        for (const user of likedUsers) {
            feed.likes.push({
                userId: user._id,
                likedAt: new Date()
            });
        }

        // Add random comments
        const numComments = Math.floor(Math.random() * 5);
        for (let i = 0; i < numComments; i++) {
            const randomUser = users[Math.floor(Math.random() * users.length)];
            const comments = [
                'Great post!',
                'Thanks for sharing!',
                'This is very helpful.',
                'I agree with this.',
                'Good point!',
                'Interesting perspective.',
                'Thanks for the update.',
                'Looking forward to more!',
                'This is exactly what I needed.',
                'Great work!'
            ];

            feed.comments.push({
                _id: uuidv4(),
                authorId: randomUser._id,
                authorName: randomUser.name,
                content: comments[Math.floor(Math.random() * comments.length)],
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }

        // Update engagement counts
        feed.engagement.totalLikes = feed.likes.length;
        feed.engagement.totalComments = feed.comments.length;
        feed.engagement.lastActivity = new Date();

        await feed.save();
    }

    console.log('Engagement data added successfully');
};

// Main migration function
const runMigration = async () => {
    try {
        console.log('Starting database migration...');

        // Connect to database
        await connectDB();

        // Clear existing data
        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Feed.deleteMany({});
        console.log('Existing data cleared');

        // Create dummy users
        const users = await createDummyUsers();
        console.log(`Created ${users.length} users`);

        // Create dummy feeds
        const feeds = await createDummyFeeds(users);
        console.log(`Created ${feeds.length} feeds`);

        // Add engagement data
        await addEngagement(users, feeds);

        console.log('Migration completed successfully!');
        console.log(`Created ${users.length} users and ${feeds.length} feeds`);
        console.log('All passwords are set to: Test@1234');
        console.log('JWT secret used: super-jwt-key');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed');
        process.exit(0);
    }
};

// Run migration if this file is executed directly
if (require.main === module) {
    runMigration();
}

module.exports = {
    runMigration,
    createDummyUsers,
    createDummyFeeds,
    addEngagement
};
