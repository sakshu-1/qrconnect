// OTP PROVIDERS: how a code reaches the phone. Add a new provider = add a class + one line in createOtpProvider.
import { maskPhone } from './phone';

export const OTP_PROVIDER = 'OTP_PROVIDER';

export interface OtpProvider {
  makeCode(): string;
  send(phone: string, code: string): Promise<void>;
}

// TEST: fixed code 123456, prints to the server console, sends nothing. Development only.
export class TestOtpProvider implements OtpProvider {
  makeCode() { return '123456'; }
  async send(phone: string, code: string) {
    console.log(`[TEST OTP] ${maskPhone(phone)} -> ${code}`);
  }
}

// TODO (before launch): Msg91OtpProvider, needs DLT registration.
// NOTE: Firebase phone login works differently (the app verifies, the server checks an ID token).
// When we wire it, we add POST /auth/firebase instead of a provider class.
export function createOtpProvider(name: string): OtpProvider {
  if (name === 'test') return new TestOtpProvider();
  throw new Error(`OTP_PROVIDER "${name}" is not built yet. Use OTP_PROVIDER=test for now.`);
}
