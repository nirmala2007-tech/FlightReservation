
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    alert('Logged out successfully!');

    window.location.href = 'login.html';
}
