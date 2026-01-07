# TypeScript Conversion Guide for Backend

This guide explains how to convert each file in the backend from JavaScript to TypeScript.

## Step 1: Install Dependencies

First, install TypeScript and type definitions:

```bash
npm install --save-dev typescript ts-node @types/node @types/express @types/jsonwebtoken @types/bcrypt @types/pg
```

## Step 2: Create tsconfig.json

Create `tsconfig.json` in the backend root:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "lib": ["ES2020"],
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## Step 3: Update package.json Scripts

Update `package.json` scripts:

```json
{
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "dev": "ts-node src/server.ts",
    "dev:watch": "nodemon --watch src --ext ts --exec ts-node src/server.ts"
  }
}
```

## Step 4: Create Type Definitions

Create `src/types/index.ts` for shared types:

```typescript
// src/types/index.ts
export interface User {
  id: number | null;
  email: string;
  password: string | null;
  role: 'user' | 'admin';
  createdAt: Date | null;
}

export interface AuthService {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
  sign(user: User): Promise<string>;
  verify(token: string): any;
}

export interface UserRepository {
  save(user: User): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findAll(options: { search?: string; sort?: string; order?: string }): Promise<User[]>;
}

export interface JwtPayload {
  id: number;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}
```

---

## File-by-File Conversion Guide

### 1. `src/config/db.ts`

**Before (db.js):**
```javascript
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

module.exports = pool;
```

**After (db.ts):**
```typescript
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool: Pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
});

export default pool;
```

**Key Changes:**
- `require` → `import`
- `module.exports` → `export default`
- Added type annotation: `pool: Pool`
- Import `dotenv` instead of `require("dotenv").config()`

---

### 2. `src/modules/auth/domain/entities/User.ts`

**Before (User.js):**
```javascript
class User {
  constructor(id, email, password, role, createdAt) {
    this.id = id;
    this.email = email;
    this.password = password;
    this.role = role;
    this.createdAt = createdAt;
  }
}

module.exports = User;
```

**After (User.ts):**
```typescript
export class User {
  id: number | null;
  email: string;
  password: string | null;
  role: 'user' | 'admin';
  createdAt: Date | null;

  constructor(
    id: number | null,
    email: string,
    password: string | null,
    role: 'user' | 'admin',
    createdAt: Date | null
  ) {
    this.id = id;
    this.email = email;
    this.password = password;
    this.role = role;
    this.createdAt = createdAt;
  }
}
```

**Key Changes:**
- Added explicit property declarations with types
- Used union types: `number | null`, `'user' | 'admin'`
- `module.exports` → `export class`

---

### 3. `src/modules/auth/infrastructure/services/BcryptService.ts`

**Before (BcryptService.js):**
```javascript
const bcrypt = require('bcrypt');

class BcryptService {
  async hash(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  async compare(password, hash) {
    return await bcrypt.compare(password, hash);
  }
}

module.exports = BcryptService;
```

**After (BcryptService.ts):**
```typescript
import bcrypt from 'bcrypt';

export class BcryptService {
  async hash(password: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }
}
```

**Key Changes:**
- Added parameter types: `password: string`, `hash: string`
- Added return types: `Promise<string>`, `Promise<boolean>`
- `require` → `import`
- `module.exports` → `export class`

---

### 4. `src/modules/auth/infrastructure/services/JwtService.ts`

**Before (JwtService.js):**
```javascript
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
```

**After (JwtService.ts):**
```typescript
import jwt from 'jsonwebtoken';
import { User, JwtPayload } from '../../../types';

export class JwtService {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  generate(user: User): string {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      this.secret,
      { expiresIn: '1h' }
    );
  }

  verify(token: string): JwtPayload {
    return jwt.verify(token, this.secret) as JwtPayload;
  }
}
```

**Key Changes:**
- Added `private secret: string` property
- Added parameter types: `secret: string`, `user: User`, `token: string`
- Added return types: `string`, `JwtPayload`
- Used type assertion: `as JwtPayload`
- Imported types from shared types file

