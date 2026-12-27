"use client";

import { toast } from "sonner";
import { friendlyError, signInWithGoogle } from "@/lib/store";

// Small SECONDARY Google sign-in button (Supabase Auth OAuth). Primary
// login stays the form itself (email + password; mobile + application
// ID for status lookup). Needs the Google provider enabled in Supabase.
export default function GoogleButton({
  context,
  redirectPath = "/status",
}: {
  context: string;
  redirectPath?: string;
}) {
  async function onGoogle() {
    try {
      await signInWithGoogle(`${window.location.origin}${redirectPath}`);
    } catch (err) {
      toast.error(friendlyError(err));
    }
  }
  return (
    <div className="mt-7">
      <div className="flex items-center gap-3 text-xs font-semibold text-neutral-500">
        <span className="h-px flex-1 bg-neutral-300" />
        অথবা
        <span className="h-px flex-1 bg-neutral-300" />
      </div>
      <button
        type="button"
        onClick={onGoogle}
        className="mt-4 flex h-14 w-full items-center justify-center gap-3 rounded-[14px] border-[1.5px] border-[#b9d4f2] bg-white px-6 text-[17px] font-extrabold text-neutral-800 shadow-sm transition hover:bg-sky-50"
      >
        <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden>
          <path
            fill="#FFC107"
            d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
          />
          <path
            fill="#FF3D00"
            d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
          />
          <path
            fill="#4CAF50"
            d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
          />
          <path
            fill="#1976D2"
            d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
          />
        </svg>
        Google দিয়ে লগইন করুন
      </button>
      <p className="mt-2 text-center text-xs text-neutral-500">
        {context} — Google লগইন গৌণ উপায়।
      </p>
    </div>
  );
}
