// Load spending limits from database
function loadSpendingLimits() {
  const limitsContainer = document.querySelector('.spending-limits-container');
  if (!limitsContainer) return;

  fetch('/api/spending-limits')
    .then(response => response.json())
    .then(limits => {
      if (limits.length === 0) {
        limitsContainer.innerHTML = '<div class="limit-item"><p>No spending limits yet. Add one to get started!</p></div>';
        return;
      }

      limitsContainer.innerHTML = '';
      limits.forEach(limit => {
        const spent = typeof limit.currentSpent === 'number' ? limit.currentSpent : 0;
        const limitAmount = limit.limitAmount || 0;
        const percentUsed = limitAmount > 0 ? Math.round((spent / limitAmount) * 100) : 0;
        const clampedPercent = Math.min(percentUsed, 100);
        const isWarning = percentUsed >= 90 && percentUsed < 100;
        const isExceeded = percentUsed >= 100;
        const warningBadge = isExceeded
          ? '<span class="limit-warning danger">Exceeded</span>'
          : isWarning
            ? '<span class="limit-warning caution">90% used</span>'
            : '';

        const limitItem = document.createElement('div');
        limitItem.className = 'limit-item';
        limitItem.innerHTML = `
          <div class="limit-header">
            <div>
              <h3>${limit.category.charAt(0).toUpperCase() + limit.category.slice(1)}</h3>
              <p>Limit: $${limit.limitAmount.toFixed(2)} per ${limit.period}</p>
            </div>
            ${warningBadge}
          </div>
          <p class="limit-usage-text">Spent $${spent.toFixed(2)} (${percentUsed}% used)</p>
          <div class="limit-progress">
            <div class="limit-progress-fill ${isExceeded ? 'danger' : isWarning ? 'caution' : ''}" style="width: ${clampedPercent}%;"></div>
          </div>
          <div class="limit-actions">
            <button class="edit-limit-btn" data-limit-id="${limit.limitID}">Edit</button>
            <button class="delete-limit-btn" data-limit-id="${limit.limitID}">Delete</button>
          </div>
        `;
        limitsContainer.appendChild(limitItem);
      });

      // Attach edit handlers
      document.querySelectorAll('.edit-limit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const limitId = e.target.getAttribute('data-limit-id');
          editLimit(limitId);
        });
      });

      // Attach delete handlers
      document.querySelectorAll('.delete-limit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const limitId = e.target.getAttribute('data-limit-id');
          if (confirm('Are you sure you want to delete this spending limit?')) {
            deleteSpendingLimit(limitId);
          }
        });
      });
    })
    .catch(error => console.error('Error loading spending limits:', error));
}

// Variable to track current editing limit ID
let currentEditingLimitId = null;

// Function to edit a spending limit
function editLimit(limitId) {
  currentEditingLimitId = limitId;
  
  // Fetch limit data
  fetch('/api/spending-limits')
    .then(response => response.json())
    .then(limits => {
      const limit = limits.find(l => l.limitID === limitId);
      if (limit) {
        const limitModal = document.getElementById('limitModal');
        const limitCategoryInput = document.getElementById('limitCategoryInput');
        const limitAmountInput = document.getElementById('limitAmountInput');
        const limitPeriodInput = document.getElementById('limitPeriodInput');
        const modalTitle = limitModal.querySelector('h2');
        
        // Update modal title
        modalTitle.textContent = 'Edit Spending Limit';
        
        // Populate fields
        if (limitCategoryInput) limitCategoryInput.value = limit.category;
        if (limitAmountInput) limitAmountInput.value = limit.limitAmount;
        if (limitPeriodInput) limitPeriodInput.value = limit.period;
        
        // Show modal
        limitModal.style.display = 'block';
      }
    })
    .catch(error => {
      console.error('Error fetching limit:', error);
      alert('Failed to load spending limit data.');
    });
}

// Delete a spending limit
function deleteSpendingLimit(limitId) {
  fetch(`/api/spending-limits/${limitId}`, {
    method: 'DELETE'
  })
    .then(response => response.json())
    .then(data => {
      console.log('Limit deleted:', data);
      loadSpendingLimits();
    })
    .catch(error => {
      console.error('Error deleting limit:', error);
      alert('Failed to delete spending limit.');
    });
}

