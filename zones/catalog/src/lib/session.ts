import { cookies } from "next/headers";
import { ACCESS_TOKEN_COOKIE } from "@timmbr/utils";

export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
}
