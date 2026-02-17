import { NextResponse } from 'next/server';
import { findUser } from '@lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
        }

        console.log("Logging in user via Backend:", email);

        // Proxy to Backend
        const backendRes = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const backendData = await backendRes.json();

        if (!backendRes.ok) {
            console.error("Backend Login Failed:", backendData);
            return NextResponse.json({ error: backendData.message || 'Login failed' }, { status: backendRes.status });
        }

        // Fetch full profile if needed, or just return success with token
        // For now, we return the email as the user object, or we could fetch the profile from backend if we had an endpoint
        // To keep it simple and compatible with existing frontend expecting 'user' object:
        const user = { email, userId: backendData.userId }; // Minimal user data

        return NextResponse.json({ success: true, user, token: backendData.token });

    } catch (error) {
        console.error("Proxy Error:", error);
        return NextResponse.json({ error: 'Failed to connect to backend' }, { status: 500 });
    }
}
