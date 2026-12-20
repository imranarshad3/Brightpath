import { cookies } from 'next/headers';
import { E2E_COOKIE, getUserByKey, toClerkUser } from './users.js';

async function sessionUser() {
  const store = await cookies();
  const key = store.get(E2E_COOKIE)?.value;
  return getUserByKey(key);
}

export async function auth() {
  const user = await sessionUser();
  return { userId: user ? user.clerkId : null };
}

export async function currentUser() {
  const user = await sessionUser();
  return toClerkUser(user);
}

export async function clerkClient() {
  return {
    users: {
      async getUser(id) {
        const user = getUserByKey(id);
        return toClerkUser(user);
      },
    },
  };
}
