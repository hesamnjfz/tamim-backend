import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/** دسترسی فقط با Access JWT معتبر (Bearer) */
@Injectable()
export class AtGuard extends AuthGuard('jwt') {}
