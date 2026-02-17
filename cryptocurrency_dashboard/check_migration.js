const mongoose = require('mongoose');

// Hardcoded URI for simplicity in this check script
const MONGO_URI = 'mongodb://127.0.0.1:27017/crypto_dashboard';

async function checkMigration() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const users = await mongoose.connection.db.collection('users').find({}).toArray();
        console.log(`Found ${users.length} users in MongoDB:`);
        users.forEach(u => console.log(`- ${u.email} (${u.fullName})`));

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error:', err);
    }
}

checkMigration();
