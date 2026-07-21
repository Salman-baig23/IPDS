import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        await connectDB();
        const user = await User.findOne({ email: credentials?.email }).select("+password").lean();
        if (!user) throw new Error("User nahi mila!");

        const isMatch = await bcrypt.compare(credentials!.password, user.password);
        if (!isMatch) throw new Error("Ghalat password!");

        return { 
          id: user._id.toString(), 
          name: `${user.firstName} ${user.lastName}`, 
          email: user.email, 
          role: user.role, 
          gender: user.gender,
          phoneNumber: user.phoneNumber,
          isPhoneVerified: user.isPhoneVerified, 
          provider: "credentials",
        };
      }
    })
  ],
  callbacks: {
    async signIn({ user, account }: any) {
      if (account?.provider === "google") {
        await connectDB();
        try {
          const existingUser = await User.findOne({ email: user.email });

          if (!existingUser) {
            const names = user.name?.split(" ") || ["User", ""];
            await User.create({
              firstName: names[0],
              lastName: names.slice(1).join(" "),
              email: user.email,
              image: user.image,
              provider: "google",
              password: "google-login-no-pass",
              gender: "Not Specified",
              role: "user",
              isPhoneVerified: false 
            });
          } else {
            if (existingUser.provider !== "google") {
                existingUser.provider = "google";
            }
            if (!existingUser.image || existingUser.image === "") {
                existingUser.image = user.image;
            }
            await existingUser.save();
          }
          return true;
        } catch (error) {
          console.log("Google Login Error:", error);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user, trigger, session }: any) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.role = (user as any).role;
        token.phoneNumber = (user as any).phoneNumber;
        token.isPhoneVerified = (user as any).isPhoneVerified; 
      }

      if (token?.email) {
        try {
          await connectDB();
         
          const dbUser = await User.findOne({ email: token.email }).select("role _id phoneNumber isPhoneVerified").lean(); 
          if (dbUser) {
            token.role = dbUser.role; 
            token.id = dbUser._id.toString();
            token.phoneNumber = dbUser.phoneNumber;
            token.isPhoneVerified = dbUser.isPhoneVerified; 
          }
        } catch (e) {
          console.error("JWT Sync Error:", e);
        }
      }

      if (trigger === "update" && (session?.role || session?.phoneNumber || session?.isPhoneVerified)) {
        if (session.role) token.role = session.role;
        if (session.phoneNumber) token.phoneNumber = session.phoneNumber;
        if (session.isPhoneVerified !== undefined) token.isPhoneVerified = session.isPhoneVerified;
      }

      return token;
    },

    async session({ session, token }: any) {
      if (session.user) {
        // @ts-ignore
        session.user.id = token.id || token.sub; 
        // @ts-ignore
        session.user._id = token.id || token.sub; 
        
        session.user.role = token.role;
        // @ts-ignore
        session.user.phoneNumber = token.phoneNumber;
        // @ts-ignore
        session.user.isPhoneVerified = token.isPhoneVerified;

        try {
          await connectDB();
         
          const dbUser = await User.findOne({ email: token.email })
            .select("image gender firstName lastName provider role phoneNumber isPhoneVerified")
            .lean();
          
          if (dbUser) {
            session.user.image = dbUser.image || "";
            session.user.gender = dbUser.gender;
            session.user.name = `${dbUser.firstName} ${dbUser.lastName}`;
            
            if (dbUser.role) {
                session.user.role = dbUser.role;
            }

            if (dbUser.phoneNumber) {
                // @ts-ignore
                session.user.phoneNumber = dbUser.phoneNumber;
            }

            // @ts-ignore
            session.user.isPhoneVerified = dbUser.isPhoneVerified;

            if (dbUser.provider) {
                // @ts-ignore
                session.user.provider = dbUser.provider;
            }
            
            console.log("✅ SESSION SYNCED: User Role is ->", dbUser.role);
          } else {
              session.user.role = token.role;
              // @ts-ignore
              session.user.phoneNumber = token.phoneNumber;
              // @ts-ignore
              session.user.isPhoneVerified = token.isPhoneVerified;
          }
        } catch (error) {
          console.error("Session Sync Error:", error);
          session.user.role = token.role;
          // @ts-ignore
          session.user.phoneNumber = token.phoneNumber;
          // @ts-ignore
          session.user.isPhoneVerified = token.isPhoneVerified;
        }
      }
      return session;
    }
  },
  pages: { signIn: "/auth/signin" },
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" }
};