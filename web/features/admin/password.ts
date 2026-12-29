// web/features/admin/password.ts
const ALPHABET = "abcdefghjkmnpqrstuvwxyzACDEFGHJKLMNPQRTUVWXYZ2346789"; // 52 characters that are hard to mix up

/** 16 random characters, about 91 bits. */
export function generatePassword(length = 16): string {
  const limit = 256 - (256 % ALPHABET.length); // bytes above this would favour the first letters
  let password = "";
  while (password.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
      if (byte < limit && password.length < length) password += ALPHABET.charAt(byte % ALPHABET.length);
    }
  }
  return password;
}
