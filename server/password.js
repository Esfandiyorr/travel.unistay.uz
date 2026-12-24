// The admin's password, set on the server:
//   docker compose exec turfirma node parol.mjs
// When the phone and the recovery codes are both lost:
//   docker compose exec turfirma node parol.mjs --reset-mfa
import { Account, MIN_PASSWORD } from './account.js';
import { paths } from './config.js';
import { openPrompt } from './prompt.js';

const account = new Account(paths.password);

if (process.argv.includes('--reset-mfa')) {
  if (!(await account.read())?.hash) {
    console.error('Avval admin parolini o‘rnating.');
    process.exit(1);
  }
  await account.reset();
  console.log('Ikki bosqichli kirish o‘chirildi, hamma qurilmadan chiqildi. Parol bilan kiring va ilovani qayta sozlang.');
  process.exit(0);
}

const prompt = openPrompt();
const password = await prompt.ask(`Yangi admin parol (kamida ${MIN_PASSWORD} belgi, yozganda ko‘rinmaydi): `);
if (password.length < MIN_PASSWORD) {
  console.error(`Parol juda qisqa. Kamida ${MIN_PASSWORD} belgi yozing.`);
  process.exit(1);
}
if (password !== await prompt.ask('Parolni yana bir marta yozing: ')) {
  console.error('Ikki parol bir xil emas. Buyruqni qayta bering.');
  process.exit(1);
}
prompt.close();
await account.setPassword(password);
console.log('Parol saqlandi. Avval kirganlar qaytadan kiradi.');
