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
              accountName: 'Default Account'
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
        `;
        accountsContainer.appendChild(accountBox);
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
        `;
        goalsContainer.appendChild(goalItem);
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
    // Open modal
    addGoalBtn.addEventListener("click", () => {
      goalModal.style.display = "block";
      goalNameInput.value = "";
      goalAmountInput.value = "";
    });

    // Close modal
    closeGoalModal.addEventListener("click", () => {
      goalModal.style.display = "none";
    });

    // Save goal - persist to database
    saveGoalButton.addEventListener("click", () => {
      const name = goalNameInput.value.trim();
      const amount = goalAmountInput.value.trim();

      if (name && amount) {
        // Send to backend API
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

          // Reload goals
          loadGoals();
        })
        .catch((error) => {
          console.error('Error:', error);
          alert('Failed to create goal. Please make sure you are logged in.');
        });
      }
    });

    // Close modal when clicking outside
    window.addEventListener("click", (event) => {
      if (event.target === goalModal) {
        goalModal.style.display = "none";
      }
    });
  }
});

// Account creation modal handlers
document.addEventListener("DOMContentLoaded", function() {
  const addAccountBtn = document.getElementById("add-account-button");
  const accountModal = document.getElementById("accountModal");
  const closeAccountModal = document.getElementById("closeAccountModal");
  const saveAccountButton = document.getElementById("saveAccountButton");
  const accountNameInput = document.getElementById("accountNameInput");
  const accountBalanceInput = document.getElementById("accountBalanceInput");

  if (addAccountBtn && accountModal && closeAccountModal && saveAccountButton && accountNameInput && accountBalanceInput) {
    // Open modal
    addAccountBtn.addEventListener("click", () => {
      accountModal.style.display = "block";
      accountNameInput.value = "";
      accountBalanceInput.value = "0";
    });

    // Close modal
    closeAccountModal.addEventListener("click", () => {
      accountModal.style.display = "none";
    });

    // Save account - persist to database
    saveAccountButton.addEventListener("click", () => {
      const name = accountNameInput.value.trim();
      const balance = accountBalanceInput.value.trim();

      if (name) {
        // Send to backend API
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

          // Reload accounts
          loadAccounts();
        })
        .catch((error) => {
          console.error('Error:', error);
          alert('Failed to create account. Please make sure you are logged in.');
        });
      }
    });

    // Close modal when clicking outside
    window.addEventListener("click", (event) => {
      if (event.target === accountModal) {
        accountModal.style.display = "none";
      }
    });
  }
});