const form = document.getElementById('loginForm');
const { email, password } = form.elements;
const submitButton = form.querySelector('[type="submit"]');
const logoutButton = document.getElementById('logout');

function showLoggedIn(user) {
  showMessage('ເຂົ້າສູ່ລະບົບສຳເລັດ ສະບາຍດີ ' + user.name, 'success');
  form.hidden = true;
  logoutButton.hidden = false;
}

// ຖ້າເຄີຍເຂົ້າສູ່ລະບົບແລ້ວ ໃຫ້ສະແດງສະຖານະເດີມ
const current = getUsers().find(user => user.email === sessionStorage.getItem(SESSION_KEY));
if (current) showLoggedIn(current);

logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.reload();
});

form.addEventListener('submit', async event => {
  event.preventDefault();

  const userEmail = email.value.trim().toLowerCase();
  setError(email, EMAIL_PATTERN.test(userEmail) ? '' : 'ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ');
  setError(password, password.value ? '' : 'ກະລຸນາປ້ອນລະຫັດຜ່ານ');

  const invalid = form.querySelector('[aria-invalid="true"]');
  if (invalid) {
    invalid.focus();
    return;
  }

  submitButton.disabled = true;
  try {
    const user = getUsers().find(item => item.email === userEmail);
    const ok = user && (await hashPassword(password.value, user.salt)) === user.hash;

    if (ok) {
      sessionStorage.setItem(SESSION_KEY, user.email);
      showLoggedIn(user);
    } else {
      // ບໍ່ບອກວ່າອີເມວ ຫຼື ລະຫັດຜ່ານຜິດ ເພື່ອຄວາມປອດໄພ
      showMessage('ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ', 'error');
    }
  } catch (error) {
    console.error(error);
    showMessage('ເກີດຂໍ້ຜິດພາດ ກະລຸນາລອງໃໝ່ອີກຄັ້ງ', 'error');
  }
  submitButton.disabled = false;
});
