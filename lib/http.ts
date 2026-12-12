import { NextResponse } from "next/server";

export function jsonError(message: string, status: number, code = "invalid_request_error") {
  return NextResponse.json({ error: { message, type: "invalid_request_error", code } }, { status });
}

export function unauthorized() { return jsonError("Authentication required.", 401, "authentication_error"); }
export function forbidden() { return jsonError("You do not have permission to perform this action.", 403, "permission_error"); }
