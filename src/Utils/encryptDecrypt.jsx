import CryptoJS from "crypto-js";

/**
 * MUST MATCH Angular:
 * environment.encryptionkey = '1203199320052021'
 */
const ENCRYPTION_KEY = "1203199320052021";

const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_KEY);
const iv = CryptoJS.enc.Utf8.parse(ENCRYPTION_KEY);

// 🔐 SAME as Angular encryptUsingAES256 (actually AES-128)
export function encryptUsingAES(text) {
  const encrypted = CryptoJS.AES.encrypt(
    CryptoJS.enc.Utf8.parse(text),
    key,
    {
      keySize: 128 / 8,
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  // Base64 string (same as Angular)
  return encrypted.toString();
}

export function decryptUsingAES(cipherText) {
  const decrypted = CryptoJS.AES.decrypt(cipherText, key, {
    keySize: 128 / 8,
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return decrypted.toString(CryptoJS.enc.Utf8);
}
