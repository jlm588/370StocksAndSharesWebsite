document.addEventListener("DOMContentLoaded", function() {
  const modal = document.getElementById("importModal");
  const btn = document.getElementById("import-button");
  
  // Only run this code if the modal exists on this page
  if (modal) {
    const close = modal.querySelector(".close");

    if (btn) {
      btn.onclick = function() {
        modal.style.display = "block";
      };
    }

    if (close) {
      close.onclick = function() {
        modal.style.display = "none";
      };
    }

    window.onclick = function(event) {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    };
  }
});


document.addEventListener('DOMContentLoaded', () => {
    const chartElement = document.getElementById('monthComparisonChart');
    
    // Only run this code if the chart element exists on this page
    if (chartElement) {
        const ctx = chartElement.getContext('2d');

        // Placeholder data for Month-to-Month comparison. Need to pull from backend.
        const monthComparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['August', 'September', 'October', 'November', 'December'],
            datasets: [
                { 
                    label: 'Income', 
                    data: [4000, 4200, 4500, 4800, 5000], 
                    backgroundColor: 'rgba(96, 165, 250, 0.7)',
                    borderRadius: 5 
                },
                { 
                    label: 'Expenses', 
                    data: [2500, 2700, 3000, 3200, 3500], 
                    backgroundColor: 'rgba(255, 99, 132, 0.7)', 
                    borderRadius: 5 
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { 
                    position: 'top',
                    labels: { color: 'white' }
                },
                title: { 
                    display: true, 
                    text: 'Month-to-Month Income vs Expenses', 
                    font: { size: 18, weight: 'bold' },
                    color: 'white'
                }
            },
            scales: { 
                y: { 
                    beginAtZero: true,
                    ticks: { color: 'white' }
                }, 
                x: { 
                    ticks: { color: 'white' } 
                }
            }
        }
    });
    }
});

// Handle CSV upload - save to database
document.addEventListener("DOMContentLoaded", () => {
  const uploadButton = document.getElementById("upload-button");

  if (uploadButton) {
    uploadButton.addEventListener("click", function () {
      const fileInput = document.getElementById("csvFile");
      const file = fileInput.files[0];

      if (!file) {
        alert("Please select a CSV file first!");
        return;
      }

      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: function (results) {
          console.log("Parsed CSV results:", results);

          // Standardize each transaction
          const transactions = results.data.map(tx => ({
            Name: tx.Name || tx.Description || "Unnamed",
            Date: tx.Date || "",
            Amount: tx.Amount !== undefined ? Number(tx.Amount) : 0,
            Type: tx.Type ? tx.Type.toLowerCase() : "expense"
          }));

          // Send to backend API
          fetch('/api/expenses/bulk', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              transactions: transactions,
              accountName: 'Primary Account'
            })
          })
          .then(response => response.json())
.then(data => {
    console.log('Success:', data);
    const message = data.accountName
        ? `${data.message}\nAccount: ${data.accountName}\nNew Balance: $${data.newBalance.toFixed(2)}`
        : data.message || 'Transactions imported successfully!';
    alert(message);
    document.getElementById("importModal").style.display = "none";

    // Check for exceeded spending limits - IMPROVED VERSION
    if (data.exceededLimits && data.exceededLimits.length > 0) {
        console.log('CSV import found exceeded limits:', data.exceededLimits);
        
        // Use the global function if available, otherwise use direct call
        if (typeof window.showLimitExceededModal === 'function') {
            console.log('Calling showLimitExceededModal directly');
            window.showLimitExceededModal(data.exceededLimits);
        } else {
            // Fallback: show alert if function not available
            console.warn('showLimitExceededModal function not available, using fallback alert');
            const limitMessages = data.exceededLimits.map(limit => {
                const overage = limit.currentSpent - limit.limitAmount;
                const statusText = overage > 0 ? `exceeded by $${overage.toFixed(2)}` : 'reached';
                return `${limit.category}: $${limit.currentSpent.toFixed(2)} ${statusText} (limit: $${limit.limitAmount.toFixed(2)})`;
            }).join('\n');
            alert('⚠️ Spending Limit Exceeded!\n\n' + limitMessages);
        }
    } else {
        console.log('No exceeded limits in CSV import response');
    }

    // Reload expenses and accounts on the page
    loadExpenses();
    loadAccounts();
})
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to import transactions. Please make sure you are logged in.');
          });
        },
      });
    });
  }
});

