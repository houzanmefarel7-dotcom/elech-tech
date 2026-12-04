import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = {
  title: "GEI Expliqué — Électricité Générale 1ère année",
  description: "L'électricité expliquée simplement, comme à un ami : chapitres illustrés, quiz, fiches, exercices corrigés, examen blanc et classement de la salle.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="fr" suppressHydrationWarning><body className="bg-[#FFFBEB] text-stone-900 antialiased dark:bg-[#12100C] dark:text-stone-100">{children}</body></html>;
}
