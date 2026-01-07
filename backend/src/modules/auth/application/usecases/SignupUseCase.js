const User = require("../../domain/entities/User");

class SignupUseCase {
  constructor(userRepo, authService) {
    this.userRepo = userRepo;
    this.authService = authService;
  }

  async execute(email, password) {
    const hashedPassword = await this.authService.hash(password);
    const user = new User(null, email, hashedPassword, 'user', null);
    return await this.userRepo.save(user);
  }
}

module.exports = SignupUseCase;