// Show limit exceeded modal
function showLimitExceededModal(exceededLimits) {
  console.log('showLimitExceededModal called with:', exceededLimits);
  
  if (!exceededLimits || exceededLimits.length === 0) {
    console.log('No exceeded limits to show');
    return;
  }

  const modal = document.getElementById('limitExceededModal');
  const content = document.getElementById('limitExceededContent');
  
  console.log('Modal element:', modal);
  console.log('Content element:', content);
  
  if (!modal) {
    console.error('limitExceededModal element not found in DOM');
    // Fallback: show alert if modal doesn't exist
    const limitMessages = exceededLimits.map(limit => {
      const overage = limit.currentSpent - limit.limitAmount;
      const statusText = overage > 0 ? `exceeded by $${overage.toFixed(2)}` : 'reached';
      return `${limit.category}: $${limit.currentSpent.toFixed(2)} ${statusText} (limit: $${limit.limitAmount.toFixed(2)})`;
    }).join('\n');
    alert('⚠️ Spending Limit Alert!\n\n' + limitMessages);
    return;
  }
  
  if (!content) {
    console.error('limitExceededContent element not found in DOM');
    return;
  }

  let contentHTML = '<p>You have reached or exceeded the following spending limits:</p><ul>';
  exceededLimits.forEach(limit => {
    const overage = limit.currentSpent - limit.limitAmount;
    const statusText = overage > 0 
      ? `exceeded by $${overage.toFixed(2)}` 
      : 'reached';
    contentHTML += `
      <li>
        <strong>${limit.category.charAt(0).toUpperCase() + limit.category.slice(1)}</strong>: 
        Limit of $${limit.limitAmount.toFixed(2)} per ${limit.period} ${statusText}. 
        Current spending: $${limit.currentSpent.toFixed(2)}
      </li>
    `;
  });
  contentHTML += '</ul>';
  
  content.innerHTML = contentHTML;
  modal.style.display = 'block';
  console.log('Modal should now be visible');
}

// Check for exceeded limits in API response
function checkExceededLimits(response) {
  console.log('checkExceededLimits called with:', response);
  if (response && response.exceededLimits && response.exceededLimits.length > 0) {
    console.log('Calling showLimitExceededModal from checkExceededLimits');
    showLimitExceededModal(response.exceededLimits);
  } else {
    console.log('No exceeded limits in response');
  }
}

// Check spending limits on page load
function checkSpendingLimitsOnLoad() {
  console.log('checkSpendingLimitsOnLoad called');
  fetch('/api/spending-limits/check')
    .then(response => {
      console.log('Response status:', response.status, response.statusText);
      if (!response.ok) {
        // If not logged in or other error, try to get error message
        return response.json().catch(() => {
          console.log('Could not parse error response');
          return {};
        });
      }
      return response.json();
    })
    .then(data => {
      console.log('Spending limits check response:', data);
      if (data && data.exceededLimits && data.exceededLimits.length > 0) {
        console.log('Found exceeded limits:', data.exceededLimits);
        showLimitExceededModal(data.exceededLimits);
      } else {
        console.log('No exceeded limits found');
      }
    })
    .catch(error => {
      console.error('Error checking spending limits:', error);
    });
}

