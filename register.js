const form = document.getElementById('registerForm');
const { fullName, email, password, confirmPassword, terms } = form.elements;
const strength = document.getElementById('strength');
const submitButton = form.querySelector('[type="submit"]');

password.addEventListener('input', () => {
  const value = password.value;
  strength.value = [
    value.length >= 8,
    value.length >= 12,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value) || /[^A-Za-z0-9]/.test(value)
  ].filter(Boolean).length;
});

function validate() {
  const errors = [
    [fullName, fullName.value.trim().length >= 2 ? '' : 'ກະລຸນາປ້ອນຊື່-ນາມສະກຸນ'],
    [email, EMAIL_PATTERN.test(email.value.trim()) ? '' : 'ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ'],
    [password, password.value.length >= 8 ? '' : 'ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 8 ຕົວອັກສອນ'],
    [confirmPassword, confirmPassword.value && confirmPassword.value === password.value ? '' : 'ລະຫັດຜ່ານບໍ່ຕົງກັນ'],
    [terms, terms.checked ? '' : 'ກະລຸນາຍອມຮັບເງື່ອນໄຂການນຳໃຊ້']
  ];
  errors.forEach(([input, message]) => setError(input, message));

  const firstInvalid = errors.find(([, message]) => message);
  if (firstInvalid) firstInvalid[0].focus();
  return !firstInvalid;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!validate()) return;

  submitButton.disabled = true;
  try {
    const users = getUsers();
    const userEmail = email.value.trim().toLowerCase();

    if (users.some(user => user.email === userEmail)) {
      setError(email, 'ອີເມວນີ້ໄດ້ລົງທະບຽນແລ້ວ');
      email.focus();
      submitButton.disabled = false;
      return;
    }

    const salt = createSalt();
    users.push({
      name: fullName.value.trim(),
      email: userEmail,
      salt,
      hash: await hashPassword(password.value, salt)
    });
    saveUsers(users);

    showMessage('ລົງທະບຽນສຳເລັດ ກຳລັງໄປຫາໜ້າເຂົ້າສູ່ລະບົບ...', 'success');
    setTimeout(() => { window.location.href = 'login.html'; }, 1500);
  } catch (error) {
    console.error(error);
    showMessage('ເກີດຂໍ້ຜິດພາດ ກະລຸນາລອງໃໝ່ອີກຄັ້ງ', 'error');
    submitButton.disabled = false;
  }
});