---

### 5. `src/modules/auth/infrastructure/repositories/PgUserRepository.ts`

**Before (PgUserRepository.js):**
```javascript
const User = require("../../domain/entities/User");

class PgUserRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async save(user) {
    const query = 'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role, created_at';
    const values = [user.email, user.password, user.role];
    const result = await this.pool.query(query, values);
    return new User(result.rows[0].id, result.rows[0].email, null, result.rows[0].role, result.rows[0].created_at);
  }

  async findByEmail(email) {
    const query = 'SELECT id, email, password, role, created_at FROM users WHERE email = $1';
    const result = await this.pool.query(query, [email]);
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return new User(row.id, row.email, row.password, row.role, row.created_at);
  }

  async findAll({ search, sort = 'created_at', order = 'desc' }) {
    let query = 'SELECT id, email, role, created_at FROM users WHERE 1=1';
    const values = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND email ILIKE $${paramIndex}`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    const validSortFields = ['email', 'role', 'created_at'];
    if (!validSortFields.includes(sort)) sort = 'created_at';
    const validOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${sort} ${validOrder}`;

    const result = await this.pool.query(query, values);
    return result.rows.map(row => new User(row.id, row.email, null, row.role, row.created_at));
  }
}

module.exports = PgUserRepository;
```

**After (PgUserRepository.ts):**
```typescript
import { Pool } from 'pg';
import { User } from '../../domain/entities/User';
import { UserRepository } from '../../../types';

interface FindAllOptions {
  search?: string;
  sort?: string;
  order?: string;
}

export class PgUserRepository implements UserRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async save(user: User): Promise<User> {
    const query = 'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role, created_at';
    const values: (string | null)[] = [user.email, user.password, user.role];
    const result = await this.pool.query(query, values);
    const row = result.rows[0];
    return new User(
      row.id,
      row.email,
      null,
      row.role,
      row.created_at
    );
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT id, email, password, role, created_at FROM users WHERE email = $1';
    const result = await this.pool.query(query, [email]);
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return new User(row.id, row.email, row.password, row.role, row.created_at);
  }

  async findAll(options: FindAllOptions): Promise<User[]> {
    const { search, sort = 'created_at', order = 'desc' } = options;
    let query = 'SELECT id, email, role, created_at FROM users WHERE 1=1';
    const values: string[] = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND email ILIKE $${paramIndex}`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    const validSortFields = ['email', 'role', 'created_at'];
    const validSort = validSortFields.includes(sort) ? sort : 'created_at';
    const validOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${validSort} ${validOrder}`;

    const result = await this.pool.query(query, values);
    return result.rows.map(row => 
      new User(row.id, row.email, null, row.role, row.created_at)
    );
  }
}
```

**Key Changes:**
- Added `implements UserRepository` to enforce interface contract
- Added `private pool: Pool` property
- Added parameter types and return types
- Created `FindAllOptions` interface for better type safety
- Used type annotations for arrays: `(string | null)[]`, `string[]`
- Destructured options parameter with default values

---

### 6. `src/modules/auth/application/usecases/SignupUseCase.ts`

**Before (SignupUseCase.js):**
```javascript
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
```

**After (SignupUseCase.ts):**
```typescript
import { User } from '../../domain/entities/User';
import { UserRepository, AuthService } from '../../../types';

export class SignupUseCase {
  private userRepo: UserRepository;
  private authService: AuthService;

  constructor(userRepo: UserRepository, authService: AuthService) {
    this.userRepo = userRepo;
    this.authService = authService;
  }

  async execute(email: string, password: string): Promise<User> {
    const hashedPassword = await this.authService.hash(password);
    const user = new User(null, email, hashedPassword, 'user', null);
    return await this.userRepo.save(user);
  }
}
```

**Key Changes:**
- Added private property declarations with types
- Added parameter types: `email: string`, `password: string`
- Added return type: `Promise<User>`
- Used interface types: `UserRepository`, `AuthService`

