# CODEBIDZ - Immersive Auction Marketplace

High-stakes digital luxury auction platform with real-time bidding, live voice chat, and AI-powered market insights.

## 📋 Prerequisites

Before you start, make sure you have:
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** (for cloning the repo)
- A text editor or IDE (VS Code recommended)

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
# Navigate to project directory
cd d:\codebidz

# Install all dependencies
npm install
```

This installs:
- Next.js 16 (React framework)
- Firebase (real-time database & auth)
- Framer Motion (animations)
- React Three Fiber (3D models)
- Recharts (analytics charts)
- And more...

### Step 2: Environment Setup ✅

Your `.env.local` file is **already configured** with Firebase credentials:

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDVWx_cqmCqpiH01S_iDgg7qTw2VDCz4YE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=codebidz.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=codebidz
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=codebidz.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=619141889132
NEXT_PUBLIC_FIREBASE_APP_ID=1:619141889132:web:dc7950b15ca25f0ce3ec49
```

**Nothing to do here - Firebase is ready!**

### Step 3: Start the Development Server

```bash
npm run dev
```

You should see:
```
  ▲ Next.js 16.1.6
  - Local:        http://localhost:3000
  - Environments: .env.local
```

### Step 4: Open in Browser

👉 **Open [http://localhost:3000](http://localhost:3000)**

## 🎯 Features to Explore

### 1. **Home Page** (`/`)
- Live auction cards with real-time bid updates
- Category filtering (Sneakers, Watches, Electronics, etc.)
- Status filters (Live, Upcoming, Ended)
- AI Appraiser suggestions
- How it works section
- Live statistics ticker

### 2. **Authentication** (`/login`)
- Email/password sign up & login
- Google OAuth sign-in
- Create new accounts
- User profile setup with display names

### 3. **Live Auction Details** (`/auction/[id]`)
- **Real-time Bidding System**: Place bids instantly
- **AI Appraiser**: Market analysis with recommended bids
- **Voice Chat Features**:
  - Create public or private voice rooms
  - Share links (works like Google Meet)
  - Invite specific users directly
  - View active rooms with participant count
  - Join Jitsi Meet video calls
- **Live Bid History**: Real-time tracking of all bids
- **Bid Notifications**: Toast alerts for outbids and wins

### 4. **User Profile** (`/profile`)
- View all your bids
- See items you've won
- Check your watchlist
- View bidding history

### 5. **Admin Dashboard** (`/admin`)
- **Dashboard** (`/admin`): Auction stats & quick links
- **Create Auctions** (`/admin/create`): List items with AI descriptions
- **Manage Credits** (`/admin/credits`): Add/withdraw user funds
- **Live Monitor** (`/admin/live`): Real-time bid ticker
- **Analytics** (`/admin/analytics`): Charts, pie graphs, statistics
- **Close Auctions** (`/admin/close`): End live auctions & declare winners

### 6. **Organizer Suite** (`/organizer`)
- **Dashboard**: Manage your events
- **Create Events**: Set up collaborative auctions
- **Your Analytics**: Track your sales & performance
- **Live Monitoring**: Watch your active auctions
- **Earnings**: Track credits earned from your items
- **Events Gallery**: Browse all active events

### 7. **Events Gallery** (`/events`)
- Browse all auction events
- Filter by status (Live, Upcoming, Ended)
- Search events by name
- View event organizers
- See participating items

## 🎤 Voice Chat System (No API Key Needed!)

### Quick Start:
1. Open any **live auction** page
2. Click **"Start Voice Chat"** button
3. Choose **Private** (invite-only) or **Public** (shareable link)
4. Get a link like: `localhost:3000/voice/auction-id?room=name`
5. Share with anyone - they can join!

### What You Can Do:
- ✅ Video & audio calls
- ✅ Screen sharing
- ✅ Text chat
- ✅ Join/leave anytime
- ✅ Public or private rooms
- ✅ Invite by link or direct invite

### Behind the Scenes:
- Firebase stores room data
- Jitsi Meet handles video (free, open-source)
- Real-time room updates
- No backend API needed!

## 📁 Project Structure

```
src/
├── app/                          # Pages & layouts
│   ├── page.tsx                 # Home page
│   ├── layout.tsx               # Root layout with providers
│   ├── globals.css              # Global styles
│   ├── login/page.tsx           # Auth page
│   ├── profile/page.tsx         # User profile
│   ├── auction/[id]/page.tsx    # Auction detail (voice chat here!)
│   ├── admin/                   # Admin dashboard
│   │   ├── page.tsx
│   │   ├── create/page.tsx
│   │   ├── credits/page.tsx
│   │   ├── live/page.tsx
│   │   ├── analytics/page.tsx
│   │   └── close/page.tsx
│   ├── organizer/               # Organizer suite
│   │   ├── dashboard/page.tsx
│   │   ├── create/page.tsx
│   │   ├── credits/page.tsx
│   │   ├── live/page.tsx
│   │   ├── analytics/page.tsx
│   │   └── close/page.tsx
│   └── events/page.tsx          # Events gallery
├── components/                   # Reusable components
│   ├── VoiceChat.tsx            # Main voice chat UI ⭐
│   ├── CreateVoiceRoomModal.tsx # Room creation
│   ├── ActiveVoiceRoomsPanel.tsx # Room list
│   ├── VoiceInvitationsPanel.tsx # Invites panel ⭐
│   ├── BidModal.tsx             # Bidding modal
│   ├── Navbar.tsx               # Navigation
│   ├── AdminSidebar.tsx
│   ├── OrganizerSidebar.tsx
│   └── ... (20+ components)
├── lib/                         # Business logic
│   ├── firebase.ts              # Firebase config
│   ├── voice.ts                 # Voice chat functions ⭐
│   ├── bidding.ts               # Bidding logic
│   ├── users.ts                 # User queries
│   └── store.ts                 # Zustand state
└── utils/
    └── toast.tsx                # Toast notifications

public/
├── images/                      # Images & icons
├── models/                      # 3D models (hammer, coin, trophy)
└── videos/                      # Demo videos
```

## 🔧 Available Commands

```bash
# Start development server (hot reload)
npm run dev

# Build for production
npm run build

# Run production build locally
npm start

# Run linting (code quality)
npm run lint

# Build and run together
npm run build && npm start
```

## 🗄️ Firebase Collections

Your project uses these Firebase collections:

| Collection | Purpose |
|-----------|---------|
| `auctions` | Auction items, current bids, titles, images |
| `auctions/{id}/history` | Bid history for each auction |
| `users` | User profiles, balance, roles |
| `voiceRooms` | Active voice chat rooms ⭐ |
| `voiceInvites` | Pending voice invitations ⭐ |
| `events` | Collaborative auction events |

## 🚨 Troubleshooting

### ❌ Port 3000 Already in Use?
```bash
# Kill Node process
Get-Process node | Stop-Process

# Or use different port
npm run dev -- -p 3001
```

### ❌ Firebase Module Not Found?
```bash
# Reinstall dependencies
npm install

# Clear cache
npm cache clean --force
```

### ❌ Jitsi Meet Not Loading?
- Open browser DevTools (F12)
- Check console for errors
- Clear cache and reload page
- Make sure internet is connected

### ❌ Environment Variables Error?
- Check `.env.local` exists in root directory
- Verify all `NEXT_PUBLIC_*` variables are present
- Restart dev server after changes

### ❌ Can't Connect to Firebase?
- Check internet connection
- Verify `.env.local` is in project root
- Make sure all API keys are correct

## 📦 Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `next` | 16.1.6 | React framework |
| `firebase` | 12.10.0 | Real-time DB & auth |
| `framer-motion` | 11.18.2 | Animations |
| `@react-three/fiber` | 9.5.0 | 3D rendering |
| `recharts` | 3.8.0 | Analytics charts |
| `react-hot-toast` | 2.6.0 | Notifications |
| `zustand` | Latest | State management |
| `tailwindcss` | 4 | Styling |

## ✨ Features Breakdown

### Real-Time Updates ✅
- All auctions update instantly
- Bids appear in real-time
- Voice rooms sync automatically

### Voice Chat System ✅
- No API key needed (uses free Jitsi)
- Create rooms from any auction
- Share links instantly
- Accept/decline invitations
- Floating notification bell

### Admin Features ✅
- Create auctions with AI descriptions
- Manage user credits
- Live bid monitoring
- Close auctions manually
- Analytics & charts

### Organizer Features ✅
- Manage multiple events
- Track earnings
- Monitor active auctions
- Analytics for your items

### User Features ✅
- Sign up with email or Google
- Place bids in real-time
- See bid history
- Get notified when outbid
- Join voice chats

## 🎬 Starting Your First Auction

1. Go to `/admin` (or create an organizer account)
2. Click **"Create Auction"**
3. Fill in details (title, category, starting bid, duration)
4. Upload an image
5. Click **"Create Auction"**
6. Wait for it to go live
7. Users can now bid!

## 💬 Starting a Voice Chat

1. Open any **live auction** page
2. Scroll to **"Live Voice Chat"** section
3. Click **"Start Voice Chat"**
4. Choose **Private** or **Public**
5. Get a shareable link
6. Share with other bidders
7. Talk while bidding!

## 🌐 How It Connects

```
User Browser
    ↓
Next.js Frontend (localhost:3000)
    ↓
Firebase (Real-time DB)
    ├── Auction data
    ├── User profiles
    ├── Voice rooms
    └── Invitations
    ↓
Jitsi Meet (Video/Audio)
```

All data syncs in real-time - no polling needed!

## 📝 Test Data

Create your own accounts or use:
- Email: your-email@gmail.com
- Password: anything (Firebase handles it)
- Role: Choose "Bidder" or "Organizer"

## 🎯 Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Start server: `npm run dev`
3. ✅ Open browser: `http://localhost:3000`
4. ✅ Create account
5. ✅ Browse auctions on home page
6. ✅ Open an auction and try voice chat
7. ✅ Go to `/admin` and create new auction
8. ✅ Check out your earnings on organizer dashboard

## 📚 Documentation

- [Next.js Reference](https://nextjs.org/docs)
- [Firebase Guide](https://firebase.google.com/docs)
- [Jitsi API](https://jitsi.github.io/handbook/docs/dev-guide/dev-guide-iframe)
- [Framer Motion](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/docs)

## 💡 Tips

- Use browser DevTools to inspect components
- Check Firebase console for real data
- Jitsi Meet has built-in recording feature
- Voice rooms are tied to auctions for context
- Admin only: URLs start with `/admin`
- Organizer only: URLs start with `/organizer`

## 🆘 Running Specific Commands

```bash
# Check Node version
node --version

# Check npm version  
npm --version

# Check what's running on port 3000
netstat -ano | findstr :3000

# View package.json scripts
npm run
```

## 🚀 Deploy to Production

When ready to go live:

```bash
npm run build
npm start
```

Then deploy to Vercel: https://vercel.com

---

**Ready to start bidding? Run `npm run dev` now! 🎯**
