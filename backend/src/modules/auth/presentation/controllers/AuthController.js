// const AuthFactory = require("../../application/factories/AuthFactory");

// class AuthController {
//   constructor(userRepo, authService) {
//     this.userRepo = userRepo;
//     this.authService = authService;
//   }

//   signup = async (req, res) => {
//     try {
//       const useCase = AuthFactory.signup(this.userRepo, this.authService);
//       const result = await useCase.execute(req.body);
//       res.json(result);
//     } catch (err) {
//       res.status(400).json({ message: err.message });
//     }
//   };

//   login = async (req, res) => {
//     try {
//       const useCase = AuthFactory.login(this.userRepo, this.authService);
//       const result = await useCase.execute(req.body);
//       res.json(result);
//     } catch (err) {
//       res.status(400).json({ message: err.message });
//     }
//   };
// }

// module.exports = AuthController;


class AuthController {
  constructor(signupUseCase, loginUseCase, userRepo) {
    this.signupUseCase = signupUseCase;
    this.loginUseCase = loginUseCase;
    this.userRepo = userRepo;
  }

  async signup(req, res) {
    try {
      const { email, password } = req.body;
      const user = await this.signupUseCase.execute(email, password);
      res.status(201).json({ message: 'User created', user: { id: user.id, email: user.email, role: user.role } });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await this.loginUseCase.execute({ email, password });
      res.json(result);
    } catch (error) {
      res.status(401).json({ message: error.message });
    }
  }

  async getUsers(req, res) {
    try {
      const { search, sort, order } = req.query;
      const users = await this.userRepo.findAll({ search, sort, order });
      res.json({ users });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
}

module.exports = AuthController;