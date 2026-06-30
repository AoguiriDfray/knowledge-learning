/**
 * @fileoverview Client-side JavaScript for Knowledge Learning
 * Handles auto-dismiss of alerts and basic UI interactions
 */

document.addEventListener('DOMContentLoaded', function() {

  // Auto-dismiss success/info flash messages after 4 seconds
  const alerts = document.querySelectorAll('.alert-success, .alert-info');
  alerts.forEach(alert => {
    setTimeout(() => {
      alert.style.transition = 'opacity 0.5s';
      alert.style.opacity = '0';
      setTimeout(() => alert.remove(), 500);
    }, 4000);
  });

  // Confirm before toggling user status
  const toggleForms = document.querySelectorAll('form[action*="/toggle"]');
  toggleForms.forEach(form => {
    form.addEventListener('submit', function(e) {
      if (!confirm('Confirmer cette action ?')) {
        e.preventDefault();
      }
    });
  });

});
