const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeNavigation() {
  navigation.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeNavigation();
});

const vehicle = document.querySelector('.vehicle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let dragging = false;
let startX = 0;
let startY = 0;
let startYaw = 0;
let startPitch = 0;
const current = { yaw: 0, pitch: 0 };
const target = { yaw: 0, pitch: 0 };
let frame = 0;
function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
function animateTilt() {
  current.yaw += (target.yaw - current.yaw) * .14;
  current.pitch += (target.pitch - current.pitch) * .14;
  vehicle.style.setProperty('--ry', current.yaw.toFixed(2) + 'deg');
  vehicle.style.setProperty('--rx', current.pitch.toFixed(2) + 'deg');
  vehicle.style.setProperty('--rz', (current.yaw * .045).toFixed(2) + 'deg');
  vehicle.style.setProperty('--tx', (current.yaw * .35).toFixed(2) + 'px');
  if (Math.abs(target.yaw-current.yaw) > .02 || Math.abs(target.pitch-current.pitch) > .02) {
    frame = requestAnimationFrame(animateTilt);
  } else {
    frame = 0;
  }
}
function setTilt(yaw, pitch) {
  target.yaw = reducedMotion.matches ? 0 : clamp(yaw, -36, 36);
  target.pitch = reducedMotion.matches ? 0 : clamp(pitch, -14, 14);
  if (!frame) frame = requestAnimationFrame(animateTilt);
}
function resetTilt() { setTilt(0, 0); }
function followPointer(event) {
  const rect = vehicle.getBoundingClientRect();
  const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
  setTilt((x - .5) * 38, (.5 - y) * 16);
}
vehicle.addEventListener('pointerdown', event => {
  if (reducedMotion.matches || (event.pointerType === 'mouse' && event.button !== 0)) return;
  dragging = true;
  startX = event.clientX;
  startY = event.clientY;
  startYaw = target.yaw;
  startPitch = target.pitch;
  vehicle.setPointerCapture(event.pointerId);
  vehicle.classList.add('dragging');
});
vehicle.addEventListener('pointermove', event => {
  if (reducedMotion.matches) return;
  if (dragging) {
    setTilt(startYaw + (event.clientX - startX) * .22,
      startPitch - (event.clientY - startY) * .09);
  } else if (event.pointerType === 'mouse') {
    followPointer(event);
  }
});
function finishDrag(event) {
  dragging = false;
  vehicle.classList.remove('dragging');
  if (event.pointerType === 'mouse') {
    const rect = vehicle.getBoundingClientRect();
    if (event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom) {
      followPointer(event);
      return;
    }
  }
  resetTilt();
}
vehicle.addEventListener('pointerup', finishDrag);
vehicle.addEventListener('pointercancel', finishDrag);
vehicle.addEventListener('pointerleave', () => { if (!dragging) resetTilt(); });
vehicle.addEventListener('blur', resetTilt);
reducedMotion.addEventListener('change', resetTilt);
vehicle.addEventListener('keydown', event => {
  if (reducedMotion.matches || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  let { yaw, pitch } = target;
  if (event.key === 'ArrowLeft') yaw -= 5;
  if (event.key === 'ArrowRight') yaw += 5;
  if (event.key === 'ArrowUp') pitch += 3;
  if (event.key === 'ArrowDown') pitch -= 3;
  setTilt(yaw, pitch);
});

const booking = document.querySelector('#booking');
const form = document.querySelector('#booking-form');
const note = document.querySelector('.form-note');
document.querySelectorAll('.book').forEach(button => button.addEventListener('click', () => {
  closeNavigation();
  booking.showModal();
}));
document.querySelector('.close').addEventListener('click', () => booking.close());
booking.addEventListener('click', event => { if (event.target === booking) booking.close(); });
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const text = `Заявка TORQ Garage\nІм’я: ${data.get('name')}\nТелефон: ${data.get('phone')}\nРоботи: ${data.get('details')}`;
  const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'torq-booking.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  note.textContent = 'Заявку підготовлено у файлі. У демо вона нікуди не надсилається.';
});
