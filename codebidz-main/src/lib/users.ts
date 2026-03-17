import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface AppUser {
  uid: string;
  email?: string;
  displayName?: string;
  handle?: string;
}

/**
 * Look up a user by handle (preferred) or email.
 */
export async function findUserByIdentifier(identifier: string): Promise<AppUser | null> {
  const trimmed = identifier.trim().toLowerCase();
  if (!trimmed) return null;

  const usersCol = collection(db, "users");

  // First, try handle
  let q = query(usersCol, where("handle", "==", trimmed));
  let snap = await getDocs(q);
  if (!snap.empty) {
    const doc = snap.docs[0];
    const data = doc.data() as any;
    return {
      uid: doc.id,
      email: data.email,
      displayName: data.displayName,
      handle: data.handle,
    };
  }

  // Fallback to email
  q = query(usersCol, where("email", "==", trimmed));
  snap = await getDocs(q);
  if (!snap.empty) {
    const doc = snap.docs[0];
    const data = doc.data() as any;
    return {
      uid: doc.id,
      email: data.email,
      displayName: data.displayName,
      handle: data.handle,
    };
  }

  return null;
}