document.addEventListener("DOMContentLoaded", function() {
    // Retrieve transactions from localStorage
    const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    // References to tables
    const incomeTable = document.querySelector(".income-table");
    const expensesTable = document.querySelector(".expenses-table");

    // Only run if tables exist (for pages that use this functionality)
    if (!incomeTable || !expensesTable) {
        return;
    }

// loop through each transaction and add to appropriate table
    transactions.forEach(tx => {
//check if income, expense or undefined
        const targetTable = tx.Type?.toLowerCase() === "income" ? incomeTable : expensesTable;

        const row = document.createElement("div");
        row.classList.add("table-row");

        const nameDiv = document.createElement("div");
        nameDiv.textContent = tx.Name || tx.Description || "";
        const dateDiv = document.createElement("div");
        dateDiv.textContent = tx.Date || "";
        const amountDiv = document.createElement("div");
        
        if (tx.Amount !== undefined) {
            amountDiv.textContent = "$" + tx.Amount;
        } else {
            amountDiv.textContent = "";
        }


        row.appendChild(nameDiv);
        row.appendChild(dateDiv);
        row.appendChild(amountDiv);

        targetTable.appendChild(row);
        
        /* ex:
        Income Table:
        [Salary] [2023-10-15] [$2500]
        [Freelance] [2023-10-20] [$500]

        Expenses Table:
        [Groceries] [2023-10-16] [$150]
        [Rent] [2023-10-01] [$1200]*/
    });
});

// Attach clear transactions handler only if the button exists on the page
const clearTransactionsButton = document.getElementById("clear-transactions");
if (clearTransactionsButton) {
  clearTransactionsButton.addEventListener("click", () => {
    localStorage.removeItem("transactions");
    const incomeTable = document.querySelector(".income-table");
    const expensesTable = document.querySelector(".expenses-table");
    if (incomeTable) incomeTable.querySelectorAll(".table-row").forEach(row => row.remove());
    if (expensesTable) expensesTable.querySelectorAll(".table-row").forEach(row => row.remove());
  });
}


// Load accounts from database
function loadAccounts() {
  const accountsContainer = document.querySelector('.accounts-container');
  if (!accountsContainer) return;

  fetch('/api/accounts')
    .then(response => response.json())
    .then(accounts => {
      if (accounts.length === 0) {
        accountsContainer.innerHTML = '<div class="account-box"><p>No accounts yet. Add one to get started!</p></div>';
        return;
      }

      accountsContainer.innerHTML = '';
      accounts.forEach(account => {
        const accountBox = document.createElement('div');
        accountBox.className = 'account-box';
        const lastUpdated = account.lastUpdated ? new Date(account.lastUpdated).toLocaleDateString() : 'Never';
        accountBox.innerHTML = `
          <h3>${account.accountName}</h3>
          <p>Balance: $${account.balance.toFixed(2)}</p>
          <p>Last Updated: ${lastUpdated}</p>
          <div style="display: flex; gap: 10px; margin-top: 10px;">
            <button class="edit-account-btn" data-account-id="${account.id}" style="background-color: #22d3ee; color: black; border: none; padding: 6px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 0.9rem;">Edit</button>
            <button class="delete-account-btn" data-account-id="${account.id}" style="background-color: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 0.9rem;">Delete</button>
          </div>
        `;
        accountsContainer.appendChild(accountBox);
      });

      // Attach edit handlers
      document.querySelectorAll('.edit-account-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const accountId = parseInt(e.target.getAttribute('data-account-id'));
          editAccount(accountId);
        });
      });

      // Attach delete handlers
      document.querySelectorAll('.delete-account-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const accountId = parseInt(e.target.getAttribute('data-account-id'));
          deleteAccount(accountId);
        });
      });
    })
    .catch(error => console.error('Error loading accounts:', error));
}

// Load expenses from database
function loadExpenses() {
  const expensesContainer = document.querySelector('.expenses-container');
  if (!expensesContainer) return;

  fetch('/api/expenses')
    .then(response => response.json())
    .then(expenses => {
      if (expenses.length === 0) {
        expensesContainer.innerHTML = '<div class="expense-card"><p>No expenses yet.</p></div>';
        return;
      }

      expensesContainer.innerHTML = '';
      // Get upcoming expenses (limit to 5 most recent)
      expenses.slice(0, 5).forEach(expense => {
        const expenseCard = document.createElement('div');
        expenseCard.className = 'expense-card';
        const dateProcessed = expense.dateProcessed ? new Date(expense.dateProcessed).toLocaleDateString() : 'N/A';
        expenseCard.innerHTML = `
          <h3>${expense.description || 'Unnamed Expense'}</h3>
          <p>Amount: $${Math.abs(expense.amount).toFixed(2)}</p>
          <p>Date: ${dateProcessed}</p>
        `;
        expensesContainer.appendChild(expenseCard);
      });
    })
    .catch(error => console.error('Error loading expenses:', error));
}

