// Runs before every test file's module graph is loaded, so route handlers
// pick up these values when they import lib/mongodb, lib/auth, etc.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/cinebee_test';
process.env.JWT_SECRET = 'test-jwt-secret-do-not-use-in-production';
process.env.FRONTEND_ORIGIN = 'http://localhost:3000';
process.env.EMAIL_USER = 'test@example.com';
process.env.EMAIL_PASS = 'test-app-password';
process.env.KHALTI_SECRET_KEY = 'test-khalti-secret-key';
process.env.KHALTI_BASE_URL = 'https://dev.khalti.com/api/v2';