---

### 7. `src/modules/auth/application/usecases/LoginUseCase.ts`

**Before (LoginUseCase.js):**
```javascript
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
```

**After (LoginUseCase.ts):**
```typescript
import { UserRepository, AuthService } from '../../../types';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResult {
  token: string;
}

export class LoginUseCase {
  private userRepo: UserRepository;
  private authService: AuthService;

  constructor(userRepo: UserRepository, authService: AuthService) {
    this.userRepo = userRepo;
    this.authService = authService;
  }

  async execute(credentials: LoginCredentials): Promise<LoginResult> {
    const { email, password } = credentials;
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new Error('User not found');
    }
    if (!user.password) {
      throw new Error('User password not available');
    }
    const isValid = await this.authService.compare(password, user.password);
    if (!isValid) {
      throw new Error('Invalid password');
    }
    const token = await this.authService.sign(user);
    return { token };
  }
}
```

**Key Changes:**
- Created `LoginCredentials` interface for better type safety
- Created `LoginResult` interface for return type
- Added null check for `user.password` (since it can be `null`)
- Added proper types throughout

---

### 8. `src/modules/auth/application/factories/AuthFactory.ts`

**Before (AuthFactory.js):**
```javascript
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
```

**After (AuthFactory.ts):**
```typescript
import { LoginUseCase } from '../usecases/LoginUseCase';
import { SignupUseCase } from '../usecases/SignupUseCase';
import { UserRepository, AuthService } from '../../../types';

export class AuthFactory {
  static signup(userRepo: UserRepository, authService: AuthService): SignupUseCase {
    return new SignupUseCase(userRepo, authService);
  }

  static login(userRepo: UserRepository, authService: AuthService): LoginUseCase {
    return new LoginUseCase(userRepo, authService);
  }
}
```

**Key Changes:**
- Added parameter types: `userRepo: UserRepository`, `authService: AuthService`
- Added return types: `SignupUseCase`, `LoginUseCase`
- Used interface types for dependencies

---

### 9. `src/modules/auth/presentation/controllers/AuthController.ts`

**Before (AuthController.js):**
```javascript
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
```

**After (AuthController.ts):**
```typescript
import { Request, Response } from 'express';
import { SignupUseCase } from '../../application/usecases/SignupUseCase';
import { LoginUseCase } from '../../application/usecases/LoginUseCase';
import { UserRepository } from '../../../types';

export class AuthController {
  private signupUseCase: SignupUseCase;
  private loginUseCase: LoginUseCase;
  private userRepo: UserRepository;

  constructor(signupUseCase: SignupUseCase, loginUseCase: LoginUseCase, userRepo: UserRepository) {
    this.signupUseCase = signupUseCase;
    this.loginUseCase = loginUseCase;
    this.userRepo = userRepo;
  }

  async signup(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
      }
      const user = await this.signupUseCase.execute(email, password);
      res.status(201).json({
        message: 'User created',
        user: { id: user.id, email: user.email, role: user.role }
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ message });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
      }
      const result = await this.loginUseCase.execute({ email, password });
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(401).json({ message });
    }
  }

  async getUsers(req: Request, res: Response): Promise<void> {
    try {
      const { search, sort, order } = req.query;
      const users = await this.userRepo.findAll({ search, sort, order });
      res.json({ users });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ message });
    }
  }
}
```

**Key Changes:**
- Imported Express types: `Request`, `Response`
- Added return type: `Promise<void>`
- Added validation for required fields
- Proper error handling with type checking: `error instanceof Error`
- Used interface types for dependencies

---

### 10. `src/modules/auth/presentation/routes/auth.routes.ts`

