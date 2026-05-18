import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Admin Password',
      credentials: {
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const adminSecret = process.env['ADMIN_SECRET'];
        if (!adminSecret) throw new Error('ADMIN_SECRET not configured');

        if (credentials?.password === adminSecret) {
          return { id: '1', name: 'Admin', email: 'admin@nextfly.uz', role: 'SUPER_ADMIN' };
        }
        return null;
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  pages: { signIn: '/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token['role'] = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token['role'] as string;
        (session as { accessToken?: string }).accessToken = token['sub'];
      }
      return session;
    },
  },
};
