# TypeScript Conversion Checklist

## Setup Steps

- [ ] Install dependencies: `npm install --save-dev typescript ts-node @types/node @types/express @types/jsonwebtoken @types/bcrypt @types/pg`
- [ ] Create `tsconfig.json` in backend root
- [ ] Update `package.json` scripts (build, start, dev)
- [ ] Create `src/types/index.ts` with shared interfaces

## File Conversion Order (Recommended)

### 1. Domain Layer (No dependencies on infrastructure)
- [ ] `src/modules/auth/domain/entities/User.js` → `User.ts`

### 2. Infrastructure Layer
- [ ] `src/modules/auth/infrastructure/services/BcryptService.js` → `BcryptService.ts`
- [ ] `src/modules/auth/infrastructure/services/JwtService.js` → `JwtService.ts`
- [ ] `src/modules/auth/infrastructure/repositories/PgUserRepository.js` → `PgUserRepository.ts`
- [ ] `src/config/db.js` → `db.ts`

### 3. Application Layer
- [ ] `src/modules/auth/application/usecases/SignupUseCase.js` → `SignupUseCase.ts`
- [ ] `src/modules/auth/application/usecases/LoginUseCase.js` → `LoginUseCase.ts`
- [ ] `src/modules/auth/application/factories/AuthFactory.js` → `AuthFactory.ts`

### 4. Presentation Layer
- [ ] `src/modules/auth/presentation/controllers/AuthController.js` → `AuthController.ts`
- [ ] `src/modules/auth/presentation/routes/auth.routes.js` → `auth.routes.ts`

### 5. Shared Middleware
- [ ] `src/shared/middleware/adminAuth.js` → `adminAuth.ts`
- [ ] `src/shared/middleware/rateLimiter.js` → `rateLimiter.ts`

### 6. Application Entry Points
- [ ] `src/app.js` → `app.ts`
- [ ] `src/server.js` → `server.ts`

## After Conversion

- [ ] Run `npm run build` to compile TypeScript
- [ ] Fix any type errors reported by TypeScript compiler
- [ ] Test all endpoints (signup, login, getUsers)
- [ ] Update `.gitignore` to exclude `dist/` folder
- [ ] Remove old `.js` files (or keep as backup)

## Quick Reference: Common Conversions

| JavaScript | TypeScript |
|------------|------------|
| `const x = require('y')` | `import x from 'y'` |
| `module.exports = x` | `export default x` |
| `module.exports = { a, b }` | `export { a, b }` |
| `function fn(param)` | `function fn(param: Type): ReturnType` |
| `async function fn()` | `async function fn(): Promise<Type>` |
| `class C { constructor(p) }` | `class C { private p: Type; constructor(p: Type) }` |
| `req, res` | `req: Request, res: Response` |

## Testing After Conversion

```bash
# Build TypeScript
npm run build

# Run in development mode
npm run dev

# Test endpoints
curl -X POST http://localhost:8080/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"12345"}'

curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"12345"}'
```