**Before (auth.routes.js):**
```javascript
const express = require("express");
const AuthController = require("../controllers/AuthController");
const adminAuth = require("../../../../shared/middleware/adminAuth");
const rateLimiter = require("../../../../shared/middleware/rateLimiter");

const router = express.Router();

module.exports = (signupUseCase, loginUseCase, userRepo) => {
  const controller = new AuthController(signupUseCase, loginUseCase, userRepo);

  router.post("/signup", controller.signup.bind(controller));
  router.post("/login", controller.login.bind(controller));

  router.get(
    "/users",
    rateLimiter,
    adminAuth,
    controller.getUsers.bind(controller)
  );

  return router;
};
```

**After (auth.routes.ts):**
```typescript
import express, { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import adminAuth from '../../../../shared/middleware/adminAuth';
import rateLimiter from '../../../../shared/middleware/rateLimiter';
import { SignupUseCase } from '../../application/usecases/SignupUseCase';
import { LoginUseCase } from '../../application/usecases/LoginUseCase';
import { UserRepository } from '../../../types';

const router: Router = express.Router();

export default (signupUseCase: SignupUseCase, loginUseCase: LoginUseCase, userRepo: UserRepository): Router => {
  const controller = new AuthController(signupUseCase, loginUseCase, userRepo);

  router.post("/signup", controller.signup.bind(controller));
  router.post("/login", controller.login.bind(controller));

  router.get(
    "/users",
    rateLimiter,
    adminAuth,
    controller.getUsers.bind(controller)
  );

  return router;
};
```

**Key Changes:**
- Imported `Router` type from Express
- Added type annotations for parameters: `signupUseCase: SignupUseCase`, etc.
- Added return type: `Router`
- Used `export default` instead of `module.exports`

---

### 11. `src/shared/middleware/adminAuth.ts`

**Before (adminAuth.js):**
```javascript
const JwtService = require('../../modules/auth/infrastructure/services/JwtService');
require('dotenv').config();

const jwtService = new JwtService(process.env.JWT_SECRET);

const adminAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwtService.verify(token);
    if (decoded.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = adminAuth;
```

**After (adminAuth.ts):**
```typescript
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '../../modules/auth/infrastructure/services/JwtService';
import { JwtPayload } from '../../types';
import dotenv from 'dotenv';

dotenv.config();

const jwtService = new JwtService(process.env.JWT_SECRET!);

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

const adminAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ message: 'No token provided' });
    return;
  }

  try {
    const decoded = jwtService.verify(token);
    if (decoded.role !== 'admin') {
      res.status(403).json({ message: 'Admin access required' });
      return;
    }
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export default adminAuth;
```

**Key Changes:**
- Imported Express types: `Request`, `Response`, `NextFunction`
- Created `AuthRequest` interface extending `Request` with `user` property
- Added return type: `void`
- Used non-null assertion: `process.env.JWT_SECRET!` (you should validate this)
- Added explicit return statements for early exits

---

### 12. `src/shared/middleware/rateLimiter.ts`

**Before (rateLimiter.js):**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

module.exports = limiter;
```

**After (rateLimiter.ts):**
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

export default limiter;
```

**Key Changes:**
- `require` → `import`
- `module.exports` → `export default`
- No type annotations needed (TypeScript infers from express-rate-limit types)

---

### 13. `src/app.ts`

**Before (app.js):**
```javascript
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

const userRepo = new PgUserRepository(pool);
const bcryptService = new BcryptService();
const jwtService = new JwtService(process.env.JWT_SECRET);

const authService = {
  hash: bcryptService.hash.bind(bcryptService),
  compare: bcryptService.compare.bind(bcryptService),
  sign: jwtService.generate.bind(jwtService),
  verify: jwtService.verify.bind(jwtService),
};

const signupUseCase = AuthFactory.signup(userRepo, authService);
const loginUseCase = AuthFactory.login(userRepo, authService);

app.use('/auth', authRoutes(signupUseCase, loginUseCase, userRepo));

module.exports = app;
```

