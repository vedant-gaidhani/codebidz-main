import { collection, addDoc, serverTimestamp, getDocs, query, where, onSnapshot, doc, updateDoc, arrayUnion, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Timestamp } from "firebase/firestore";

export interface AuctionEvent {
  id: string;
  title: string;
  description: string;
  organizerId: string;
  organizerHandle: string;
  itemIds: string[];
  itemCount: number;
  auctionCount?: number;
  status: "UPCOMING" | "LIVE" | "ENDED";
  createdAt?: any;
  startTime?: any;
  endTime?: any;
  date?: Date;
  totalBids?: number;
  topBid?: number;
  imageUrl?: string;
  category?: string;
}

export interface EventItem {
  id: string;
  eventId: string;
  title: string;
  description: string;
  category: string;
  startingBid: number;
  currentBid: number;
  highestBidder?: string;
  highestBidderId?: string;
  imageUrl: string;
  status: "UPCOMING" | "LIVE" | "ENDED";
  createdAt?: any;
  endTime?: any;
  createdBy: string;
  createdByHandle: string;
}

/**
 * Create a new event with multiple items
 */
export async function createAuctionEvent(params: {
  title: string;
  description: string;
  organizerId: string;
  organizerHandle: string;
  imageUrl?: string;
  category?: string;
}): Promise<AuctionEvent> {
  const eventsCol = collection(db, "events");
  const ref = await addDoc(eventsCol, {
    title: params.title,
    description: params.description,
    organizerId: params.organizerId,
    organizerHandle: params.organizerHandle,
    itemIds: [],
    itemCount: 0,
    status: "UPCOMING",
    imageUrl: params.imageUrl || "",
    category: params.category || "Mixed",
    createdAt: serverTimestamp(),
    totalBids: 0,
    topBid: 0,
  });

  return {
    id: ref.id,
    title: params.title,
    description: params.description,
    organizerId: params.organizerId,
    organizerHandle: params.organizerHandle,
    itemIds: [],
    itemCount: 0,
    status: "UPCOMING",
    imageUrl: params.imageUrl || "",
    category: params.category || "Mixed",
  };
}

/**
 * Get all events for a specific organizer
 */
export async function getOrganizerEvents(organizerId: string): Promise<AuctionEvent[]> {
  const eventsCol = collection(db, "events");
  const q = query(eventsCol, where("organizerId", "==", organizerId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      title: data.title,
      description: data.description,
      organizerId: data.organizerId,
      organizerHandle: data.organizerHandle,
      itemIds: data.itemIds ?? [],
      itemCount: data.itemCount ?? 0,
      status: data.status ?? "UPCOMING",
      imageUrl: data.imageUrl || "",
      category: data.category || "Mixed",
      createdAt: data.createdAt,
      totalBids: data.totalBids ?? 0,
      topBid: data.topBid ?? 0,
    };
  });
}

/**
 * Get all live/upcoming events for bidders
 */
export async function getAllEvents(statusFilter?: string): Promise<AuctionEvent[]> {
  const eventsCol = collection(db, "events");
  let q;

  if (statusFilter) {
    q = query(eventsCol, where("status", "==", statusFilter));
  } else {
    q = query(eventsCol);
  }

  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      title: data.title,
      description: data.description,
      organizerId: data.organizerId,
      organizerHandle: data.organizerHandle,
      itemIds: data.itemIds ?? [],
      itemCount: data.itemCount ?? 0,
      status: data.status ?? "UPCOMING",
      imageUrl: data.imageUrl || "",
      category: data.category || "Mixed",
      createdAt: data.createdAt,
      totalBids: data.totalBids ?? 0,
      topBid: data.topBid ?? 0,
    };
  });
}

/**
 * Subscribe to all events in real-time
 */
