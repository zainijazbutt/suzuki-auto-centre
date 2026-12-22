import { NextRequest, NextResponse } from "next/server";

const sessionName = "bb-customer";

export async function shopRequest(request: NextRequest, path: "shop-orders" | "shop-account") {
  const origin = request.headers.get("origin");
  if ((origin && origin !== request.nextUrl.origin && origin !== "http://" + request.headers.get("host") && origin !== "https://" + request.headers.get("host")) ||
      request.headers.get("sec-fetch-site") === "cross-site" ||
      !request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({error:"Invalid request."},{status:403});
  }
  const session = request.cookies.get(sessionName)?.value;
  const headers = new Headers({"Content-Type":"application/json"});
  if (session) headers.set("Authorization", "JWT " + session);
  try {
    const response = await fetch("http://127.0.0.1:3003/" + path, {
      method:"POST",headers,body:await request.text(),
      signal:AbortSignal.timeout(process.env.NODE_ENV === "development" ? 60000 : 15000),
    });
    const body = await response.json();
    const result = NextResponse.json(body,{status:response.status,headers:{"Cache-Control":"private, no-store"}});
    const token = response.headers.get("X-Shop-Session");
    if (path === "shop-account" && response.ok && (token || body.signedOut || body.signedIn === false)) {
      result.cookies.set(sessionName,token || "",{
        httpOnly:true,secure:process.env.NODE_ENV === "production",sameSite:"lax",path:"/api",maxAge:token ? 604800 : 0,
      });
    }
    return result;
  } catch {
    return NextResponse.json({error:"The shop could not confirm your request. Please try again."},{status:503});
  }
}