**After (app.ts):**
```typescript
import express, { Express } from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/presentation/routes/auth.routes';
import pool from './config/db';
import { PgUserRepository } from './modules/auth/infrastructure/repositories/PgUserRepository';
import { BcryptService } from './modules/auth/infrastructure/services/BcryptService';
import { JwtService } from './modules/auth/infrastructure/services/JwtService';
import { AuthFactory } from './modules/auth/application/factories/AuthFactory';
import { AuthService } from './types';
import dotenv from 'dotenv';

dotenv.config();

const app: Express = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

// Initialize infrastructure / services
const userRepo = new PgUserRepository(pool);
const bcryptService = new BcryptService();
const jwtService = new JwtService(process.env.JWT_SECRET!);

// Auth service abstraction used by use cases
const authService: AuthService = {
  hash: bcryptService.hash.bind(bcryptService),
  compare: bcryptService.compare.bind(bcryptService),
  sign: jwtService.generate.bind(jwtService),
  verify: jwtService.verify.bind(jwtService),
};

const signupUseCase = AuthFactory.signup(userRepo, authService);
const loginUseCase = AuthFactory.login(userRepo, authService);

app.use('/auth', authRoutes(signupUseCase, loginUseCase, userRepo));

export default app;
```

**Key Changes:**
- Imported `Express` type
- Added type annotation: `app: Express`
- Added type annotation: `authService: AuthService`
- Used non-null assertion for `JWT_SECRET` (should validate)
- `module.exports` → `export default`

---

### 14. `src/server.ts`

**Before (server.js):**
```javascript
delete process.env.PORT;
require("dotenv").config();

console.log("✅ server.js loaded");

const app = require("./app");

console.log("✅ app imported", app);

const PORT = 8080;
console.log("final PORT:", PORT);

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
```

**After (server.ts):**
```typescript
import dotenv from 'dotenv';
import app from './app';

dotenv.config();

console.log("✅ server.ts loaded");

const PORT: number = 8080;
console.log("final PORT:", PORT);

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
```

**Key Changes:**
- `require` → `import`
- Added type annotation: `PORT: number`
- Removed `delete process.env.PORT` (not needed)
- Cleaner imports

---

## Step 5: Update Types File

Make sure `src/types/index.ts` includes all necessary interfaces:

```typescript
// src/types/index.ts
import { User } from '../modules/auth/domain/entities/User';

export { User };

export interface AuthService {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
  sign(user: User): Promise<string>;
  verify(token: string): JwtPayload;
}

export interface UserRepository {
  save(user: User): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findAll(options: { search?: string; sort?: string; order?: string }): Promise<User[]>;
}

export interface JwtPayload {
  id: number;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}
```

---

## Step 6: Build and Run

1. **Build TypeScript:**
   ```bash
   npm run build
   ```

2. **Run production:**
   ```bash
   npm start
   ```

3. **Run development:**
   ```bash
   npm run dev
   ```

---

## Summary of Key TypeScript Patterns Used

1. **Type Annotations**: Added types to all parameters and return values
2. **Interfaces**: Created interfaces for contracts (`UserRepository`, `AuthService`)
3. **Union Types**: Used `|` for nullable types (`number | null`)
4. **Type Assertions**: Used `as` for type casting when needed
5. **Generic Types**: Used `Promise<T>` for async functions
6. **Express Types**: Used `Request`, `Response`, `NextFunction` from `@types/express`
7. **Private Properties**: Used `private` keyword for encapsulation
8. **Implements**: Used `implements` to enforce interface contracts
9. **Export/Import**: Converted all `require`/`module.exports` to ES6 `import`/`export`

---

## Common Issues and Solutions

1. **Module Resolution**: Make sure `tsconfig.json` has `"moduleResolution": "node"`
2. **CommonJS**: Keep `"module": "CommonJS"` for Node.js compatibility
3. **Type Definitions**: Install all `@types/*` packages for libraries
4. **Environment Variables**: Use `process.env.VAR!` with non-null assertion or validate
5. **Error Handling**: Always check `error instanceof Error` before accessing `.message`

---

This guide covers all files in your backend. Follow the patterns shown here to convert each file systematically.

