import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

const PRICE_PER_CREDIT = 0.01; // 1 credit = $0.01

export async function POST(req: Request) {
    try {
        const { uid, amount } = await req.json();

        if (!uid || !amount) {
            return NextResponse.json({ error: 'Missing uid or amount' }, { status: 400 });
        }

        const origin = req.headers.get('origin') || 'http://localhost:3000';

        // Create Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `CodeBidz Arena Credits (₢${amount})`,
                            description: `Purchase ${amount} credits to bid in the CodeBidz Arena.`,
                        },
                        unit_amount: Math.round(amount * PRICE_PER_CREDIT * 100), // in cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${origin}/profile?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/profile?canceled=true`,
            metadata: {
                uid: uid,
                credits: amount.toString()
            }
        });

        return NextResponse.json({ url: session.url });
    } catch (err: any) {
        console.error('Error creating checkout session:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
