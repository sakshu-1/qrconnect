// AUTH: OTP request, OTP verify, refresh, logout.
// Tunable rules are the constants below.
import { BadRequestException, ForbiddenException, HttpException, HttpStatus, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import * as jwt from 'jsonwebtoken';
import { config } from '../../config/config';
import { Db } from '../../shared/db';
import { normalizePhone } from './phone';
import { OTP_PROVIDER, OtpProvider } from './otp-provider';
import { publicUser } from './users.service';

const OTP_TTL_MIN = 5;      // how long a code is valid
const RESEND_GAP_SEC = 30;  // wait between OTP requests for one phone
const MAX_PER_HOUR = 5;     // OTPs per phone per hour (protects your SMS bill)
const MAX_ATTEMPTS = 5;     // wrong guesses per code
const ACCESS_TTL = '1h';    // login token life
const REFRESH_DAYS = 60;    // stay logged in this long

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const tooMany = (msg: string) => new HttpException(msg, HttpStatus.TOO_MANY_REQUESTS);
function safeEqualHex(a: string, b: string) {
  const x = Buffer.from(a, 'hex'), y = Buffer.from(b, 'hex');
  return x.length === y.length && timingSafeEqual(x, y);
}

@Injectable()
export class AuthService {
  constructor(private db: Db, @Inject(OTP_PROVIDER) private provider: OtpProvider) {}

  async requestOtp(rawPhone: string) {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw new BadRequestException('Enter a valid 10-digit Indian mobile number');

    const last = await this.db.one('SELECT created_at FROM otp_requests WHERE phone=$1 ORDER BY created_at DESC LIMIT 1', [phone]);
    if (last && Date.now() - new Date(last.created_at).getTime() < RESEND_GAP_SEC * 1000) {
      throw tooMany(`Please wait ${RESEND_GAP_SEC} seconds before asking for another OTP`);
    }
    const cnt = await this.db.one("SELECT count(*)::int AS n FROM otp_requests WHERE phone=$1 AND created_at > now() - interval '1 hour'", [phone]);
    if (cnt.n >= MAX_PER_HOUR) throw tooMany('Too many OTP requests. Try again in an hour.');

    const code = this.provider.makeCode();
    await this.db.query(
      'INSERT INTO otp_requests(phone, code_hash, expires_at) VALUES ($1,$2, now() + make_interval(mins => $3::int))',
      [phone, sha(code + phone + config.jwtSecret), OTP_TTL_MIN],
    );
    await this.provider.send(phone, code);
    return { ok: true, resendInSeconds: RESEND_GAP_SEC };
  }

  async verifyOtp(rawPhone: string, code: string, deviceLabel?: string) {
    const phone = normalizePhone(rawPhone);
    if (!phone || !/^\d{6}$/.test(String(code || ''))) throw new BadRequestException('Enter the phone number and the 6-digit OTP');

    const row = await this.db.one(
      'SELECT * FROM otp_requests WHERE phone=$1 AND consumed_at IS NULL AND expires_at > now() ORDER BY created_at DESC LIMIT 1', [phone]);
    if (!row) throw new UnauthorizedException('OTP expired. Please request a new one.');
    if (row.attempts >= MAX_ATTEMPTS) throw tooMany('Too many wrong attempts. Request a new OTP.');

    if (!safeEqualHex(sha(code + phone + config.jwtSecret), row.code_hash)) {
      await this.db.query('UPDATE otp_requests SET attempts = attempts + 1 WHERE id=$1', [row.id]);
      throw new UnauthorizedException('Wrong OTP');
    }
    await this.db.query('UPDATE otp_requests SET consumed_at = now() WHERE id=$1', [row.id]);

    let user = await this.db.one('SELECT * FROM users WHERE phone=$1', [phone]);
    if (!user) {
      user = await this.db.one('INSERT INTO users(phone) VALUES ($1) RETURNING *', [phone]);
      await this.db.query('INSERT INTO settings(user_id) VALUES ($1)', [user.id]);
    }
    if (user.status !== 'active') throw new ForbiddenException('This account is not active');
    return this.issueSession(user, deviceLabel);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException();
    const s = await this.db.one(
      'SELECT id, user_id FROM sessions WHERE refresh_hash=$1 AND revoked_at IS NULL AND expires_at > now()', [sha(refreshToken)]);
    if (!s) throw new UnauthorizedException('Please log in again');
    await this.db.query('UPDATE sessions SET revoked_at = now() WHERE id=$1', [s.id]); // rotate: old token dies
    const user = await this.db.one('SELECT * FROM users WHERE id=$1', [s.user_id]);
    if (!user || user.status !== 'active') throw new UnauthorizedException();
    return this.issueSession(user);
  }

  async logout(refreshToken: string) {
    if (refreshToken) await this.db.query('UPDATE sessions SET revoked_at = now() WHERE refresh_hash=$1', [sha(refreshToken)]);
    return { ok: true };
  }

  private async issueSession(user: any, deviceLabel?: string) {
    const accessToken = jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: ACCESS_TTL });
    const refreshToken = randomBytes(32).toString('hex');
    await this.db.query(
      'INSERT INTO sessions(user_id, refresh_hash, device_label, expires_at) VALUES ($1,$2,$3, now() + make_interval(days => $4::int))',
      [user.id, sha(refreshToken), String(deviceLabel || '').slice(0, 80) || null, REFRESH_DAYS],
    );
    return { accessToken, refreshToken, needsProfile: !user.name, user: publicUser(user) };
  }
}
