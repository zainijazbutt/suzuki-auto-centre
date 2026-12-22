import type { NextRequest } from "next/server";
import { shopRequest } from "@/lib/shop-request";

export async function POST(request: NextRequest) {
  return shopRequest(request, "shop-account");
}
