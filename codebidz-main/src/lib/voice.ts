import { 
  collection, addDoc, serverTimestamp, query, where, getDocs, doc, updateDoc, deleteDoc, arrayUnion, arrayRemove, onSnapshot, Timestamp, getDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export type VoiceInviteStatus = "PENDING" | "ACCEPTED" | "REJECTED";
export type RoomVisibility = "PRIVATE" | "PUBLIC";

export interface VoiceRoom {
  id: string;
  auctionId: string;
  auctionTitle?: string;
  ownerId: string;
  ownerHandle?: string;
  roomName: string;
  shareableLink: string;
  participantIds: string[];
  participantHandles?: string[];
  createdAt?: any;
  active: boolean;
  visibility: RoomVisibility;
  maxParticipants?: number;
}

export interface VoiceInvite {
  id: string;
  roomId: string;
  auctionId: string;
  fromUserId: string;
  fromUserHandle?: string;
  toUserId: string;
  status: VoiceInviteStatus;
  createdAt?: any;
  respondedAt?: any;
}

export interface VoiceParticipant {
  userId: string;
  handle: string;
  joinedAt: any;
}

/**
 * Create a new voice room for an auction with optional public/private visibility
 */
export async function createVoiceRoom(params: {
  auctionId: string;
  auctionTitle: string;
  ownerId: string;
  ownerHandle: string;
  visibility?: RoomVisibility;
}): Promise<VoiceRoom> {
  const visibility = params.visibility || "PRIVATE";
  const roomName = `${params.auctionTitle}-${Date.now()}`;
  const shareableLink = `${window.location.origin}/voice/${params.auctionId}?room=${roomName}`;

  const col = collection(db, "voiceRooms");
  const ref = await addDoc(col, {
    auctionId: params.auctionId,
    auctionTitle: params.auctionTitle,
    ownerId: params.ownerId,
    ownerHandle: params.ownerHandle,
    roomName,
    shareableLink,
    participantIds: [params.ownerId],
    participantHandles: [params.ownerHandle],
    createdAt: serverTimestamp(),
    active: true,
    visibility,
    maxParticipants: 10,
  });

  return {
    id: ref.id,
    auctionId: params.auctionId,
    auctionTitle: params.auctionTitle,
    ownerId: params.ownerId,
    ownerHandle: params.ownerHandle,
    roomName,
    shareableLink,
    participantIds: [params.ownerId],
    participantHandles: [params.ownerHandle],
    active: true,
    visibility,
    maxParticipants: 10,
  };
}

/**
 * Get all active voice rooms for an auction
 */
export async function getAuctionVoiceRooms(auctionId: string): Promise<VoiceRoom[]> {
  const col = collection(db, "voiceRooms");
  const q = query(col, where("auctionId", "==", auctionId), where("active", "==", true));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      auctionId: data.auctionId,
      auctionTitle: data.auctionTitle,
      ownerId: data.ownerId,
      ownerHandle: data.ownerHandle,
      roomName: data.roomName,
      shareableLink: data.shareableLink,
      participantIds: data.participantIds ?? [],
      participantHandles: data.participantHandles ?? [],
      createdAt: data.createdAt,
      active: data.active ?? true,
      visibility: data.visibility ?? "PRIVATE",
      maxParticipants: data.maxParticipants,
    };
  });
}

/**
 * Subscribe to active voice rooms for an auction in real-time
 */
export function subscribeToAuctionVoiceRooms(
  auctionId: string,
  callback: (rooms: VoiceRoom[]) => void
): (() => void) {
  const col = collection(db, "voiceRooms");
  const q = query(col, where("auctionId", "==", auctionId), where("active", "==", true));
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const rooms = snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        auctionId: data.auctionId,
        auctionTitle: data.auctionTitle,
        ownerId: data.ownerId,
        ownerHandle: data.ownerHandle,
        roomName: data.roomName,
        shareableLink: data.shareableLink,
        participantIds: data.participantIds ?? [],
        participantHandles: data.participantHandles ?? [],
        createdAt: data.createdAt,
        active: data.active ?? true,
        visibility: data.visibility ?? "PRIVATE",
        maxParticipants: data.maxParticipants,
      };
    });
    callback(rooms);
  });

  return unsubscribe;
}

/**
 * Fetch all voice rooms for a given auction that the current user is in
 */
