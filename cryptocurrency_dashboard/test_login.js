async function testLogin() {
    const email = "salveshubh@gmail.com";
    const password = "12345678"; // From SQLite check

    console.log(`Attempting login for ${email}...`);

    try {
        const response = await fetch("http://localhost:3002/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        console.log("Response Status:", response.status);
        console.log("Response Data:", data);

        if (response.ok && data.success) {
            console.log("✅ Login Successful!");
        } else {
            console.error("❌ Login Failed");
        }
    } catch (error) {
        console.error("Test Error:", error);
    }
}

testLogin();
