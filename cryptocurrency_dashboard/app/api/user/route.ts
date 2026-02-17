import { NextResponse } from 'next/server';
import { saveUser, deleteUser, findUser, UserProfile } from '@lib/db';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
        return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const user = await findUser(email);
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, fullName, phone, country, userId, memberSince, password } = body;

        console.log("Registering user via Backend:", email);

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and Password required' }, { status: 400 });
        }

        // Proxy to Backend
        const backendRes = await fetch("http://localhost:5000/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email,
                password,
                fullName: fullName || 'Unknown',
                phone: phone || 'Not Set',
                country: country || 'Unknown',
                userId: userId || `USR-${Math.floor(Math.random() * 100000)}`,
                memberSince: memberSince || new Date().toLocaleDateString()
            }),
        });

        const backendData = await backendRes.json();

        if (!backendRes.ok) {
            console.error("Backend Registration Failed:", backendData);
            return NextResponse.json({ error: backendData.message || 'Registration failed' }, { status: backendRes.status });
        }

        return NextResponse.json({ success: true, user: body, token: backendData.token });

    } catch (error) {
        console.error("Proxy Error:", error);
        return NextResponse.json({ error: 'Failed to connect to backend' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
        return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const success = await deleteUser(email);
    if (success) {
        return NextResponse.json({ success: true, message: 'User deleted' });
    } else {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
}
