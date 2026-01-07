const LoginUseCase = require("../usecases/LoginUseCase");
const SignupUseCase = require("../usecases/SignupUseCase");

class AuthFactory {
  static signup(userRepo, authService) {
    return new SignupUseCase(userRepo, authService);
  }

  static login(userRepo, authService) {
    return new LoginUseCase(userRepo, authService);
  }
}

module.exports = AuthFactory;
