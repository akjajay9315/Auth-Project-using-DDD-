// const jwt = require('jsonwebtoken');

// class JwtService {
//   sign(payload) {
//     return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
//   }

//   verify(token) {
//     return jwt.verify(token, process.env.JWT_SECRET);
//   }
// }

// module.exports = JwtService;
const jwt = require('jsonwebtoken');

class JwtService {
  constructor(secret) {
    this.secret = secret;
  }

  generate(user) {
    return jwt.sign({ id: user.id, email: user.email, role: user.role }, this.secret, { expiresIn: '1h' });
  }

  verify(token) {
    return jwt.verify(token, this.secret);
  }
}

module.exports = JwtService;