// Dark Mode Toggle
const toggle = document.getElementById('darkToggle');
toggle.addEventListener('change', () => {
  document.body.classList.toggle('dark');
});
// ======================
// PRELOAD DARK MODE TO PREVENT FLICKER
// ======================
(() => {
  if (localStorage.getItem('darkMode') === 'enabled') {
    document.documentElement.classList.add('dark'); // use only 'dark'
  }
})();

// ======================
// DOM Ready
// ======================
document.addEventListener('DOMContentLoaded', () => {

  const darkToggle = document.querySelector('#darkToggle');

  // Set toggle checked state from localStorage
  if (localStorage.getItem('darkMode') === 'enabled') {
    document.body.classList.add('dark');
    if (darkToggle) darkToggle.checked = true;
  } else {
    document.body.classList.remove('dark');
    if (darkToggle) darkToggle.checked = false;
  }

  // Toggle event listener
  if (darkToggle) {
    darkToggle.addEventListener('change', () => {
      if (darkToggle.checked) {
        document.body.classList.add('dark');
        document.documentElement.classList.add('dark');
        localStorage.setItem('darkMode', 'enabled');
      } else {
        document.body.classList.remove('dark');
        document.documentElement.classList.remove('dark');
        localStorage.setItem('darkMode', 'disabled');
      }
    });
  }

  // MENU POPUP
  const menuBtn = document.querySelector('#menuBtn');
  const menuPopup = document.querySelector('#menuPopup');

  if (menuBtn && menuPopup) {
    menuBtn.addEventListener('click', () => {
      menuPopup.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!menuPopup.contains(e.target) && !menuBtn.contains(e.target)) {
        menuPopup.classList.remove('show');
      }
    });
  }

});
document.addEventListener("DOMContentLoaded", function() {
  const menuButton = document.querySelector(".menu-btn");
  const menuPopup = document.querySelector(".menu-popup");

  if (menuButton && menuPopup) {
      menuButton.addEventListener("click", function() {
          menuPopup.style.display = (menuPopup.style.display === "block") ? "none" : "block";
      });

      // Close menu if clicked outside
      document.addEventListener("click", function(e) {
          if (!menuButton.contains(e.target) && !menuPopup.contains(e.target)) {
              menuPopup.style.display = "none";
          }
      });
  }
});