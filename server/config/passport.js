const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/User');
const logger = require('./logger');

module.exports = function(passport) {
  passport.use(
    new LocalStrategy(
      {
        usernameField: 'email',
        passwordField: 'password'
      },
      async (email, password, done) => {
        try {
          const user = await User.findOne({ email: email.toLowerCase() });
          
          if (!user) {
            logger.warn(`Login attempt with non-existent email: ${email}`);
            return done(null, false, { message: 'Invalid credentials' });
          }

          if (!user.isActive) {
            logger.warn(`Login attempt with inactive account: ${email}`);
            return done(null, false, { message: 'Account is deactivated' });
          }

          const isMatch = await user.comparePassword(password);
          
          if (!isMatch) {
            logger.warn(`Failed login attempt for user: ${email}`);
            return done(null, false, { message: 'Invalid credentials' });
          }

          logger.info(`Successful login for user: ${email}`);
          return done(null, user);
        } catch (error) {
          logger.error(`Error during local authentication: ${error.message}`);
          return done(error);
        }
      }
    )
  );

  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: process.env.JWT_SECRET
      },
      async (jwt_payload, done) => {
        try {
          const user = await User.findById(jwt_payload.id).select('-password');
          
          if (!user) {
            logger.warn(`JWT authentication failed - user not found: ${jwt_payload.id}`);
            return done(null, false);
          }

          if (!user.isActive) {
            logger.warn(`JWT authentication failed - inactive account: ${user.email}`);
            return done(null, false);
          }

          return done(null, user);
        } catch (error) {
          logger.error(`Error during JWT authentication: ${error.message}`);
          return done(error, false);
        }
      }
    )
  );
};