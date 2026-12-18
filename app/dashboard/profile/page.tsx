import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { ProfileEditor } from "@/components/dashboard/profile-editor";
import { requireUser } from "@/lib/auth/session";
import { getTechnicianProfileForUser } from "@/lib/data/technicians";

export const metadata: Metadata = {
  title: "پڕۆفایلی من",
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const user = await requireUser(undefined, "/dashboard/profile");
  const techProfile = user.role === "TECHNICIAN" ? await getTechnicianProfileForUser(user.id) : null;

  return (
    <ProfileEditor
      user={user}
      technicianProfile={
        techProfile
          ? {
              city: techProfile.city,
              serviceArea: techProfile.serviceArea.join("، "),
              bio: techProfile.bio,
              yearsOfExperience: techProfile.yearsOfExperience,
              baseVisitFee: techProfile.baseVisitFee,
              isVerified: techProfile.isVerified,
            }
          : null
      }
    />
  );
}
