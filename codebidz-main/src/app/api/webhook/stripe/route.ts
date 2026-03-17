import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase';
import { doc, increment, updateDoc } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

const webhookSecret: string = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
    if (!webhookSecret) {
        return NextResponse.json({ error: 'Stripe webhook secret not set' }, { status: 400 });
    }

    const payload = await req.text();
    const sig = req.headers.get('stripe-signature');

    if (!sig) {
        return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(payload, sig, webhookSecret);
    } catch (err: any) {
        console.error('Webhook Error:', err.message);
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.payment_status === 'paid') {
            const uid = session.metadata?.uid;
            const creditsStr = session.metadata?.credits;

            if (uid && creditsStr) {
                const credits = parseInt(creditsStr, 10);
                if (!isNaN(credits) && credits > 0) {
                    try {
                        const userRef = doc(db, 'users', uid);
                        await updateDoc(userRef, {
                            balance: increment(credits)
                        });
                        console.log(`Successfully added ${credits} credits to user ${uid}`);
                    } catch (error) {
                        console.error("Error updating user balance after payment:", error);
                        return NextResponse.json({ error: "Database update failed" }, { status: 500 });
                    }
                }
            }
        }
    }

    return NextResponse.json({ received: true });
}
