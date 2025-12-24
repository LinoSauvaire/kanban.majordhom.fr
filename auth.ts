import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const validated = loginSchema.safeParse(credentials);
        
        if (!validated.success) {
          return null;
        }

        const { email, password } = validated.data;

        // Vérifier si l'email est autorisé
        const domain = email.split('@')[1]; // tremplin.dev (sans @)
        const defaultDomain = process.env.DEFAULT_ALLOWED_DOMAIN?.replace('@', '') || "tremplin.dev";
        
        const allowedDomain = await prisma.allowedEmail.findFirst({
          where: {
            OR: [
              { email: email },
              { domain: domain },
              { domain: `@${domain}` },
              { domain: defaultDomain },
              { domain: `@${defaultDomain}` },
            ],
            isActive: true,
          },
        });

        if (!allowedDomain) {
          throw new Error(`Adresse email non autorisée. Seules les adresses ${defaultDomain} sont acceptées.`);
        }

        // Trouver l'utilisateur
        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.isActive) {
          throw new Error("Utilisateur non trouvé ou inactif");
        }

        // Vérifier le mot de passe
        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
          throw new Error("Mot de passe incorrect");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
  session: {
    strategy: "jwt",
  },
});
