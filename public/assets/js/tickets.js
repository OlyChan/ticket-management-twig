// Tickets CRUD functionality
let editingTicketId = null;
let ticketToDeleteId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    // Load tickets
    loadTickets();

    // Setup form handlers
    const ticketForm = document.getElementById('ticketForm');
    if (ticketForm) {
        ticketForm.addEventListener('submit', handleSubmit);
    }

    // Setup character counter
    const descriptionInput = document.getElementById('description');
    if (descriptionInput) {
        descriptionInput.addEventListener('input', updateCharCount);
    }

    // Check if should open create modal from URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'create') {
        openModal();
    }
});

function loadTickets() {
    const tickets = getTickets();
    const ticketsGrid = document.getElementById('ticketsGrid');
    const emptyState = document.getElementById('emptyState');

    if (tickets.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        if (ticketsGrid) ticketsGrid.style.display = 'none';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (ticketsGrid) ticketsGrid.style.display = 'grid';

    // Sort by newest first
    tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    ticketsGrid.innerHTML = tickets.map(ticket => `
        <div class="ticket-card">
            <div class="ticket-header">
                <span class="status-badge ${getStatusColor(ticket.status)}">
                    ${getStatusLabel(ticket.status)}
                </span>
                ${ticket.priority ? `
                    <span class="priority-badge ${getPriorityColor(ticket.priority)}">
                        ${ticket.priority}
                    </span>
                ` : ''}
            </div>
            
            <h3 class="ticket-title">${escapeHtml(ticket.title)}</h3>
            
            ${ticket.description ? `
                <p class="ticket-description">${escapeHtml(ticket.description)}</p>
            ` : ''}
            
            <div class="ticket-meta">
                <span class="ticket-date">
                    📅 ${formatDate(ticket.createdAt)}
                </span>
            </div>
            
            <div class="ticket-actions">
                <button class="btn-edit" onclick="openEditModal('${ticket.id}')">
                    ✏️ Edit
                </button>
                <button class="btn-delete" onclick="openDeleteModal('${ticket.id}')">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `).join('');
}

function openModal() {
    editingTicketId = null;
    const modal = document.getElementById('ticketModal');
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');
    const form = document.getElementById('ticketForm');

    if (modalTitle) modalTitle.textContent = 'Create New Ticket';
    if (submitBtn) submitBtn.textContent = 'Create Ticket';
    if (form) form.reset();
    
    updateCharCount();
    clearFormErrors();
    
    if (modal) modal.style.display = 'flex';
}

function openEditModal(ticketId) {
    const tickets = getTickets();
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) return;

    editingTicketId = ticketId;
    const modal = document.getElementById('ticketModal');
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');

    if (modalTitle) modalTitle.textContent = 'Edit Ticket';
    if (submitBtn) submitBtn.textContent = 'Update Ticket';

    // Fill form
    document.getElementById('title').value = ticket.title;
    document.getElementById('description').value = ticket.description || '';
    document.getElementById('status').value = ticket.status;
    document.getElementById('priority').value = ticket.priority || 'medium';

    updateCharCount();
    clearFormErrors();
    
    if (modal) modal.style.display = 'flex';
}

function closeModal() {
    const modal = document.getElementById('ticketModal');
    if (modal) modal.style.display = 'none';
    editingTicketId = null;
}

function handleModalClick(event) {
    if (event.target.id === 'ticketModal') {
        closeModal();
    }
}

function handleSubmit(e) {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const status = document.getElementById('status').value;
    const priority = document.getElementById('priority').value;

    // Validate
    clearFormErrors();
    let hasError = false;

    if (!title) {
        showFormError('titleError', 'Title is required');
        hasError = true;
    }

    if (!status) {
        showFormError('statusError', 'Status is required');
        hasError = true;
    }

    if (description.length > 500) {
        showFormError('descriptionError', 'Description must be less than 500 characters');
        hasError = true;
    }

    if (hasError) {
        showToast('Please fix the errors in the form', 'error');
        return;
    }

    const session = getSession();

    if (editingTicketId) {
        // Update existing ticket
        updateTicket(editingTicketId, {
            title: title,
            description: description,
            status: status,
            priority: priority
        });
        showToast('Ticket updated successfully!', 'success');
    } else {
        // Create new ticket
        const newTicket = {
            id: generateUUID(),
            title: title,
            description: description,
            status: status,
            priority: priority,
            createdBy: session ? session.userId : 'system',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        addTicket(newTicket);
        showToast('Ticket created successfully!', 'success');
    }

    loadTickets();
    closeModal();
}

function openDeleteModal(ticketId) {
    const tickets = getTickets();
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) return;

    ticketToDeleteId = ticketId;
    const modal = document.getElementById('deleteModal');
    const titleEl = document.getElementById('deleteTicketTitle');

    if (titleEl) titleEl.textContent = `"${ticket.title}"`;
    if (modal) modal.style.display = 'flex';
}

function closeDeleteModal() {
    const modal = document.getElementById('deleteModal');
    if (modal) modal.style.display = 'none';
    ticketToDeleteId = null;
}

function handleDeleteModalClick(event) {
    if (event.target.id === 'deleteModal') {
        closeDeleteModal();
    }
}

function confirmDelete() {
    if (ticketToDeleteId) {
        deleteTicket(ticketToDeleteId);
        showToast('Ticket deleted successfully!', 'success');
        loadTickets();
        closeDeleteModal();
    }
}

function updateCharCount() {
    const descriptionInput = document.getElementById('description');
    const charCount = document.getElementById('charCount');
    
    if (descriptionInput && charCount) {
        const length = descriptionInput.value.length;
        charCount.textContent = `${length} / 500 characters`;
    }
}

function showFormError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        const inputId = elementId.replace('Error', '');
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
            inputElement.classList.add('error');
        }
    }
}

function clearFormErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });

    const inputElements = document.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputElements.forEach(el => {
        el.classList.remove('error');
    });
}

function getStatusColor(status) {
    switch (status) {
        case 'open':
            return 'status-open';
        case 'in_progress':
            return 'status-progress';
        case 'closed':
            return 'status-closed';
        default:
            return '';
    }
}

function getStatusLabel(status) {
    switch (status) {
        case 'in_progress':
            return 'In Progress';
        case 'open':
            return 'Open';
        case 'closed':
            return 'Closed';
        default:
            return status;
    }
}

function getPriorityColor(priority) {
    switch (priority) {
        case 'high':
            return 'priority-high';
        case 'medium':
            return 'priority-medium';
        case 'low':
            return 'priority-low';
        default:
            return '';
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