export function subscribeToAllEvents(
  callback: (events: AuctionEvent[]) => void,
  statusFilter?: string
): (() => void) {
  const eventsCol = collection(db, "events");
  let q;

  if (statusFilter) {
    q = query(eventsCol, where("status", "==", statusFilter));
  } else {
    q = query(eventsCol);
  }

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const events = snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        title: data.title,
        description: data.description,
        organizerId: data.organizerId,
        organizerHandle: data.organizerHandle,
        itemIds: data.itemIds ?? [],
        itemCount: data.itemCount ?? 0,
        status: data.status ?? "UPCOMING",
        imageUrl: data.imageUrl || "",
        category: data.category || "Mixed",
        createdAt: data.createdAt,
        totalBids: data.totalBids ?? 0,
        topBid: data.topBid ?? 0,
      };
    });
    callback(events);
  });

  return unsubscribe;
}

/**
 * Get a single event by ID
 */
export async function getEventById(eventId: string): Promise<AuctionEvent | null> {
  const eventRef = doc(db, "events", eventId);
  const snap = await (await import("firebase/firestore")).getDoc(eventRef);

  if (!snap.exists()) {
    return null;
  }

  const data = snap.data() as any;
  return {
    id: snap.id,
    title: data.title,
    description: data.description,
    organizerId: data.organizerId,
    organizerHandle: data.organizerHandle,
    itemIds: data.itemIds ?? [],
    itemCount: data.itemCount ?? 0,
    status: data.status ?? "UPCOMING",
    imageUrl: data.imageUrl || "",
    category: data.category || "Mixed",
    createdAt: data.createdAt,
    totalBids: data.totalBids ?? 0,
    topBid: data.topBid ?? 0,
  };
}

/**
 * Add an item to an event
 */
export async function addItemToEvent(params: {
  eventId: string;
  auctionId: string;
  title: string;
  category: string;
  startingBid: number;
  imageUrl: string;
  description: string;
  durationHours: number;
  organizerId: string;
  organizerHandle: string;
}): Promise<void> {
  const eventRef = doc(db, "events", params.eventId);
  const auctionsCol = collection(db, "auctions");

  // Create auction item
  const endTime = new Date();
  endTime.setHours(endTime.getHours() + params.durationHours);

  const auctionRef = await addDoc(auctionsCol, {
    title: params.title,
    category: params.category,
    description: params.description,
    startingBid: params.startingBid,
    currentBid: params.startingBid,
    highestBidder: null,
    highestBidderId: null,
    imageUrl: params.imageUrl,
    status: "LIVE",
    endTime: Timestamp.fromDate(endTime),
    createdAt: serverTimestamp(),
    createdBy: params.organizerId,
    createdByHandle: params.organizerHandle,
    eventId: params.eventId,
  });

  // Add to event
  await updateDoc(eventRef, {
    itemIds: arrayUnion(auctionRef.id),
    itemCount: increment(1),
  });
}

/**
 * Get all items in an event
 */
export async function getEventItems(eventId: string): Promise<EventItem[]> {
  const auctionsCol = collection(db, "auctions");
  const q = query(auctionsCol, where("eventId", "==", eventId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      eventId: data.eventId,
      title: data.title,
      description: data.description,
      category: data.category,
      startingBid: data.startingBid,
      currentBid: data.currentBid,
      highestBidder: data.highestBidder,
      highestBidderId: data.highestBidderId,
      imageUrl: data.imageUrl,
      status: data.status,
      createdAt: data.createdAt,
      endTime: data.endTime,
      createdBy: data.createdBy,
      createdByHandle: data.createdByHandle,
    };
  });
}

/**
 * Subscribe to items in an event in real-time
 */
export function subscribeToEventItems(
  eventId: string,
  callback: (items: EventItem[]) => void
): (() => void) {
  const auctionsCol = collection(db, "auctions");
  const q = query(auctionsCol, where("eventId", "==", eventId));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        eventId: data.eventId,
        title: data.title,
        description: data.description,
        category: data.category,
        startingBid: data.startingBid,
        currentBid: data.currentBid,
        highestBidder: data.highestBidder,
        highestBidderId: data.highestBidderId,
        imageUrl: data.imageUrl,
        status: data.status,
        createdAt: data.createdAt,
        endTime: data.endTime,
        createdBy: data.createdBy,
        createdByHandle: data.createdByHandle,
      };
    });
    callback(items);
  });

  return unsubscribe;
}
