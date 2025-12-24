import { Metadata } from "next";
import { SignInForm } from "@/components/auth/signin-form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Connexion - Kanban",
  description: "Connectez-vous à votre compte",
};

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d1117] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px),
                             linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        
        {/* Gradient Orbs */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10 px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Tremplin
          </h1>
          <p className="text-gray-400">
            Kanban officiel
          </p>
        </div>
        
        <div className="bg-[#161b22] border border-gray-800 rounded-xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold mb-6 text-white">
            Connexion
          </h2>
          <SignInForm searchParams={searchParams} />
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Pas encore de compte ?{" "}
              <Link 
                href="/auth/signup" 
                className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
              >
                Créer un compte
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
