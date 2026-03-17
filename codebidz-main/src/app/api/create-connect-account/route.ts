import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

export async function POST(req: Request) {
    try {
        const { uid } = await req.json();

        if (!uid) {
            return NextResponse.json({ error: 'Missing uid' }, { status: 400 });
        }

        const userRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const userData = userDoc.data();
        let stripeAccountId = userData.stripeAccountId;

        // Create a Connect account if they don't have one
        if (!stripeAccountId) {
            const account = await stripe.accounts.create({
                type: 'express',
                email: userData.email,
                metadata: {
                    firebaseUid: uid,
                }
            });
            stripeAccountId = account.id;

            await updateDoc(userRef, {
                stripeAccountId: stripeAccountId
            });
        }

        const origin = req.headers.get('origin') || 'http://localhost:3000';

        // Create an account link for them to onboard
        const accountLink = await stripe.accountLinks.create({
            account: stripeAccountId,
            refresh_url: `${origin}/organizer/credits?refresh=true`,
            return_url: `${origin}/organizer/credits?onboarded=true`,
            type: 'account_onboarding',
        });

        return NextResponse.json({ url: accountLink.url });
    } catch (err: any) {
        console.error('Error creating Connect account link:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
