import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { ApiError } from "./api";
import { authOptions } from "./auth";

const loginUrl = (locale: string, path: string) => `/${locale}/login?next=${encodeURIComponent(`/${locale}${path}`)}`;

export async function requireSession(locale: string, path: string) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) redirect(loginUrl(locale, path));
  return { ...session, accessToken: session.accessToken };
}

export async function authed<T>(locale: string, path: string, call: () => Promise<T>): Promise<T> {
  try { return await call(); } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect(`${loginUrl(locale, path)}&expired=1`);
    throw e;
  }
}