// Initialize spending limits functionality
document.addEventListener('DOMContentLoaded', function() {
  console.log('Spending limits DOMContentLoaded fired');
  
  // Load spending limits on page load (only if container exists)
  if (document.querySelector('.spending-limits-container')) {
    loadSpendingLimits();
  }
  
  // Always check for exceeded limits on page load if modal exists
  // This allows the check to work on any page that has the modal
  const modal = document.getElementById('limitExceededModal');
  if (modal) {
    console.log('Limit exceeded modal found, checking limits on load');
    // Add a small delay to ensure all scripts are loaded
    setTimeout(() => {
      checkSpendingLimitsOnLoad();
    }, 500);
  } else {
    console.log('Limit exceeded modal not found on this page');
  }

  // Spending limit modal handlers
  const addLimitBtn = document.getElementById('add-limit-button');
  const limitModal = document.getElementById('limitModal');
  const closeLimitModal = document.getElementById('closeLimitModal');
  const saveLimitButton = document.getElementById('saveLimitButton');
  const limitCategoryInput = document.getElementById('limitCategoryInput');
  const limitAmountInput = document.getElementById('limitAmountInput');
  const limitPeriodInput = document.getElementById('limitPeriodInput');

  if (addLimitBtn && limitModal && closeLimitModal && saveLimitButton) {
    // Open modal for creating new limit
    addLimitBtn.addEventListener('click', () => {
      currentEditingLimitId = null;
      const modalTitle = limitModal.querySelector('h2');
      modalTitle.textContent = 'Add Spending Limit';
      limitModal.style.display = 'block';
      if (limitCategoryInput) limitCategoryInput.value = '';
      if (limitAmountInput) limitAmountInput.value = '';
      if (limitPeriodInput) limitPeriodInput.value = 'month';
    });

    // Close modal
    closeLimitModal.addEventListener('click', () => {
      limitModal.style.display = 'none';
      currentEditingLimitId = null;
    });

    // Save limit
    saveLimitButton.addEventListener('click', () => {
      const category = limitCategoryInput ? limitCategoryInput.value.trim() : '';
      const amount = limitAmountInput ? limitAmountInput.value.trim() : '';
      const period = limitPeriodInput ? limitPeriodInput.value : 'month';

      if (category && amount) {
        if (currentEditingLimitId) {
          // Update existing limit
          fetch(`/api/spending-limits/${currentEditingLimitId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              category: category,
              limitAmount: parseFloat(amount),
              period: period
            })
          })
          .then(response => response.json())
          .then(data => {
            console.log('Limit updated:', data);
            limitModal.style.display = 'none';
            currentEditingLimitId = null;
            loadSpendingLimits();
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to update spending limit. Please make sure you are logged in.');
          });
        } else {
          // Create new limit
          fetch('/api/spending-limits', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              category: category,
              limitAmount: parseFloat(amount),
              period: period
            })
          })
          .then(response => response.json())
          .then(data => {
            console.log('Limit created:', data);
            limitModal.style.display = 'none';
            loadSpendingLimits();
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to create spending limit. Please make sure you are logged in.');
          });
        }
      } else {
        alert('Please fill in all fields.');
      }
    });

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
      if (event.target === limitModal) {
        limitModal.style.display = 'none';
        currentEditingLimitId = null;
      }
    });
  }

  // Limit exceeded modal handlers
  const limitExceededModal = document.getElementById('limitExceededModal');
  const closeLimitExceededModal = document.getElementById('closeLimitExceededModal');
  const acknowledgeLimitButton = document.getElementById('acknowledgeLimitButton');

  if (closeLimitExceededModal) {
    closeLimitExceededModal.addEventListener('click', () => {
      if (limitExceededModal) limitExceededModal.style.display = 'none';
    });
  }

  if (acknowledgeLimitButton) {
    acknowledgeLimitButton.addEventListener('click', () => {
      if (limitExceededModal) limitExceededModal.style.display = 'none';
    });
  }

  if (limitExceededModal) {
    window.addEventListener('click', (event) => {
      if (event.target === limitExceededModal) {
        limitExceededModal.style.display = 'none';
      }
    });
  }
});

// Export functions to be called from other scripts
if (typeof window !== 'undefined') {
  window.checkExceededLimits = checkExceededLimits;
  window.showLimitExceededModal = showLimitExceededModal;
  window.checkSpendingLimitsOnLoad = checkSpendingLimitsOnLoad;
  
  // Test function to manually trigger modal (for debugging)
  window.testSpendingLimitModal = function() {
    const testLimits = [{
      category: 'groceries',
      limitAmount: 500,
      currentSpent: 550,
      period: 'month'
    }];
    showLimitExceededModal(testLimits);
  };
}
