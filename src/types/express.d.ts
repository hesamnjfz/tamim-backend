/** پسوند Express برای Passport */
import type { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    interface User {
      userId: string;
      mobile: string;
      role: UserRole;
    }
  }
}

export {};
