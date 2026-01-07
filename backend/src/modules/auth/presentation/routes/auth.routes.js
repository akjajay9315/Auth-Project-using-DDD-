// const express = require("express");
// const AuthController = require("../controllers/AuthController");
// const PgUserRepository = require("../../infrastructure/repositories/PgUserRepository");
// const BcryptService = require("../../infrastructure/services/BcryptService");
// const JwtService = require("../../infrastructure/services/JwtService");

// const router = express.Router();

// const userRepo = new PgUserRepository();
// const bcryptService = new BcryptService();
// const jwtService = new JwtService();
// const authService = {
//   hash: bcryptService.hash.bind(bcryptService),
//   compare: bcryptService.compare.bind(bcryptService),
//   sign: jwtService.sign.bind(jwtService),
//   verify: jwtService.verify.bind(jwtService)
// };

// const controller = new AuthController(userRepo, authService);

// console.log("✅ controller created", typeof controller.signup);

// router.post("/signup", controller.signup);
// router.post("/login", controller.login);

// console.log("✅ router created", typeof router);

// module.exports = router;
const express = require("express");
const AuthController = require("../controllers/AuthController");

// Note: this file is at:
// src/modules/auth/presentation/routes/auth.routes.js
// Shared middleware lives at:
// src/shared/middleware/*
// We need to go up FOUR levels (routes -> presentation -> auth -> modules -> src)
// to get back to `src`, then into `shared/middleware`.
const adminAuth = require("../../../../shared/middleware/adminAuth");
const rateLimiter = require("../../../../shared/middleware/rateLimiter");

const router = express.Router();

module.exports = (signupUseCase, loginUseCase, userRepo) => {
  const controller = new AuthController(
    signupUseCase,
    loginUseCase,
    userRepo
  );

  router.post("/signup", controller.signup.bind(controller));
  router.post("/login", controller.login.bind(controller));

  // Admin-only + rate limited endpoint
  router.get(
    "/users",
    rateLimiter,
    adminAuth,
    controller.getUsers.bind(controller)
  );

  return router;
};
