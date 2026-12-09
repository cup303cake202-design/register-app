// ຟັງຊັນທີ່ໃຊ້ຮ່ວມກັນທັງໜ້າ login ແລະ register
//
// ໝາຍເຫດ: ເປັນລະບົບສາທິດ ເກັບຂໍ້ມູນໃນ localStorage ຂອງຕົວທ່ອງເວັບ
// ລະບົບຈິງຕ້ອງສົ່ງຂໍ້ມູນຜ່ານ HTTPS ເພື່ອກວດສອບ ແລະ ເກັບທີ່ເຊີບເວີ

const USERS_KEY = 'demo_users';
const SESSION_KEY = 'demo_session';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

// ແປງລະຫັດຜ່ານເປັນ hash ດ້ວຍ PBKDF2 ໂດຍບໍ່ເກັບລະຫັດຜ່ານຕົວຈິງ
async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits);
}

function setError(input, message) {
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  document.getElementById(input.id + 'Error').textContent = message;
}

function showMessage(text, type) {
  const box = document.getElementById('formMessage');
  box.textContent = text;
  box.className = 'form-message is-' + type;
  box.hidden = false;
}

// ປຸ່ມສະແດງ/ເຊື່ອງລະຫັດຜ່ານ
document.querySelectorAll('.toggle').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? 'ເຊື່ອງ' : 'ສະແດງ';
    button.setAttribute('aria-pressed', String(show));
  });
});
