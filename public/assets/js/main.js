// localStorage utilities
const STORAGE_KEYS = {
  USERS: 'ticketapp_users',
  SESSION: 'ticketapp_session',
  TICKETS: 'ticketapp_tickets'
};

// User management
function getUsers() {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
}

function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function findUserByEmail(email) {
  const users = getUsers();
  return users.find(user => user.email === email);
}

// Session management
function getSession() {
  const session = localStorage.getItem(STORAGE_KEYS.SESSION);
  return session ? JSON.parse(session) : null;
}

function createSession(user) {
  const session = {
    token: Math.random().toString(36).substring(2) + Date.now().toString(36),
    userId: user.id,
    email: user.email,
    name: user.name,
    createdAt: Date.now()
  };
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  return session;
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

function isAuthenticated() {
  return getSession() !== null;
}

// Ticket management
function getTickets() {
  const tickets = localStorage.getItem(STORAGE_KEYS.TICKETS);
  return tickets ? JSON.parse(tickets) : [];
}

function saveTickets(tickets) {
  localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
}

function addTicket(ticket) {
  const tickets = getTickets();
  tickets.push(ticket);
  saveTickets(tickets);
}

function updateTicket(ticketId, updatedTicket) {
  const tickets = getTickets();
  const index = tickets.findIndex(t => t.id === ticketId);
  if (index !== -1) {
    tickets[index] = { ...tickets[index], ...updatedTicket, updatedAt: new Date().toISOString() };
    saveTickets(tickets);
  }
}

function deleteTicket(ticketId) {
  const tickets = getTickets();
  const filteredTickets = tickets.filter(t => t.id !== ticketId);
  saveTickets(filteredTickets);
}


// UUID generator
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Toast notifications
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer') || createToastContainer();
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? '✓' : '✕';
  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toastContainer';
  container.className = 'toast-container';
  document.body.appendChild(container);
  return container;
}

