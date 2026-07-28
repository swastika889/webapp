import User from '@/models/User';
import { setupTestDb, clearTestDb, teardownTestDb } from '../../utils/testDb';

beforeAll(async () => {
  await setupTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('User model', () => {
  it('applies defaults: isAdmin false and avatar null', async () => {
    const user = await User.create({
      fullName: 'Default User',
      email: 'defaults@example.com',
      username: 'defaultuser',
      password: 'hashed',
    });
    expect(user.isAdmin).toBe(false);
    expect(user.avatar).toBeNull();
  });

  it('rejects a document missing a required field', async () => {
    await expect(
      User.create({ email: 'missing@example.com', username: 'missinguser', password: 'hashed' })
    ).rejects.toThrow();
  });

  it('enforces a unique email across users', async () => {
    await User.create({ fullName: 'A', email: 'dupe@example.com', username: 'usera', password: 'hashed' });
    await expect(
      User.create({ fullName: 'B', email: 'dupe@example.com', username: 'userb', password: 'hashed' })
    ).rejects.toThrow();
  });

  it('enforces a unique username across users', async () => {
    await User.create({ fullName: 'A', email: 'a@example.com', username: 'sameusername', password: 'hashed' });
    await expect(
      User.create({ fullName: 'B', email: 'b@example.com', username: 'sameusername', password: 'hashed' })
    ).rejects.toThrow();
  });

  it('lowercases email on save', async () => {
    const user = await User.create({
      fullName: 'Case Test', email: 'MixedCase@Example.com', username: 'casetest', password: 'hashed',
    });
    expect(user.email).toBe('mixedcase@example.com');
  });
});
