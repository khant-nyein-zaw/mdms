import { Injectable } from '@nestjs/common';
import { db, users } from '@mdms/db';
import { eq } from 'drizzle-orm';

export type User = typeof users.$inferSelect;

@Injectable()
export class UsersService {
  async findOne(email: string) {
    const result = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    return result;
  }

  async findById(id: string) {
    const result = await db.query.users.findFirst({
      where: eq(users.id, id),
    });
    return result;
  }
}
