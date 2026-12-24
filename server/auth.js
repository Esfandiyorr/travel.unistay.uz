// Admin sign-in in two steps, like the student platform: the password, then a six-digit code
// from an authenticator app. The panel stays closed until the second step has been set up.
import qrcode from 'qrcode-generator';
import { alert, escapeHtml, icon, layout } from '../worker/views.js';
import { Account, isSealed, seal } from './account.js';
import { authenticatorLink } from './totp.js';

const SESSION = '__Host-unistay_admin';
const SESSION_SECONDS = 7 * 24 * 60 * 60;
// Shows that the password was right a moment ago. It opens only the pages of the second step.
const STEP = '__Host-unistay_admin_qadam';
const STEP_SECONDS = 15 * 60;
const WINDOW = 15 * 60 * 1000;
const WRONG_CODE = 'Kod noto‘g‘ri. Ilovadagi yangi kodni kiriting. Telefoningizda vaqt avtomatik sozlangan bo‘lsin.';
const TOO_MANY = 'Urinishlar ko‘p bo‘ldi. 15 daqiqadan keyin qayta urinib ko‘ring.';

const headers = {
  'Cache-Control': 'no-store',
  'Content-Type': 'text/html; charset=utf-8',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

function cookieHeaders(cookies) {
  return Object.entries(cookies).map(([name, [value, age]]) => [
    'Set-Cookie', `${name}=${value}; Max-Age=${age}; Path=/; HttpOnly; Secure; SameSite=Lax`]);
}

const page = (body, { status = 200, cookies = {} } = {}) => new Response(layout('Admin panelga kirish — UniStay', `
  <section class="wrap narrow inside"><article class="result-card">${body}</article></section>`, { admin: true }), {
  status, headers: [...Object.entries(headers), ...cookieHeaders(cookies)],
});

const redirect = (location, cookies = {}) => new Response(null, {
  status: 303, headers: [['Location', location], ['Cache-Control', 'no-store'], ...cookieHeaders(cookies)],
});

const heading = (name, title) => `<span class="result-icon">${icon(name)}</span><h1>${title}</h1>`;

const codeField = (label, focus = '') => `<label>${label}
  <input name="code" required ${focus} autocomplete="one-time-code" autocapitalize="none" spellcheck="false" maxlength="20" class="code-input"></label>`;

const passwordPage = (error, status) => page(`
  ${heading('lock', 'Admin panelga kirish')}
  ${alert(error)}
  <form class="login-form" method="post" action="/admin/kirish">
    <label>Parol<input type="password" name="password" required autofocus autocomplete="current-password" maxlength="200"></label>
    <button class="button button--primary full-width" type="submit">Kirish ${icon('arrow')}</button>
  </form>`, { status });

const codePage = (error, status) => page(`
  ${heading('shield', 'Ikkinchi bosqich')}
  <p>Telefoningizdagi autentifikator ilovada <b>UniStay Travel</b> yozuvi ostidagi 6 xonali kodni yozing.</p>
  ${alert(error)}
  <form class="login-form" method="post" action="/admin/kod">
    ${codeField('Ilovadagi kod yoki zaxira kod', 'autofocus')}
    <button class="button button--primary full-width" type="submit">Kirish ${icon('arrow')}</button>
  </form>
  <p class="fine-print">Telefon yoningizda bo‘lmasa, zaxira kodlardan birini yozing. Har biri bir marta ishlaydi.</p>`, { status });

// Drawn as shapes inside the page: the page's policy allows no images from elsewhere.
function qrPicture(text) {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const size = code.getModuleCount();
  let path = '';
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) if (code.isDark(row, column)) path += `M${column + 4} ${row + 4}h1v1h-1z`;
  }
  return `<svg class="mfa-qr" viewBox="0 0 ${size + 8} ${size + 8}" role="img" aria-label="Autentifikator ilova uchun QR kod" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
}

const setupPage = (key, error, status) => page(`
  ${heading('shield', 'Ikki bosqichli kirish')}
  <p>Bir marta sozlanadi. Keyin har safar paroldan so‘ng telefoningizdagi kod so‘raladi.</p>
  ${alert(error)}
  <ol class="mfa-steps">
    <li>Telefoningizga <b>Google Authenticator</b> ilovasini o‘rnating (Microsoft Authenticator yoki Aegis ham bo‘ladi).</li>
    <li>Ilovada <b>+</b> ni bosib, QR kodni skanerlang.
      ${qrPicture(authenticatorLink(key))}
      <span class="fine-print">Shu telefonning o‘zida ochgan bo‘lsangiz, tugmani bosing yoki kalitni ilovaga qo‘lda kiriting.</span>
      <a class="button button--outline full-width" href="${escapeHtml(authenticatorLink(key))}">Ilovada ochish ${icon('arrow')}</a>
      <span class="mfa-key"><code id="mfa-key">${key.match(/.{1,4}/g).join(' ')}</code>
        <button class="button button--outline button--small" type="button" data-copy="mfa-key" data-copied="Nusxalandi" data-selected="Kalit belgilandi">${icon('copy')}<span>Nusxalash</span></button></span>
    </li>
    <li>Ilova ko‘rsatgan 6 xonali kodni yozing.</li>
  </ol>
  <form class="login-form" method="post" action="/admin/sozlash">
    ${codeField('Ilovadagi kod')}
    <button class="button button--primary full-width" type="submit">${icon('check')} Yoqish</button>
  </form>`, { status });

const recoveryPage = (codes, title, cookies) => page(`
  ${heading('check', title)}
  <p>Zaxira kodlarni <b>hozir yozib oling</b>, ular faqat bir marta ko‘rsatiladi. Telefon yo‘qolsa, har bir kod bir marta kirishga yaraydi.</p>
  <pre class="recovery-codes" id="recovery-codes">${codes.join('\n')}</pre>
  <button class="button button--outline full-width" type="button" data-copy="recovery-codes" data-copied="Nusxalandi" data-selected="Kodlar belgilandi">${icon('copy')}<span>Hammasini nusxalash</span></button>
  <p class="fine-print">Ularni telefonning o‘zida emas, qog‘ozda yoki boshqa joyda saqlang. Hech kimga yubormang.</p>
  <a class="button button--primary full-width" href="/admin">Yozib oldim, admin panelga o‘tish ${icon('arrow')}</a>`, { cookies });

const securityPage = (record, error, status) => page(`
  ${heading('shield', 'Kirish himoyasi')}
  <p>Ikki bosqichli kirish yoqilgan. Zaxira kodlar qoldi: <b>${record.mfa.recovery.length}</b> ta.</p>
  ${alert(error)}
  <form class="login-form" method="post" action="/admin/himoya">
    ${codeField('Ilovadagi kod yoki zaxira kod')}
    <button class="button button--outline full-width" type="submit" name="action" value="kodlar">Yangi zaxira kodlar olish</button>
    <button class="button button--outline full-width" type="submit" name="action" value="telefon">Telefonni almashtirish</button>
  </form>
  <p class="fine-print">Yangi zaxira kodlar olinsa, eskilari ishlamaydi. Telefon almashtirilsa, hamma qurilmadan chiqiladi va ilova qayta sozlanadi.</p>
  <a class="button button--primary full-width" href="/admin">${icon('back')} Admin panelga qaytish</a>`, { status });

// Counts tries in the last 15 minutes, for each visitor and for everyone together.
class Tries {
  constructor(each, all) {
    this.each = each;
    this.all = all;
    this.times = new Map();
  }

  allow(address) {
    const since = Date.now() - WINDOW;
    let all = 0;
    for (const [key, times] of this.times) {
      const recent = times.filter((time) => time > since);
      if (recent.length) this.times.set(key, recent);
      else this.times.delete(key);
      all += recent.length;
    }
    const own = this.times.get(address) ?? [];
    if (own.length >= this.each || all >= this.all) return false;
    this.times.set(address, [...own, Date.now()]);
    return true;
  }

  forget(address) {
    this.times.delete(address);
  }
}

export class AdminAuth {
  constructor(file, origin) {
    this.account = new Account(file);
    this.origin = origin;
    this.passwordTries = new Tries(8, 60);
    // Counted apart: a right password must not give new tries at the code.
    this.codeTries = new Tries(8, 30);
  }

  // Returns a response to send, or null when the request may go on to the admin panel.
  async check(request, path, address) {
    const record = await this.account.read();
    if (!record?.hash) return page('<h1>Admin parol hali o‘rnatilmagan</h1><p>Serverda parol o‘rnatish buyrug‘ini bajaring: docs/uzcloud.md.</p>', { status: 503 });
    const post = request.method === 'POST';
    const origin = request.headers.get('Origin');
    if (post && origin !== this.origin && !(origin === 'null' && request.headers.get('Sec-Fetch-Site') === 'same-origin')) {
      return passwordPage('Formani shu sahifadan qayta yuboring.', 403);
    }
    const cookies = Object.fromEntries((request.headers.get('Cookie') ?? '').split(/;\s*/).map((cookie) => cookie.split(/=(.*)/s, 2)));
    const signedIn = Boolean(record.mfa) && isSealed(record, 'admin', cookies[SESSION]);
    const passwordGiven = isSealed(record, 'qadam', cookies[STEP]);
    const field = async (name) => String((await request.formData().catch(() => null))?.get(name) ?? '');
    const session = () => ({ [SESSION]: [seal(record, 'admin', SESSION_SECONDS), SESSION_SECONDS], [STEP]: ['', 0] });

    if (path === '/admin/chiqish' && post) return redirect('/', { [SESSION]: ['', 0], [STEP]: ['', 0] });

    if (path === '/admin/kirish') {
      if (!post) return signedIn ? redirect('/admin') : passwordPage();
      if (!this.passwordTries.allow(address)) return passwordPage(TOO_MANY, 429);
      if (!await this.account.passwordIsRight(record, await field('password'))) return passwordPage('Parol noto‘g‘ri.', 401);
      this.passwordTries.forget(address);
      return redirect(record.mfa ? '/admin/kod' : '/admin/sozlash', { [STEP]: [seal(record, 'qadam', STEP_SECONDS), STEP_SECONDS] });
    }

    if (path === '/admin/kod' || path === '/admin/sozlash') {
      if (signedIn) return redirect('/admin');
      if (!passwordGiven) return redirect('/admin/kirish');
      if (path !== (record.mfa ? '/admin/kod' : '/admin/sozlash')) return redirect(record.mfa ? '/admin/kod' : '/admin/sozlash');
      if (record.mfa) {
        if (!post) return codePage();
        if (!this.codeTries.allow(address)) return codePage(TOO_MANY, 429);
        const used = await this.account.confirm(await field('code'));
        if (!used) return codePage(WRONG_CODE, 401);
        this.codeTries.forget(address);
        // After a recovery code the page that shows how many are left.
        return redirect(used === 'recovery' ? '/admin/himoya' : '/admin', session());
      }
      const key = await this.account.setupKey();
      if (!key) return redirect('/admin/kod');
      if (!post) return setupPage(key);
      if (!this.codeTries.allow(address)) return setupPage(key, TOO_MANY, 429);
      const codes = await this.account.enable(await field('code'));
      if (!codes) return setupPage(key, WRONG_CODE, 401);
      this.codeTries.forget(address);
      return recoveryPage(codes, 'Ikki bosqichli kirish yoqildi', session());
    }

    if (!signedIn) return post ? passwordPage('Kirish muddati tugagan. Qayta kiring.', 401) : redirect('/admin/kirish');

    if (path === '/admin/himoya') {
      if (!post) return securityPage(record);
      if (!this.codeTries.allow(address)) return securityPage(record, TOO_MANY, 429);
      const form = await request.formData().catch(() => new FormData());
      const code = String(form.get('code') ?? '');
      if (form.get('action') === 'telefon') {
        if (!await this.account.disable(code)) return securityPage(record, WRONG_CODE, 401);
        this.codeTries.forget(address);
        const fresh = await this.account.read();
        return redirect('/admin/sozlash', { [SESSION]: ['', 0], [STEP]: [seal(fresh, 'qadam', STEP_SECONDS), STEP_SECONDS] });
      }
      const codes = await this.account.renewRecoveryCodes(code);
      if (!codes) return securityPage(record, WRONG_CODE, 401);
      this.codeTries.forget(address);
      return recoveryPage(codes, 'Yangi zaxira kodlar');
    }
    return null;
  }
}
