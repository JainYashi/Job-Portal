import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/user.model.js";
import Recruiter from "../models/recruiter.model.js";
import { ENV } from "./env.js";
import { getIO } from "../socket/socket.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: ENV.GOOGLE_CLIENT_ID,
      clientSecret: ENV.GOOGLE_CLIENT_SECRET,
      callbackURL: ENV.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        if (!email) {
          return done(
            new Error("Google profile does not contain an email."),
            null,
          );
        }

        // Reject if the email is already registered as a recruiter
        const existingRecruiter = await Recruiter.findOne({ email });
        if (existingRecruiter) {
          return done(
            new Error(
              "This email is already registered as a recruiter. Please use recruiter login instead.",
            ),
            null,
          );
        }

        // Look for existing user by providerId first
        let user = await User.findOne({
          provider: "google",
          providerId: profile.id,
        });

        if (!user) {
          // If a local account already exists with same email, reuse it
          user = await User.findOne({ email });
        }

        if (user) {
          // Link the account if it is an existing local user
          if (user.provider !== "google") {
            user.provider = "google";
            user.providerId = profile.id;
            user.isEmailVerified = true;
            await user.save({ validateBeforeSave: false });
          }
          return done(null, user);
        }

        // Create new user for Google login
        const newUser = await User.create({
          name: profile.displayName || email.split("@")[0],
          email,
          password: null,
          provider: "google",
          providerId: profile.id,
          isEmailVerified: true,
        });
        const io = getIO();

io.to("admin").emit("admin:user-created", {
    userId: newUser._id,
});

        return done(null, newUser);
      } catch (error) {
        return done(error, null);
      }
    },
  ),
);

export default passport;
