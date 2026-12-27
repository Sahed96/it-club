"use client";

import type { ReactNode } from "react";
import { FaSignOutAlt } from "react-icons/fa";
import { Button } from "@/components/ui/button";

// Logged-in dashboard header (Bogura Helpline style): photo, name,
// Gmail, and logout beside them. No "লগইন/Login" banner once signed in.
export interface ProfileInfo {
  name: string;
  email: string;
  avatar: string;
}

export function profileFromUser(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
} | null | undefined): ProfileInfo | null {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    name: str(meta.full_name) || str(meta.name) || user.email?.split("@")[0] || "",
    email: user.email ?? "",
    avatar: str(meta.avatar_url) || str(meta.picture),
  };
}

export default function ProfileHeader({
  profile,
  statusLine,
  onLogout,
  children,
}: {
  profile: ProfileInfo;
  statusLine?: ReactNode;
  onLogout: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="profile-card">
      {profile.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={profile.avatar}
          alt={profile.name}
          className="profile-avatar"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="profile-avatar profile-avatar-letter" aria-hidden>
          {profile.name.trim().charAt(0).toUpperCase() || "?"}
        </span>
      )}
      <div className="profile-info">
        <p className="profile-name">{profile.name}</p>
        <p className="profile-email">{profile.email}</p>
        {statusLine && <p className="profile-status">{statusLine}</p>}
      </div>
      <div className="profile-actions">
        {children}
        <Button type="button" variant="outline" className="profile-logout-btn" onClick={onLogout}>
          <FaSignOutAlt className="h-5 w-5" /> লগআউট
        </Button>
      </div>
    </div>
  );
}