export async function getMyVoiceRooms(params: {
  auctionId: string;
  userId: string;
}): Promise<VoiceRoom[]> {
  const col = collection(db, "voiceRooms");
  const q = query(
    col,
    where("auctionId", "==", params.auctionId),
    where("participantIds", "array-contains", params.userId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      auctionId: data.auctionId,
      auctionTitle: data.auctionTitle,
      ownerId: data.ownerId,
      ownerHandle: data.ownerHandle,
      roomName: data.roomName,
      shareableLink: data.shareableLink,
      participantIds: data.participantIds ?? [],
      participantHandles: data.participantHandles ?? [],
      createdAt: data.createdAt,
      active: data.active ?? true,
      visibility: data.visibility ?? "PRIVATE",
      maxParticipants: data.maxParticipants,
    };
  });
}

/**
 * Add a participant to a voice room
 */
export async function joinVoiceRoom(params: {
  roomId: string;
  userId: string;
  userHandle: string;
}): Promise<void> {
  const roomRef = doc(db, "voiceRooms", params.roomId);
  await updateDoc(roomRef, {
    participantIds: arrayUnion(params.userId),
    participantHandles: arrayUnion(params.userHandle),
  });
}

/**
 * Remove a participant from a voice room
 */
export async function leaveVoiceRoom(params: {
  roomId: string;
  userId: string;
  userHandle: string;
}): Promise<void> {
  const roomRef = doc(db, "voiceRooms", params.roomId);
  await updateDoc(roomRef, {
    participantIds: arrayRemove(params.userId),
    participantHandles: arrayRemove(params.userHandle),
  });
}

/**
 * Close/end a voice room
 */
export async function closeVoiceRoom(roomId: string): Promise<void> {
  const roomRef = doc(db, "voiceRooms", roomId);
  await updateDoc(roomRef, {
    active: false,
  });
}


/**
 * Subscribe to incoming voice invites for a user in real-time
 */
export function subscribeToVoiceInvites(userId: string, callback: (invites: VoiceInvite[]) => void): (() => void) {
  const col = collection(db, "voiceInvites");
  const q = query(col, where("toUserId", "==", userId), where("status", "==", "PENDING"));
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const invites = snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        roomId: data.roomId,
        auctionId: data.auctionId,
        fromUserId: data.fromUserId,
        fromUserHandle: data.fromUserHandle,
        toUserId: data.toUserId,
        status: data.status as VoiceInviteStatus,
        createdAt: data.createdAt,
        respondedAt: data.respondedAt,
      };
    });
    callback(invites);
  });

  return unsubscribe;
}

/**
 * List invites sent TO the current user.
 */
export async function getMyVoiceInvites(userId: string): Promise<VoiceInvite[]> {
  const col = collection(db, "voiceInvites");
  const q = query(col, where("toUserId", "==", userId), where("status", "==", "PENDING"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      roomId: data.roomId,
      auctionId: data.auctionId,
      fromUserId: data.fromUserId,
      fromUserHandle: data.fromUserHandle,
      toUserId: data.toUserId,
      status: data.status as VoiceInviteStatus,
      createdAt: data.createdAt,
      respondedAt: data.respondedAt,
    };
  });
}

/**
 * Send an invite from one user to another to join a room
 */
export async function sendVoiceInvite(params: {
  roomId: string;
  auctionId: string;
  fromUserId: string;
  fromUserHandle: string;
  toUserId: string;
}): Promise<VoiceInvite> {
  const col = collection(db, "voiceInvites");
  const ref = await addDoc(col, {
    roomId: params.roomId,
    auctionId: params.auctionId,
    fromUserId: params.fromUserId,
    fromUserHandle: params.fromUserHandle,
    toUserId: params.toUserId,
    status: "PENDING" as VoiceInviteStatus,
    createdAt: serverTimestamp(),
  });
  return {
    id: ref.id,
    roomId: params.roomId,
    auctionId: params.auctionId,
    fromUserId: params.fromUserId,
    fromUserHandle: params.fromUserHandle,
    toUserId: params.toUserId,
    status: "PENDING",
  };
}

/**
 * Update invite status and, if accepted, add the user to the room's participantIds.
 */
export async function respondToVoiceInvite(params: {
  inviteId: string;
  roomId: string;
  newStatus: VoiceInviteStatus;
  currentUserId: string;
  currentUserHandle: string;
}): Promise<void> {
  const inviteRef = doc(db, "voiceInvites", params.inviteId);
  await updateDoc(inviteRef, { 
    status: params.newStatus,
    respondedAt: serverTimestamp(),
  });

  if (params.newStatus === "ACCEPTED") {
    const roomRef = doc(db, "voiceRooms", params.roomId);
    await updateDoc(roomRef, {
      participantIds: arrayUnion(params.currentUserId),
      participantHandles: arrayUnion(params.currentUserHandle),
    });
  }
}

/**
 * Reject or delete an invite
 */
export async function deleteVoiceInvite(inviteId: string): Promise<void> {
  const inviteRef = doc(db, "voiceInvites", inviteId);
  await deleteDoc(inviteRef);
}

