"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Bot, Shield, Zap, Users } from "lucide-react";
import { FallingPattern } from "@/components/ui/falling-pattern";
import { MagicCard } from "@/components/MagicCard";
import { MagicButton } from "@/components/MagicButton";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push("/dashboard");
    }
  }, [session, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <main className="min-h-screen relative overflow-hidden bg-black selection:bg-indigo-500/30">
      {/* Background Pattern */}
      <FallingPattern
        className="absolute inset-0 h-full opacity-30 pointer-events-none"
        color="#818cf8"
        backgroundColor="transparent"
        duration={120}
        blurIntensity="0.8em"
        density={1}
      />

      {/* Ambient Glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl -z-10 mix-blend-screen animate-pulse duration-[5000ms]" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl -z-10 mix-blend-screen animate-pulse duration-[7000ms]" />

      {/* Hero Section */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[90vh] px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-500" />
            <div className="relative p-5 bg-black/50 glass rounded-2xl border border-white/10 backdrop-blur-xl">
              <Bot className="w-16 h-16 text-indigo-400 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-bold tracking-tight">
              <span className="block text-white mb-2">Bot</span>
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                Dashboard
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
              Manage your Discord bot with a <span className="text-indigo-400">futuristic</span> and powerful interface.
              Moderation, leveling, and economy at your fingertips.
            </p>
          </div>

          <div className="flex justify-center pt-8">
            <MagicButton
              onClick={() => signIn("discord", { callbackUrl: "/dashboard" })}
              className="px-10 py-6 text-lg rounded-xl"
            >
              <Users className="w-6 h-6 mr-3 text-indigo-200" />
              Login with Discord
            </MagicButton>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-24">
        <div className="grid md:grid-cols-3 gap-6">
          <MagicCard gradientColor="rgba(99, 102, 241, 0.15)">
            <div className="h-12 w-12 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-6 border border-indigo-500/20">
              <Shield className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 tracking-wide">Moderation</h3>
            <p className="text-zinc-400 leading-relaxed default-font">
              Advanced auto-mod, logs, and powerful tools to keep your server safe and clean.
            </p>
          </MagicCard>

          <MagicCard gradientColor="rgba(168, 85, 247, 0.15)">
            <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/20">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 tracking-wide">Leveling & XP</h3>
            <p className="text-zinc-400 leading-relaxed">
              Engage your community with a robust XP system, custom rank cards, and rewards.
            </p>
          </MagicCard>

          <MagicCard gradientColor="rgba(236, 72, 153, 0.15)">
            <div className="h-12 w-12 rounded-lg bg-pink-500/10 flex items-center justify-center mb-6 border border-pink-500/20">
              <Users className="w-6 h-6 text-pink-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 tracking-wide">Welcome System</h3>
            <p className="text-zinc-400 leading-relaxed">
              Greet new members with style. Customizable images, auto-roles, and more.
            </p>
          </MagicCard>
        </div>
      </div>
    </main>
  );
}
