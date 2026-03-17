import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

const PRICE_PER_CREDIT = 0.01; // 1 credit = $0.01 ($0.01 is minimum payout)

export async function POST(req: Request) {
    try {
        const { uid, creditsToWithdraw } = await req.json();

        if (!uid || !creditsToWithdraw) {
            return NextResponse.json({ error: 'Missing uid or credits' }, { status: 400 });
        }

        const userRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const userData = userDoc.data();
        const stripeAccountId = userData.stripeAccountId;
        const currentBalance = userData.balance || 0;

        if (!stripeAccountId) {
            return NextResponse.json({ error: 'Stripe Connect account not found' }, { status: 400 });
        }

        if (creditsToWithdraw > currentBalance) {
            return NextResponse.json({ error: 'Insufficient credits' }, { status: 400 });
        }

        // Calculate payout amount in cents
        // e.g. 13300 credits = $133.00 = 13300 cents
        const amountInCents = Math.round(creditsToWithdraw * PRICE_PER_CREDIT * 100);

        if (amountInCents < 100) {
            return NextResponse.json({ error: 'Minimum withdrawal is 100 ₢ / $1' }, { status: 400 });
        }

        // Deduct from Firestore FIRST to prevent race conditions
        await updateDoc(userRef, {
            balance: increment(-creditsToWithdraw)
        });

        try {
            // Create a transfer to the connected account
            const transfer = await stripe.transfers.create({
                amount: amountInCents,
                currency: 'usd',
                destination: stripeAccountId,
                description: `CodeBidz Payout: ${creditsToWithdraw} credits`,
            });

            return NextResponse.json({ success: true, transfer: transfer.id });

        } catch (stripeErr: any) {
            // If Stripe fails, refund the Firebase balance
            await updateDoc(userRef, {
                balance: increment(creditsToWithdraw)
            });
            console.error('Stripe transfer failed:', stripeErr);
            return NextResponse.json({ error: stripeErr.message }, { status: 500 });
        }

    } catch (err: any) {
        console.error('Error processing payout:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
