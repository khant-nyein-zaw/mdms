import { db } from './index';
import { users } from './schema';
import bcrypt from 'bcrypt';

async function main() {
  await db
    .insert(users)
    .values([
      {
        email: 'admin@mdms.local',
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'ADMIN',
      },
      {
        email: 'rider@mdms.local',
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'RIDER',
      },
    ])
    .onConflictDoNothing();
  console.log('Seed complete');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
