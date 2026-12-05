// USERS: profile, settings, devices, account deletion (Apple and Google require in-app deletion).
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Db } from '../../shared/db';
import { events } from '../../shared/events';

export function publicUser(u: any) {
  return { id: u.id, phone: u.phone, name: u.name, address: u.address, city: u.city, pincode: u.pincode, photoUrl: u.photo_url };
}

// PROFILE fields the owner can edit: body key -> [column, max length]. Add a field = add a line + a migration.
const PROFILE_FIELDS: Record<string, [string, number]> = {
  name: ['name', 80], address: ['address', 200], city: ['city', 60], pincode: ['pincode', 6], photoUrl: ['photo_url', 500],
};
const LANGS = ['en', 'hi', 'mr', 'gu', 'ta', 'te', 'bn', 'kn', 'ml', 'pa'];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

@Injectable()
export class UsersService {
  constructor(private db: Db) {}

  async getById(id: string) {
    const u = await this.db.one('SELECT * FROM users WHERE id=$1 AND status=$2', [id, 'active']);
    if (!u) throw new NotFoundException();
    return publicUser(u);
  }

  async updateProfile(id: string, body: any) {
    const sets: string[] = [], vals: any[] = [];
    for (const [key, [col, max]] of Object.entries(PROFILE_FIELDS)) {
      if (body?.[key] === undefined) continue;
      const v = String(body[key]).trim();
      if (key === 'name' && v.length < 2) throw new BadRequestException('Name is too short');
      if (key === 'pincode' && v && !/^\d{6}$/.test(v)) throw new BadRequestException('Pincode must be 6 digits');
      if (v.length > max) throw new BadRequestException(`${key} is too long`);
      vals.push(v || null);
      sets.push(`${col}=$${vals.length}`);
    }
    if (!sets.length) throw new BadRequestException('Nothing to update');
    vals.push(id);
    await this.db.query(`UPDATE users SET ${sets.join(', ')}, updated_at=now() WHERE id=$${vals.length}`, vals);
    return this.getById(id);
  }

  async getSettings(id: string) {
    const s = await this.db.one('SELECT * FROM settings WHERE user_id=$1', [id]);
    if (!s) throw new NotFoundException();
    return { dndEnabled: s.dnd_enabled, dndStart: String(s.dnd_start).slice(0, 5), dndEnd: String(s.dnd_end).slice(0, 5), language: s.language };
  }

  async updateSettings(id: string, b: any) {
    const sets: string[] = [], vals: any[] = [];
    const add = (col: string, v: any) => { vals.push(v); sets.push(`${col}=$${vals.length}`); };
    if (b?.dndEnabled !== undefined) { if (typeof b.dndEnabled !== 'boolean') throw new BadRequestException('dndEnabled must be true or false'); add('dnd_enabled', b.dndEnabled); }
    for (const [k, col] of [['dndStart', 'dnd_start'], ['dndEnd', 'dnd_end']]) {
      if (b?.[k] !== undefined) { if (!HHMM.test(b[k])) throw new BadRequestException(`${k} must look like 22:00`); add(col, b[k]); }
    }
    if (b?.language !== undefined) { if (!LANGS.includes(b.language)) throw new BadRequestException('Unsupported language'); add('language', b.language); }
    if (!sets.length) throw new BadRequestException('Nothing to update');
    vals.push(id);
    await this.db.query(`UPDATE settings SET ${sets.join(', ')}, updated_at=now() WHERE user_id=$${vals.length}`, vals);
    return this.getSettings(id);
  }

  async registerDevice(id: string, b: any) {
    if (!['android', 'ios', 'web'].includes(b?.platform)) throw new BadRequestException('platform must be android, ios or web');
    const t = String(b?.pushToken || '');
    if (t.length < 20 || t.length > 4096) throw new BadRequestException('Invalid push token');
    await this.db.query(
      `INSERT INTO devices(user_id, platform, push_token) VALUES ($1,$2,$3)
       ON CONFLICT (push_token) DO UPDATE SET user_id=EXCLUDED.user_id, platform=EXCLUDED.platform, last_seen_at=now()`,
      [id, b.platform, t]);
    return { ok: true };
  }

  // DELETE ACCOUNT: removes personal data, revokes logins, then tells other modules via the 'user.deleted' event.
  async deleteAccount(id: string, b: any) {
    if (b?.confirm !== 'DELETE') throw new BadRequestException('Send {"confirm":"DELETE"} to delete your account');
    const c = await this.db.pool.connect();
    try {
      await c.query('BEGIN');
      await c.query('UPDATE sessions SET revoked_at=now() WHERE user_id=$1 AND revoked_at IS NULL', [id]);
      await c.query('DELETE FROM devices WHERE user_id=$1', [id]);
      await c.query('DELETE FROM settings WHERE user_id=$1', [id]);
      await c.query(`UPDATE users SET status='deleted', phone='deleted:'||id::text, name=NULL, address=NULL, city=NULL,
                     pincode=NULL, photo_url=NULL, deleted_at=now(), updated_at=now() WHERE id=$1`, [id]);
      await c.query('COMMIT');
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
    events.emit('user.deleted', { userId: id });
    return { ok: true };
  }
}
