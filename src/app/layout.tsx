import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import "./globals.css";
import { getCurrentUser } from "@/lib/session";
import { logout } from "@/app/actions";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "GameDiary",
  description: "Um diário de jogos: registre, avalie e resenhe o que você joga.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} font-sans antialiased`}>
        <header className="border-b border-white/10 bg-[#1b2228]">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 text-sm">
            <Link href="/" className="text-base font-bold tracking-tight">
              Game<span className="text-emerald-400">Diary</span>
            </Link>
            <Link href="/games" className="text-white/70 hover:text-white">
              Jogos
            </Link>
            {user && (
              <Link href={`/u/${user.username}`} className="text-white/70 hover:text-white">
                Meu perfil
              </Link>
            )}
            <div className="ml-auto flex items-center gap-3">
              {user ? (
                <>
                  <span className="text-white/50">@{user.username}</span>
                  <form action={logout}>
                    <button className="text-white/70 hover:text-white">Sair</button>
                  </form>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded bg-emerald-500 px-3 py-1.5 font-medium text-black hover:bg-emerald-400"
                >
                  Entrar
                </Link>
              )}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
