// Navbar functionality
document.addEventListener('DOMContentLoaded', function() {
  const hamburger = document.getElementById('hamburger');
  const navbarMenu = document.getElementById('navbarMenu');
  
  if (hamburger && navbarMenu) {
    hamburger.addEventListener('click', function() {
      hamburger.classList.toggle('active');
      navbarMenu.classList.toggle('active');
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', function(event) {
      if (!hamburger.contains(event.target) && !navbarMenu.contains(event.target)) {
        hamburger.classList.remove('active');
        navbarMenu.classList.remove('active');
      }
    });
  }
  
  // Update navbar based on authentication status
  updateNavbar();
});

function updateNavbar() {
  const session = getSession();
  const navbarMenu = document.getElementById('navbarMenu');
  
  if (!navbarMenu) return;
  
  if (session) {
    // User is authenticated
    navbarMenu.innerHTML = `
      <a href="dashboard.html" class="navbar-link">Dashboard</a>
      <a href="tickets.html" class="navbar-link">Tickets</a>
      <div class="navbar-user">
        <span class="user-name">👋 ${session.name}</span>
      </div>
      <button class="navbar-button logout" onclick="handleLogout()">Logout</button>
    `;
  } else {
    // User is not authenticated
    navbarMenu.innerHTML = `
      <a href="login.html" class="navbar-button login">Login</a>
      <a href="signup.html" class="navbar-button signup">Get Started</a>
    `;
  }
}

function handleLogout() {
  clearSession();
  showToast('Logged out successfully', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
}
