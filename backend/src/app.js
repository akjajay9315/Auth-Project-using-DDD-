// const express = require("express");
// const cors = require("cors");
// const authRoutes = require("./modules/auth/presentation/routes/auth.routes");

// const app = express();
// // const cors = require("cors");

// app.use(cors({
//   origin: "http://localhost:5173",
//   credentials: true
// }));

// app.use(express.json());

// app.use("/auth", authRoutes);

// console.log("✅ app created", typeof app);

// module.exports = app;


const express = require('express');
const cors = require('cors');
const authRoutes = require('./modules/auth/presentation/routes/auth.routes');
const pool = require('./config/db');
const PgUserRepository = require('./modules/auth/infrastructure/repositories/PgUserRepository');
const BcryptService = require('./modules/auth/infrastructure/services/BcryptService');
const JwtService = require('./modules/auth/infrastructure/services/JwtService');
const AuthFactory = require('./modules/auth/application/factories/AuthFactory');

const app = express();
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

// Initialize infrastructure / services
const userRepo = new PgUserRepository(pool);
const bcryptService = new BcryptService();
const jwtService = new JwtService(process.env.JWT_SECRET);

// Auth service abstraction used by use cases
const authService = {
  hash: bcryptService.hash.bind(bcryptService),
  compare: bcryptService.compare.bind(bcryptService),
  // expose token generation if needed by use cases later
  sign: jwtService.generate.bind(jwtService),
  verify: jwtService.verify.bind(jwtService),
};

const signupUseCase = AuthFactory.signup(userRepo, authService);
const loginUseCase = AuthFactory.login(userRepo, authService);

app.use('/auth', authRoutes(signupUseCase, loginUseCase, userRepo));

module.exports = app;