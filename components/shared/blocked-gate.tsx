import { BlockedOverlay } from "@/components/shared/blocked-overlay";
import { getAuthState } from "@/lib/auth/session";

export async function BlockedGate() {
  const { blocked } = await getAuthState();
  if (!blocked) return null;
  return <BlockedOverlay />;
}
