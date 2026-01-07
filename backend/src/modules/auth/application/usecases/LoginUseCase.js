class LoginUseCase {
  constructor(userRepo, authService) {
    this.userRepo = userRepo;
    this.authService = authService;
  }

  async execute({ email, password }) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new Error('User not found');
    }
    const isValid = await this.authService.compare(password, user.password);
    if (!isValid) {
      throw new Error('Invalid password');
    }
    const token = await this.authService.sign(user);
    return { token };
  }
}

module.exports = LoginUseCase;