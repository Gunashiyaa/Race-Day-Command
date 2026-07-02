# TODO - Race Day Command Center (Production-ready Full Stack)

## Module 1: Backend Foundation
- [ ] Audit current backend entrypoints/middleware wiring (`backend/server.js`, `backend/config/db.js`).
- [ ] Add health route/controller/service modules.
- [x] Wire centralized error handling middleware into Express.
- [x] Add endpoints:
  - [x] `GET /api/health/live`
  - [x] `GET /api/health/ready`
- [x] Ensure backward compatibility:
  - [x] keep `GET /api/health` response working
  - [x] keep `GET /` response working
- [ ] Implement production-safe request logging improvements (minimal, non-breaking).
- [ ] Test with Thunder Client (document requests + expected responses).
- [ ] Verify error handling + JSON error shape.
- [ ] Verify MongoDB readiness logic.

## Next: Module 2 Authentication
- [ ] (Not started yet) User model, register/login JWT auth, validation, middleware