// Load goals from database
function loadGoals() {
  const goalsContainer = document.querySelector('.goals-container');
  if (!goalsContainer) return;

  fetch('/api/goals')
    .then(response => response.json())
    .then(goals => {
      if (goals.length === 0) {
        goalsContainer.innerHTML = '<div class="goal-item"><p>No goals yet. Add one to get started!</p></div>';
        return;
      }

      goalsContainer.innerHTML = '';
      goals.forEach(goal => {
        const goalItem = document.createElement('div');
        goalItem.className = 'goal-item';
        const percentage = goal.target > 0 ? ((goal.progress / goal.target) * 100).toFixed(0) : 0;
        goalItem.innerHTML = `
          <h3>${goal.goalName}</h3>
          <p>Target: $${goal.target.toFixed(2)}</p>
          <p>Progress: $${goal.progress.toFixed(2)} (${percentage}%)</p>
          <button class="edit-goal-btn" data-goal-id="${goal.goalID}" style="margin-top: 10px; background-color: #22d3ee; color: black; border: none; padding: 6px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 0.9rem;">Edit</button>
        `;
        goalsContainer.appendChild(goalItem);
      });

      // Attach edit handlers
      document.querySelectorAll('.edit-goal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const goalId = e.target.getAttribute('data-goal-id');
          editGoal(goalId);
        });
      });
    })
    .catch(error => console.error('Error loading goals:', error));
}

// Load all budget data on page load
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.accounts-container')) {
    loadAccounts();
  }
  if (document.querySelector('.expenses-container')) {
    loadExpenses();
  }
  if (document.querySelector('.goals-container')) {
    loadGoals();
  }
});

// Variable to track current editing goal ID
let currentEditingGoalId = null;

// Function to edit a goal
function editGoal(goalId) {
  currentEditingGoalId = goalId;
  
  // Fetch goal data
  fetch('/api/goals')
    .then(response => response.json())
    .then(goals => {
      const goal = goals.find(g => g.goalID === goalId);
      if (goal) {
        const goalModal = document.getElementById("goalModal");
        const goalNameInput = document.getElementById("goalNameInput");
        const goalAmountInput = document.getElementById("goalAmountInput");
        const modalTitle = goalModal.querySelector('h2');
        
        // Update modal title
        modalTitle.textContent = 'Edit Goal';
        
        // Populate fields
        goalNameInput.value = goal.goalName;
        goalAmountInput.value = goal.target;
        
        // Show modal
        goalModal.style.display = "block";
      }
    })
    .catch(error => {
      console.error('Error fetching goal:', error);
      alert('Failed to load goal data.');
    });
}

