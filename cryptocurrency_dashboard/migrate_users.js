const Database = require('better-sqlite3');
const path = require('path');
// fetch is available globally in Node 18+

const dbPath = path.join(process.cwd(), 'cryptodata.db');
const db = new Database(dbPath);

async function migrateUsers() {
    console.log("🚀 Starting migration from SQLite to MongoDB...");

    try {
        // 1. Get all users from SQLite
        const users = db.prepare('SELECT * FROM users').all();
        console.log(`Found ${users.length} users in SQLite.`);

        for (const user of users) {
            console.log(`Processing user: ${user.email} (${user.fullName || 'No Name'})`);

            // 2. Map fields to match Backend Expected Payload
            const payload = {
                email: user.email,
                password: user.password || "defaultPassword123", // SQLite might not have password or unhashed
                fullName: user.fullName || "",
                phone: user.phone || "",
                country: user.country || "",
                userId: user.userId,
                memberSince: user.memberSince
            };

            // 3. Send to Backend
            try {
                const response = await fetch('http://localhost:5000/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                if (response.ok) {
                    console.log(`✅ Migrated: ${user.email}`);
                } else {
                    if (data.message === "User already exists") {
                        console.log(`⚠️ Skipped: ${user.email} (Already exists in MongoDB)`);
                    } else {
                        console.error(`❌ Failed: ${user.email} - ${data.message || response.statusText}`);
                    }
                }
            } catch (err) {
                console.error(`❌ Network Error for ${user.email}:`, err.message);
            }
        }

        console.log("✨ Migration completed!");

    } catch (error) {
        console.error("Migration Fatal Error:", error);
    }
}

migrateUsers();
