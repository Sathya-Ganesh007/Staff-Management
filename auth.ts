import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      authorize(credentials) {
        const adminUser = process.env.ADMIN_USERNAME ?? 'admin';
        const adminPass = process.env.ADMIN_PASSWORD ?? 'admin123';

        if (credentials?.username === adminUser && credentials?.password === adminPass) {
          return { id: '1', name: 'Admin', email: 'admin@staffmanager.local' };
        }
        return null;
      },
    }),
  ],
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.name = token.name ?? 'Admin';
      }
      return session;
    },
  },
});