document.addEventListener("DOMContentLoaded", function() {
  const addGoalBtn = document.getElementById("add-goal-button");
  const goalModal = document.getElementById("goalModal");
  const closeGoalModal = document.getElementById("closeGoalModal");
  const saveGoalButton = document.getElementById("saveGoalButton");
  const goalsContainer = document.querySelector(".goals-container");
  const goalNameInput = document.getElementById("goalNameInput");
  const goalAmountInput = document.getElementById("goalAmountInput");

  // Only run this code if the goal-related elements exist on this page
  if (addGoalBtn && goalModal && closeGoalModal && saveGoalButton && goalsContainer && goalNameInput && goalAmountInput) {
    // Open modal for creating new goal
    addGoalBtn.addEventListener("click", () => {
      currentEditingGoalId = null;
      const modalTitle = goalModal.querySelector('h2');
      modalTitle.textContent = 'Add New Goal';
      goalModal.style.display = "block";
      goalNameInput.value = "";
      goalAmountInput.value = "";
    });

    // Close modal
    closeGoalModal.addEventListener("click", () => {
      goalModal.style.display = "none";
      currentEditingGoalId = null;
    });

    // Save goal - persist to database
    saveGoalButton.addEventListener("click", () => {
      const name = goalNameInput.value.trim();
      const amount = goalAmountInput.value.trim();

      if (name && amount) {
        if (currentEditingGoalId) {
          // Update existing goal
          fetch(`/api/goals/${currentEditingGoalId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              goalName: name,
              target: parseFloat(amount)
            })
          })
          .then(response => response.json())
          .then(data => {
            console.log('Goal updated:', data);
            goalModal.style.display = "none";
            currentEditingGoalId = null;
            loadGoals();
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to update goal. Please make sure you are logged in.');
          });
        } else {
          // Create new goal
          fetch('/api/goals', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              goalName: name,
              target: parseFloat(amount),
              progress: 0.0
            })
          })
          .then(response => response.json())
          .then(data => {
            console.log('Goal created:', data);
            goalModal.style.display = "none";
            loadGoals();
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to create goal. Please make sure you are logged in.');
          });
        }
      }
    });

    // Close modal when clicking outside
    window.addEventListener("click", (event) => {
      if (event.target === goalModal) {
        goalModal.style.display = "none";
        currentEditingGoalId = null;
      }
    });
  }
});

// Variable to track current editing account ID
let currentEditingAccountId = null;

// Function to edit an account
function editAccount(accountId) {
  currentEditingAccountId = accountId;
  
  // Fetch account data
  fetch('/api/accounts')
    .then(response => response.json())
    .then(accounts => {
      const account = accounts.find(a => a.id === accountId);
      if (account) {
        const accountModal = document.getElementById("accountModal");
        const accountNameInput = document.getElementById("accountNameInput");
        const accountBalanceInput = document.getElementById("accountBalanceInput");
        const modalTitle = accountModal.querySelector('h2');
        
        // Update modal title
        modalTitle.textContent = 'Edit Account';
        
        // Populate fields
        accountNameInput.value = account.accountName;
        accountBalanceInput.value = account.balance;
        
        // Show modal
        accountModal.style.display = "block";
      }
    })
    .catch(error => {
      console.error('Error fetching account:', error);
      alert('Failed to load account data.');
    });
}

// Function to delete an account
function deleteAccount(accountId) {
  // Get account name for confirmation message
  fetch('/api/accounts')
    .then(response => response.json())
    .then(accounts => {
      const account = accounts.find(a => a.id === accountId);
      if (!account) {
        alert('Account not found.');
        return;
      }

      // Confirm deletion
      const confirmMessage = `Are you sure you want to delete "${account.accountName}"?\n\nThis action cannot be undone.`;
      if (!confirm(confirmMessage)) {
        return;
      }

      // Delete the account
      fetch(`/api/accounts/${accountId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      .then(response => {
        return response.json().then(data => {
          if (response.ok) {
            console.log('Account deleted:', data);
            alert('Account deleted successfully!');
            loadAccounts();
          } else {
            alert(data.error || 'Failed to delete account.');
          }
        });
      })
      .catch(error => {
        console.error('Error:', error);
        alert('Failed to delete account. Please make sure you are logged in.');
      });
    })
    .catch(error => {
      console.error('Error fetching account:', error);
      alert('Failed to load account data.');
    });
}

// Account creation modal handlers
document.addEventListener("DOMContentLoaded", function() {
  const addAccountBtn = document.getElementById("add-account-button");
  const accountModal = document.getElementById("accountModal");
  const closeAccountModal = document.getElementById("closeAccountModal");
  const saveAccountButton = document.getElementById("saveAccountButton");
  const accountNameInput = document.getElementById("accountNameInput");
  const accountBalanceInput = document.getElementById("accountBalanceInput");

  if (addAccountBtn && accountModal && closeAccountModal && saveAccountButton && accountNameInput && accountBalanceInput) {
    // Open modal for creating new account
    addAccountBtn.addEventListener("click", () => {
      currentEditingAccountId = null;
      const modalTitle = accountModal.querySelector('h2');
      modalTitle.textContent = 'Add New Account';
      accountModal.style.display = "block";
      accountNameInput.value = "";
      accountBalanceInput.value = "0";
    });

    // Close modal
    closeAccountModal.addEventListener("click", () => {
      accountModal.style.display = "none";
      currentEditingAccountId = null;
    });

    // Save account - persist to database
    saveAccountButton.addEventListener("click", () => {
      const name = accountNameInput.value.trim();
      const balance = accountBalanceInput.value.trim();

      if (name) {
        if (currentEditingAccountId) {
          // Update existing account
          fetch(`/api/accounts/${currentEditingAccountId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              accountName: name,
              balance: parseFloat(balance) || 0.0
            })
          })
          .then(response => response.json())
          .then(data => {
            console.log('Account updated:', data);
            accountModal.style.display = "none";
            currentEditingAccountId = null;
            loadAccounts();
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to update account. Please make sure you are logged in.');
          });
        } else {
          // Create new account
          fetch('/api/accounts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              accountName: name,
              balance: parseFloat(balance) || 0.0
            })
          })
          .then(response => response.json())
          .then(data => {
            console.log('Account created:', data);
            accountModal.style.display = "none";
            loadAccounts();
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Failed to create account. Please make sure you are logged in.');
          });
        }
      }
    });

    // Close modal when clicking outside
    window.addEventListener("click", (event) => {
      if (event.target === accountModal) {
        accountModal.style.display = "none";
        currentEditingAccountId = null;
      }
    });
  }
});