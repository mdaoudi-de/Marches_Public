import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { CONTRACTING_AUTHORITY, TODAY_ISO, today } from "@/lib/config";

// Application pilotée par la base : rendu à la demande (jamais de pré-rendu statique).
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const alertCount = await prisma.alert.count({ where: { status: "ACTIVE" } });

  // Date de démonstration figée (cf. lib/config). Deviendra une propriété de
  // l'organisation quand le multi-clients sera en place.
  const referenceDate = TODAY_ISO ? today() : null;

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar role={user.role} alertCount={alertCount} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          fullName={user.fullName}
          role={user.role}
          alertCount={alertCount}
          organizationName={CONTRACTING_AUTHORITY}
          referenceDate={referenceDate}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
