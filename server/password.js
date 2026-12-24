// docker compose exec turfirma node parol.mjs
import { MIN_PASSWORD, savePassword } from './auth.js';
import { paths } from './config.js';
import { openPrompt } from './prompt.js';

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
await savePassword(paths.password, password);
console.log('Parol saqlandi. Avval kirganlar qaytadan kiradi.');
