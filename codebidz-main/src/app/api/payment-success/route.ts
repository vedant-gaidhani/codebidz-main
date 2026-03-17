import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, increment, setDoc } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

export async function POST(req: Request) {
    try {
        const { sessionId } = await req.json();

        if (!sessionId) {
            return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 });
        }

        // Retrieve the session from Stripe to verify it
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        // Only process if it was actually paid
        if (session.payment_status !== 'paid') {
            return NextResponse.json({ error: 'Payment not completed' }, { status: 400 });
        }

        const uid = session.metadata?.uid;
        const creditsStr = session.metadata?.credits;

        if (!uid || !creditsStr) {
            return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
        }

        const credits = parseInt(creditsStr, 10);
        if (isNaN(credits) || credits <= 0) {
            return NextResponse.json({ error: 'Invalid credits value' }, { status: 400 });
        }

        // Check if this session was already processed to prevent double-crediting
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const userData = userSnap.data();
        const processedSessions: string[] = userData.processedSessions || [];

        if (processedSessions.includes(sessionId)) {
            // Already credited — return success with the current balance
            return NextResponse.json({ 
                success: true, 
                alreadyProcessed: true, 
                balance: userData.balance,
                credits 
            });
        }

        // Credit the user and record this session as processed
        await updateDoc(userRef, {
            balance: increment(credits),
            processedSessions: [...processedSessions, sessionId]
        });

        const updatedSnap = await getDoc(userRef);
        const newBalance = updatedSnap.data()?.balance ?? 0;

        console.log(`[payment-success] Credited ${credits} coins to user ${uid}. New balance: ${newBalance}`);

        return NextResponse.json({ success: true, credits, balance: newBalance });

    } catch (err: any) {
        console.error('payment-success error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
