// Authentication handling
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
});

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = document.getElementById('submitBtn');

    // Clear previous errors
    clearErrors();

    // Validate
    if (!validateEmail(email)) {
        showError('emailError', 'Please enter a valid email address');
        return;
    }

    if (!password) {
        showError('passwordError', 'Password is required');
        return;
    }

    // Disable button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    // Simulate network delay
    setTimeout(() => {
        const user = findUserByEmail(email);

        if (!user) {
            showToast('No account found with this email. Please sign up first.', 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
            return;
        }

        if (user.password !== password) {
            showToast('Invalid credentials. Please check your password.', 'error');
            showError('passwordError', 'Incorrect password');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
            return;
        }

        // Create session
        createSession(user);
        showToast(`Welcome back, ${user.name}!`, 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
    }, 800);
}

function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const submitBtn = document.getElementById('submitBtn');

    // Clear previous errors
    clearErrors();

    // Validate
    let hasError = false;

    if (!name || name.length < 2) {
        showError('nameError', 'Name must be at least 2 characters');
        hasError = true;
    }

    if (!validateEmail(email)) {
        showError('emailError', 'Please enter a valid email address');
        hasError = true;
    }

    if (!password || password.length < 6) {
        showError('passwordError', 'Password must be at least 6 characters');
        hasError = true;
    }

    if (password !== confirmPassword) {
        showError('confirmPasswordError', 'Passwords do not match');
        hasError = true;
    }

    if (hasError) {
        showToast('Please fix the errors in the form', 'error');
        return;
    }

    // Disable button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';

    // Simulate network delay
    setTimeout(() => {
        // Check if user exists
        const existingUser = findUserByEmail(email);

        if (existingUser) {
            showToast('An account with this email already exists. Please login.', 'error');
            showError('emailError', 'Email already registered');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign Up';
            return;
        }

        // Create new user
        const newUser = {
            id: generateUUID(),
            name: name,
            email: email.toLowerCase(),
            password: password,
            createdAt: new Date().toISOString()
        };

        // Save user
        saveUser(newUser);

        // Create session
        createSession(newUser);

        showToast(`Account created successfully! Welcome, ${newUser.name}!`, 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 500);
    }, 800);
}

function validateEmail(email) {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Add error class to input
        const inputId = elementId.replace('Error', '');
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
            inputElement.classList.add('error');
        }
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });

    const inputElements = document.querySelectorAll('.form-input');
    inputElements.forEach(el => {
        el.classList.remove('error');
    });
}
