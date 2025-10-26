// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    // Load dashboard data
    loadDashboard();
});

function loadDashboard() {
    const session = getSession();
    const tickets = getTickets();

    // Set user name
    const userNameEl = document.getElementById('userName');
    if (userNameEl && session) {
        userNameEl.textContent = session.name;
    }

    // Calculate statistics
    const stats = {
        total: tickets.length,
        open: tickets.filter(t => t.status === 'open').length,
        inProgress: tickets.filter(t => t.status === 'in_progress').length,
        closed: tickets.filter(t => t.status === 'closed').length
    };

    // Render stats cards
    renderStatsCards(stats);

    // Update performance text
    updatePerformance(stats);
}

function renderStatsCards(stats) {
    const statsGrid = document.getElementById('statsGrid');
    if (!statsGrid) return;

    const statCards = [
        {
            title: 'Total Tickets',
            value: stats.total,
            icon: '🎫',
            color: 'blue',
            description: 'All tickets in the system'
        },
        {
            title: 'Open Tickets',
            value: stats.open,
            icon: '🟢',
            color: 'green',
            description: 'Tickets awaiting action'
        },
        {
            title: 'In Progress',
            value: stats.inProgress,
            icon: '🟡',
            color: 'amber',
            description: 'Tickets being worked on'
        },
        {
            title: 'Resolved Tickets',
            value: stats.closed,
            icon: '✅',
            color: 'gray',
            description: 'Completed tickets'
        }
    ];

    statsGrid.innerHTML = statCards.map(card => `
        <div class="stat-card ${card.color}">
            <div class="stat-icon">${card.icon}</div>
            <div class="stat-content">
                <h3 class="stat-title">${card.title}</h3>
                <p class="stat-value">${card.value}</p>
                <p class="stat-description">${card.description}</p>
            </div>
        </div>
    `).join('');
}

function updatePerformance(stats) {
    const performanceEl = document.getElementById('performanceText');
    if (!performanceEl) return;

    if (stats.closed > 0) {
        const percentage = ((stats.closed / stats.total) * 100).toFixed(1);
        performanceEl.textContent = `${percentage}% of tickets have been resolved.`;
    } else {
        performanceEl.textContent = 'Start resolving tickets to see performance metrics.';
    }
}
