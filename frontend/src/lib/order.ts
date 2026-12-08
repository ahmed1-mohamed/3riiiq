import { notFound } from "next/navigation";
import { ApiError, getOrder } from "./api";
import { authed, requireSession } from "./session";

export async function loadOrder(locale: string, path: string, id: string) {
  const { accessToken } = await requireSession(locale, path);
  const order = await authed(locale, path, async () => {
    try {
      return await getOrder(id, accessToken);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 404 || e.status === 403)) notFound();
      throw e;
    }
  });
  return { order, accessToken };
}
