<<<<<<< HEAD
const modal = document.getElementById("importModal");
const btn = document.getElementById("import-button");
const close = document.querySelector(".close");
=======
let allTransactions = [];
let transactionTables = {
  incomeTable: null,
  expensesTable: null
};
let monthComparisonChartInstance = null;
let budgetProgressChartInstance = null;
let categorySpendingChartInstance = null;
let cachedGoals = [];
let contributionState = { goalId: null, mode: 'add' };
let projectionState = { goalId: null };

async function computeFileHash(file) {
  if (!window.crypto || !window.crypto.subtle) {
    console.warn('Secure hashing API is unavailable in this browser. Duplicate detection will be skipped.');
    return null;
  }

  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

document.addEventListener("DOMContentLoaded", function() {
  const modal = document.getElementById("importModal");
  const btn = document.getElementById("import-button");
  const importAccountSelect = document.getElementById("importAccountSelect");
  
  // Function to populate account dropdown in import modal
  function populateImportAccountDropdown() {
    if (!importAccountSelect) return;
    
    importAccountSelect.innerHTML = '<option value="">Loading accounts...</option>';
    
    fetch('/api/accounts')
      .then(response => response.json())
      .then(accounts => {
        importAccountSelect.innerHTML = '';
        if (accounts.length === 0) {
          importAccountSelect.innerHTML = '<option value="">No accounts available</option>';
          return;
        }
        
        accounts.forEach(account => {
          const option = document.createElement('option');
          option.value = account.id;
          option.textContent = account.accountName;
          // Select Primary Account by default if it exists
          if (account.accountName === 'Primary Account') {
            option.selected = true;
          }
          importAccountSelect.appendChild(option);
        });
        
        // If no account is selected and we have accounts, select the first one
        if (!importAccountSelect.value && accounts.length > 0) {
          importAccountSelect.value = accounts[0].id;
        }
      })
      .catch(error => {
        console.error('Error loading accounts for import modal:', error);
        importAccountSelect.innerHTML = '<option value="">Error loading accounts</option>';
      });
  }
  
  // Only run this code if the modal exists on this page
  if (modal) {
    const close = modal.querySelector(".close");
>>>>>>> origin/main

    if (btn) {
      btn.onclick = function() {
        modal.style.display = "block";
        populateImportAccountDropdown();
      };
    }

close.onclick = function() {
  modal.style.display = "none";
}

window.onclick = function(event) {
  if (event.target === modal) {
    modal.style.display = "none";
  }
}

<<<<<<< HEAD
document.addEventListener('DOMContentLoaded', () => {
    const ctx = document.getElementById('monthComparisonChart').getContext('2d');

    // Placeholder data for Month-to-Month comparison
    const monthComparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['August', 'September'],
            datasets: [
                { 
                    label: 'Income', 
                    data: [4000, 4200], 
                    backgroundColor: 'rgba(96, 165, 250, 0.7)',
                    borderRadius: 5 
                },
                { 
                    label: 'Expenses', 
                    data: [2500, 2700], 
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
                    labels: { color: 'black' }
                },
                title: { 
                    display: true, 
                    text: 'Month-to-Month Income vs Expenses', 
                    font: { size: 18, weight: 'bold' },
                    color: 'black'
                }
            },
            scales: { 
                y: { 
                    beginAtZero: true,
                    ticks: { color: 'black' }
                }, 
                x: { 
                    ticks: { color: 'black' } 
                }
            }
        }
    });
=======
async function initMonthComparisonChart() {
  const chartElement = document.getElementById('monthComparisonChart');
  if (!chartElement) {
    return;
  }

  try {
    const response = await fetch('/api/expenses/summary/monthly?months=6');
    if (!response.ok) {
      throw new Error('Failed to load monthly summary.');
    }
    const summary = await response.json();
    renderMonthComparisonChart(summary, chartElement);
    renderBudgetProgressChart(summary);
  } catch (error) {
    console.error('Error building monthly comparison chart:', error);
  }
}

function renderMonthComparisonChart(summary, chartElement) {
  const labels = summary && summary.length > 0 ? summary.map(item => item.monthLabel) : ['No Data'];
  const incomeData = summary && summary.length > 0 ? summary.map(item => item.income) : [0];
  const expenseData = summary && summary.length > 0 ? summary.map(item => item.expenses) : [0];

  if (monthComparisonChartInstance) {
    monthComparisonChartInstance.destroy();
  }

  const ctx = chartElement.getContext('2d');
  monthComparisonChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          backgroundColor: 'rgba(96, 165, 250, 0.7)',
          borderRadius: 5
        },
        {
          label: 'Expenses',
          data: expenseData,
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

function renderBudgetProgressChart(summary) {
  const chartElement = document.getElementById('budgetProgressChart');
  if (!chartElement || !summary || summary.length === 0) {
    return;
  }

  const latest = summary[summary.length - 1];
  const totalBudget = latest.income || 0;
  const spentThisMonth = latest.expenses || 0;

  if (budgetProgressChartInstance) {
    budgetProgressChartInstance.destroy();
  }

  const ctx = chartElement.getContext('2d');
  budgetProgressChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Current Month'],
      datasets: [
        {
          label: 'Available (Income)',
          data: [totalBudget],
          backgroundColor: '#b2d8b2',
          order: 2
        },
        {
          label: 'Spent',
          data: [spentThisMonth],
          backgroundColor: '#6c8e6c',
          order: 1
        }
      ]
    },
    options: {
      plugins: {
        legend: { display: true, labels: { color: 'white' } }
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

async function initCategorySpendingChart() {
  const chartElement = document.getElementById('categorySpendingChart');
  if (!chartElement) {
    return;
  }

  try {
    const response = await fetch('/api/expenses/summary/categories');
    if (!response.ok) {
      throw new Error('Failed to load category summary.');
    }
    const summary = await response.json();
    renderCategorySpendingChart(summary, chartElement);
  } catch (error) {
    console.error('Error building category spending chart:', error);
  }
}

function renderCategorySpendingChart(summary, chartElement) {
  if (categorySpendingChartInstance) {
    categorySpendingChartInstance.destroy();
  }

  const labels = summary.map(item => item.category);
  const data = summary.map(item => item.amount);

  const colors = [
    '#60a5fa', '#f87171', '#34d399', '#fbbf24', '#a78bfa',
    '#fb7185', '#f472b6', '#2dd4bf', '#f97316', '#e5e7eb'
  ];

  const backgroundColors = labels.map((_, index) => colors[index % colors.length]);

  const ctx = chartElement.getContext('2d');
  categorySpendingChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: backgroundColors,
        borderColor: '#0f172a',
        borderWidth: 2
      }]
    },
    options: {
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: 'white' }
        },
        title: {
          display: true,
          text: 'Monthly Spending by Category',
          color: 'white',
          font: { size: 16, weight: '600' }
        }
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMonthComparisonChart();
  initCategorySpendingChart();
>>>>>>> origin/main
});

// Handle CSV upload
document.addEventListener("DOMContentLoaded", () => {
  const uploadButton = document.getElementById("upload-button");

  if (uploadButton) {
    uploadButton.addEventListener("click", async function () {
      const fileInput = document.getElementById("csvFile");
      const file = fileInput.files[0];

      if (!file) {
        alert("Please select a CSV file first!");
        return;
      }

      let fileHash = null;
      try {
        fileHash = await computeFileHash(file);
      } catch (error) {
        console.warn('Unable to compute file hash:', error);
      }

      Papa.parse(file, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
    complete: function (results) {
        console.log("Parsed CSV results:", results);

        let existingTransactions =
            JSON.parse(localStorage.getItem("transactions")) || [];

        // Standardize each transaction
        const cleaned = results.data.map(tx => ({
            Name: tx.Name || tx.Description || "Unnamed",
            Date: tx.Date || "",
            Amount: tx.Amount !== undefined ? Number(tx.Amount) : 0,
<<<<<<< HEAD
            Type: tx.Type ? tx.Type.toLowerCase() : "expense" // default to expense
        }));

        existingTransactions = existingTransactions.concat(cleaned);

        localStorage.setItem("transactions", JSON.stringify(existingTransactions));

        document.getElementById("importModal").style.display = "none";
    },
});
=======
            Type: tx.Type ? tx.Type.toLowerCase() : "expense",
            Category: tx.Name || tx.Description || tx.Category || tx.Type || ''
          }));

          // Get selected account ID
          const importAccountSelect = document.getElementById("importAccountSelect");
          const accountID = importAccountSelect && importAccountSelect.value ? parseInt(importAccountSelect.value) : null;
          
          // Send to backend API
          fetch('/api/expenses/bulk', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              transactions,
              accountID: accountID,
              fileHash,
              fileName: file.name
            })
          })
          .then(async response => {
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
              const errorMessage = data && data.error ? data.error : 'Failed to import transactions. Please make sure you are logged in.';
              alert(errorMessage);
              return Promise.reject(new Error(errorMessage));
            }
            return data;
          })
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
            initMonthComparisonChart();
            initCategorySpendingChart();

            // Store previous goal states before reloading
            const previousGoals = cachedGoals || [];
            const previousCompletedGoals = new Set(
                previousGoals
                    .filter(g => g.target > 0 && g.progress >= g.target)
                    .map(g => g.goalID)
            );

            // Reload goals and check for newly completed ones
            loadGoals().then(() => {
                // Check for newly completed goals after a short delay to ensure goals are loaded
                setTimeout(() => {
                    const currentGoals = cachedGoals || [];
                    currentGoals.forEach(goal => {
                        const isCompleted = goal.target > 0 && goal.progress >= goal.target;
                        const wasCompleted = previousCompletedGoals.has(goal.goalID);
                        
                        // If goal is now completed but wasn't before, celebrate
                        if (isCompleted && !wasCompleted) {
                            triggerGoalCelebration(goal.goalName);
                        }
                    });
                }, 100);
            });

            if (typeof window.refreshTransactionHistory === 'function') {
                window.refreshTransactionHistory();
            }
          })
          .catch((error) => {
            console.error('Error:', error);
            if (!error || !error.message) {
              alert('Failed to import transactions. Please make sure you are logged in.');
            }
          });
        },
      });
>>>>>>> origin/main
    });
  }
});

<<<<<<< HEAD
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

=======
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
  if (!goalsContainer) return Promise.resolve([]);

  return fetch('/api/goals')
    .then(response => response.json())
    .then(goals => {
      cachedGoals = goals;
      if (goals.length === 0) {
        goalsContainer.innerHTML = '<div class="goal-item"><p>No goals yet. Add one to get started!</p></div>';
        return goals;
      }

      goalsContainer.innerHTML = '';
      goals.forEach(goal => {
        const goalItem = document.createElement('div');
        goalItem.className = 'goal-item';
        goalItem.dataset.goalId = goal.goalID;
        const percentageRaw = goal.target > 0 ? (goal.progress / goal.target) * 100 : 0;
        const percentage = percentageRaw.toFixed(0);
        const isComplete = percentageRaw >= 100;
        if (isComplete) {
          goalItem.classList.add('goal-complete');
        }
        goalItem.innerHTML = `
          <div class="goal-header">
            <h3>${goal.goalName}</h3>
            <span class="goal-status ${isComplete ? 'complete' : ''}">${percentage}%</span>
          </div>
          <p>Target: $${goal.target.toFixed(2)}</p>
          <p>Progress: $${goal.progress.toFixed(2)}</p>
          <div class="goal-progress-bar">
            <div class="goal-progress-fill ${isComplete ? 'complete' : ''}" style="width: ${Math.min(percentageRaw, 100)}%"></div>
          </div>
          <div class="goal-actions">
            <button class="contribute-goal-btn" data-goal-id="${goal.goalID}">Add Contribution</button>
            <button class="withdraw-goal-btn" data-goal-id="${goal.goalID}">Remove</button>
            <button class="projection-goal-btn" data-goal-id="${goal.goalID}">Projection</button>
            <button class="edit-goal-btn" data-goal-id="${goal.goalID}">Edit</button>
            <button class="delete-goal-btn" data-goal-id="${goal.goalID}" style="background-color: #ef4444; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 0.9rem;">Delete</button>
          </div>
        `;
        goalsContainer.appendChild(goalItem);
      });

      attachGoalActionHandlers();
      return goals; // Return goals for promise chaining
    })
    .catch(error => {
      console.error('Error loading goals:', error);
      return [];
    });
}

function attachGoalActionHandlers() {
  document.querySelectorAll('.edit-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const goalId = e.target.getAttribute('data-goal-id');
      editGoal(goalId);
    });
  });

  document.querySelectorAll('.delete-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const goalId = e.target.getAttribute('data-goal-id');
      deleteGoal(goalId);
    });
  });

  document.querySelectorAll('.contribute-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const goalId = e.target.getAttribute('data-goal-id');
      openContributionModal(goalId, 'add');
    });
  });

  document.querySelectorAll('.withdraw-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const goalId = e.target.getAttribute('data-goal-id');
      openContributionModal(goalId, 'remove');
    });
  });

  document.querySelectorAll('.projection-goal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const goalId = e.target.getAttribute('data-goal-id');
      openProjectionModal(goalId);
    });
  });
}

function openContributionModal(goalId, mode) {
  const modal = document.getElementById('contributionModal');
  const title = document.getElementById('contributionModalTitle');
  const label = document.getElementById('contributionGoalLabel');
  const amountInput = document.getElementById('contributionAmountInput');

  if (!modal || !title || !label || !amountInput) {
    return;
  }

  const goal = cachedGoals.find(g => g.goalID === goalId);
  if (!goal) {
    alert('Goal not found. Please refresh and try again.');
    return;
  }

  contributionState.goalId = goalId;
  contributionState.mode = mode === 'remove' ? 'remove' : 'add';

  title.textContent = contributionState.mode === 'remove' ? 'Remove Contribution' : 'Add Contribution';
  label.textContent = `${goal.goalName} • Current: $${goal.progress.toFixed(2)} / $${goal.target.toFixed(2)}`;
  amountInput.value = '';

  modal.style.display = 'block';
}

function closeContributionModal() {
  const modal = document.getElementById('contributionModal');
  if (modal) {
    modal.style.display = 'none';
  }
  contributionState.goalId = null;
}

function submitGoalContribution() {
  const amountInput = document.getElementById('contributionAmountInput');
  if (!amountInput || !contributionState.goalId) {
    return;
  }

  const amount = parseFloat(amountInput.value);
  if (isNaN(amount) || amount <= 0) {
    alert('Please enter a valid amount greater than zero.');
    return;
  }

  fetch(`/api/goals/${contributionState.goalId}/contributions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount,
      action: contributionState.mode
    })
  })
    .then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error((data && data.error) || 'Failed to update goal.');
      }
      return data;
    })
    .then(data => {
      closeContributionModal();
      loadGoals();
      if (data && data.celebrate) {
        triggerGoalCelebration(data.goal.goalName);
      }
    })
    .catch(error => {
      console.error('Failed to update goal:', error);
      alert(error.message || 'Failed to update goal.');
    });
}

function openProjectionModal(goalId) {
  const modal = document.getElementById('projectionModal');
  const nameEl = document.getElementById('projectionGoalName');
  const contributionInput = document.getElementById('projectionContributionInput');
  const rateInput = document.getElementById('projectionRateInput');

  if (!modal || !nameEl || !contributionInput || !rateInput) {
    return;
  }

  const goal = cachedGoals.find(g => g.goalID === goalId);
  if (!goal) {
    alert('Goal not found. Please refresh and try again.');
    return;
  }

  projectionState.goalId = goalId;
  nameEl.textContent = `${goal.goalName} (Remaining: $${Math.max(goal.target - goal.progress, 0).toFixed(2)})`;

  const remaining = Math.max(goal.target - goal.progress, 0);
  const suggested = remaining > 0 ? Math.max(remaining / 12, 50) : 50;
  contributionInput.value = Math.ceil(suggested / 50) * 50;

  if (rateInput && !rateInput.value) {
    rateInput.value = 5;
  }

  modal.style.display = 'block';
  updateProjectionResults();
}

function closeProjectionModal() {
  const modal = document.getElementById('projectionModal');
  if (modal) {
    modal.style.display = 'none';
  }
  projectionState.goalId = null;
}

function calculateGoalProjection(goal, monthlyContribution, annualRate) {
  const remaining = Math.max(goal.target - goal.progress, 0);
  if (remaining <= 0) {
    return {
      months: 0,
      completionDate: new Date(),
      totalContribution: 0,
      growth: 0
    };
  }

  if (monthlyContribution <= 0) {
    return null;
  }

  const monthlyRate = annualRate > 0 ? (annualRate / 100) / 12 : 0;
  let balance = goal.progress;
  let months = 0;
  const maxMonths = 600; // 50 years cap

  while (balance < goal.target && months < maxMonths) {
    if (monthlyRate > 0) {
      balance *= (1 + monthlyRate);
    }
    balance += monthlyContribution;
    months += 1;
  }

  if (balance < goal.target) {
    return null;
  }

  const completionDate = new Date();
  completionDate.setMonth(completionDate.getMonth() + months);
  const totalContribution = monthlyContribution * months;
  const growth = Math.max(balance - (goal.progress + totalContribution), 0);

  return {
    months,
    completionDate,
    totalContribution,
    growth
  };
}

function updateProjectionResults() {
  const contributionInput = document.getElementById('projectionContributionInput');
  const rateInput = document.getElementById('projectionRateInput');
  const resultsContainer = document.getElementById('projectionResults');

  if (!contributionInput || !rateInput || !resultsContainer || !projectionState.goalId) {
    return false;
  }

  const goal = cachedGoals.find(g => g.goalID === projectionState.goalId);
  if (!goal) {
    resultsContainer.innerHTML = '<p>Goal not found.</p>';
    return false;
  }

  const monthlyContribution = parseFloat(contributionInput.value);
  const annualRate = parseFloat(rateInput.value);

  if (isNaN(monthlyContribution) || monthlyContribution <= 0) {
    resultsContainer.innerHTML = '<p>Please enter a monthly contribution greater than 0.</p>';
    return false;
  }

  const projection = calculateGoalProjection(goal, monthlyContribution, isNaN(annualRate) ? 0 : annualRate);
  if (!projection) {
    resultsContainer.innerHTML = '<p>Contribution amount is too low to reach this goal within 50 years. Please increase it.</p>';
    return false;
  }

  const completionDateStr = projection.months === 0
    ? 'Already complete!'
    : projection.completionDate.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

  resultsContainer.innerHTML = `
    <div class="projection-result-card">
      <p><strong>Months to Complete:</strong> ${projection.months}</p>
      <p><strong>Estimated Completion:</strong> ${completionDateStr}</p>
      <p><strong>Total Contributions:</strong> $${projection.totalContribution.toFixed(2)}</p>
      <p><strong>Estimated Growth:</strong> $${projection.growth.toFixed(2)}</p>
    </div>
  `;

  return true;
}

function triggerGoalCelebration(goalName) {
  const celebration = document.createElement('div');
  celebration.className = 'goal-celebration';
  celebration.textContent = `🎉 ${goalName} reached 100%!`;
  document.body.appendChild(celebration);

  setTimeout(() => {
    celebration.classList.add('visible');
  }, 50);

  setTimeout(() => {
    celebration.classList.remove('visible');
    setTimeout(() => celebration.remove(), 500);
  }, 4000);

  const colors = ['#f87171', '#34d399', '#60a5fa', '#fbbf24', '#c084fc'];
  for (let i = 0; i < 30; i += 1) {
    const confetti = document.createElement('span');
    confetti.className = 'confetti-piece';
    confetti.style.backgroundColor = colors[i % colors.length];
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.animationDelay = `${Math.random()}s`;
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 4000);
  }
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

function clearTransactionTableRows(table) {
  table.querySelectorAll(".table-row").forEach(row => {
    if (!row.classList.contains("table-header")) {
      row.remove();
    }
  });
}

function getTransactionFilterValues() {
  const searchEl = document.getElementById('transactionSearch');
  const typeEl = document.getElementById('transactionTypeFilter');
  const categoryEl = document.getElementById('transactionCategoryFilter');
  const startEl = document.getElementById('transactionStartDate');
  const endEl = document.getElementById('transactionEndDate');

  const searchTerm = searchEl ? searchEl.value.trim().toLowerCase() : '';
  const categoryTerm = categoryEl ? categoryEl.value.trim().toLowerCase() : '';
  const typeFilter = typeEl ? typeEl.value : 'all';

  const startDate = startEl && startEl.value ? new Date(startEl.value) : null;
  const endDate = endEl && endEl.value ? new Date(endEl.value) : null;
  if (endDate) {
    endDate.setHours(23, 59, 59, 999);
  }

  return {
    searchTerm,
    categoryTerm,
    typeFilter,
    startDate,
    endDate
  };
}

function applyTransactionFilters(transactions) {
  const filters = getTransactionFilterValues();

  return transactions.filter(expense => {
    const description = (expense.description || '').toLowerCase();
    const category = (expense.category || 'Uncategorized').toLowerCase();

    if (filters.searchTerm && !description.includes(filters.searchTerm) && !category.includes(filters.searchTerm)) {
      return false;
    }

    if (filters.categoryTerm && !category.includes(filters.categoryTerm)) {
      return false;
    }

    const isIncome = expense.amount >= 0;
    if (filters.typeFilter === 'income' && !isIncome) {
      return false;
    }
    if (filters.typeFilter === 'expense' && isIncome) {
      return false;
    }

    const transactionDate = expense.dateProcessed ? new Date(expense.dateProcessed) : null;
    if (filters.startDate && (!transactionDate || transactionDate < filters.startDate)) {
      return false;
    }
    if (filters.endDate && (!transactionDate || transactionDate > filters.endDate)) {
      return false;
    }

    return true;
  });
}

function updateTransactionResultCount(count) {
  const resultEl = document.getElementById('transactionResultsCount');
  if (resultEl) {
    if (count === 0) {
      resultEl.textContent = 'No transactions match your filters.';
    } else {
      resultEl.textContent = `${count} transaction${count === 1 ? '' : 's'} shown`;
    }
  }
}

function renderFilteredTransactions(incomeTable, expensesTable) {
  if (!incomeTable || !expensesTable) return;
  const filtered = applyTransactionFilters(allTransactions);
  renderTransactionHistory(filtered, incomeTable, expensesTable);
  updateTransactionResultCount(filtered.length);
}

function attachTransactionFilterListeners(incomeTable, expensesTable) {
  const filters = [
    { id: 'transactionSearch', event: 'input' },
    { id: 'transactionTypeFilter', event: 'change' },
    { id: 'transactionCategoryFilter', event: 'input' },
    { id: 'transactionStartDate', event: 'change' },
    { id: 'transactionEndDate', event: 'change' }
  ];

  filters.forEach(({ id, event }) => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener(event, () => renderFilteredTransactions(incomeTable, expensesTable));
    }
  });
}

function updateLocalTransaction(expenseId, updates) {
  const idx = allTransactions.findIndex(tx => tx.id === expenseId);
  if (idx !== -1) {
    allTransactions[idx] = { ...allTransactions[idx], ...updates };
  }
}

function saveExpenseCategory(expenseId, category) {
  return fetch(`/api/expenses/${expenseId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ category })
  }).then(async response => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error((data && data.error) || 'Failed to update category.');
    }
    return data;
  });
}

function renderTransactionHistory(expenses, incomeTable, expensesTable) {
  clearTransactionTableRows(incomeTable);
  clearTransactionTableRows(expensesTable);

  expenses.forEach(expense => {
    const isIncome = expense.amount >= 0;
    const targetTable = isIncome ? incomeTable : expensesTable;

    const row = document.createElement("div");
    row.classList.add("table-row");
    row.dataset.expenseId = expense.id;

    const nameDiv = document.createElement("div");
    nameDiv.textContent = expense.description || "Unnamed";

    const dateDiv = document.createElement("div");
    if (expense.dateProcessed) {
      const date = new Date(expense.dateProcessed);
      dateDiv.textContent = date.toLocaleDateString();
    } else {
      dateDiv.textContent = "";
    }

    const categoryDiv = document.createElement('div');
    categoryDiv.classList.add('category-column');
    const categoryChip = document.createElement('span');
    categoryChip.classList.add('category-chip');
    categoryChip.textContent = expense.category || 'Uncategorized';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'category-edit-button';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => {
      const currentCategory = expense.category || 'Uncategorized';
      const updatedCategory = prompt('Enter a category for this transaction:', currentCategory);
      if (updatedCategory === null) {
        return;
      }
      const trimmed = updatedCategory.trim() || 'Uncategorized';
      saveExpenseCategory(expense.id, trimmed)
        .then(() => {
          updateLocalTransaction(expense.id, { category: trimmed });
          renderFilteredTransactions(incomeTable, expensesTable);
        })
        .catch(error => {
          console.error('Failed to update category:', error);
          alert(error.message || 'Failed to update category.');
        });
    });

    categoryDiv.appendChild(categoryChip);
    categoryDiv.appendChild(editButton);

    const amountDiv = document.createElement("div");
    amountDiv.textContent = `$${Math.abs(expense.amount).toFixed(2)}`;

    row.appendChild(nameDiv);
    row.appendChild(dateDiv);
    row.appendChild(categoryDiv);
    row.appendChild(amountDiv);

    targetTable.appendChild(row);
  });
}

function fetchTransactionsAndRender(incomeTable, expensesTable) {
  return fetch('/api/expenses')
    .then(response => response.json())
    .then(expenses => {
      allTransactions = expenses;
      renderFilteredTransactions(incomeTable, expensesTable);
    })
    .catch(error => {
      console.error('Error loading transactions:', error);
      alert('Failed to load transactions. Please make sure you are logged in.');
    });
}

function initTransactionHistoryPage() {
  if (!document.body.classList.contains('transaction-history-page')) {
    return;
  }

  const incomeTable = document.querySelector(".income-table");
  const expensesTable = document.querySelector(".expenses-table");

  if (!incomeTable || !expensesTable) {
    return;
  }

  transactionTables.incomeTable = incomeTable;
  transactionTables.expensesTable = expensesTable;

  const clearTransactionsButton = document.getElementById("clear-transactions");

  const refresh = () => fetchTransactionsAndRender(incomeTable, expensesTable);
  refresh();
  attachTransactionFilterListeners(incomeTable, expensesTable);

  if (clearTransactionsButton) {
    clearTransactionsButton.addEventListener("click", () => {
      if (!confirm("Are you sure you want to delete all transactions? This action cannot be undone.")) {
        return;
      }

      fetch('/api/expenses', {
        method: 'DELETE'
      })
        .then(response => {
          if (!response.ok) {
            return response.text().then(text => {
              try {
                return JSON.parse(text);
              } catch {
                throw new Error('Please make sure you are logged in.');
              }
            });
          }
          return response.json();
        })
        .then(data => {
          console.log('Transactions cleared:', data);
          refresh();
          if (data && data.message) {
            alert(data.message);
          }
        })
        .catch(error => {
          console.error('Error clearing transactions:', error);
          alert('Failed to clear transactions: ' + error.message);
        });
    });
  }

  window.refreshTransactionHistory = refresh;
}

document.addEventListener('DOMContentLoaded', initTransactionHistoryPage);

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
        const goalAccountSelect = document.getElementById("goalAccountSelect");
        const modalTitle = goalModal.querySelector('h2');
        
        // Update modal title
        modalTitle.textContent = 'Edit Goal';
        
        // Populate fields
        goalNameInput.value = goal.goalName;
        goalAmountInput.value = goal.target;
        
        // Populate account dropdown and set selected account
        if (goalAccountSelect) {
          // First populate the dropdown
          goalAccountSelect.innerHTML = '<option value="">No Account (General Goal)</option>';
          fetch('/api/accounts')
            .then(response => response.json())
            .then(accounts => {
              accounts.forEach(account => {
                const option = document.createElement('option');
                option.value = account.id;
                option.textContent = account.accountName;
                goalAccountSelect.appendChild(option);
              });
              // Set the selected account if goal has one
              if (goal.accountID) {
                goalAccountSelect.value = goal.accountID;
              } else {
                goalAccountSelect.value = "";
              }
            })
            .catch(error => {
              console.error('Error loading accounts for goal edit:', error);
            });
        }
        
        // Show modal
        goalModal.style.display = "block";
      }
    })
    .catch(error => {
      console.error('Error fetching goal:', error);
      alert('Failed to load goal data.');
    });
}

function deleteGoal(goalId) {
  // Confirm deletion
  if (!confirm('Are you sure you want to delete this goal? This action cannot be undone.')) {
    return;
  }

  // Fetch goal data to show name in confirmation
  fetch('/api/goals')
    .then(response => response.json())
    .then(goals => {
      const goal = goals.find(g => g.goalID === goalId);
      const goalName = goal ? goal.goalName : 'this goal';
      
      // Delete the goal
      fetch(`/api/goals/${goalId}`, {
        method: 'DELETE'
      })
        .then(response => {
          if (!response.ok) {
            return response.json().then(data => {
              throw new Error(data.error || 'Failed to delete goal');
            });
          }
          return response.json();
        })
        .then(data => {
          console.log('Goal deleted:', data);
          alert(`Goal "${goalName}" has been deleted successfully.`);
          loadGoals(); // Reload goals to update the display
        })
        .catch(error => {
          console.error('Error deleting goal:', error);
          alert('Failed to delete goal: ' + error.message);
        });
    })
    .catch(error => {
      console.error('Error fetching goal:', error);
      // Still try to delete even if we can't fetch the name
      fetch(`/api/goals/${goalId}`, {
        method: 'DELETE'
      })
        .then(response => {
          if (!response.ok) {
            return response.json().then(data => {
              throw new Error(data.error || 'Failed to delete goal');
            });
          }
          return response.json();
        })
        .then(data => {
          console.log('Goal deleted:', data);
          alert('Goal deleted successfully.');
          loadGoals();
        })
        .catch(error => {
          console.error('Error deleting goal:', error);
          alert('Failed to delete goal: ' + error.message);
        });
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
  const goalAccountSelect = document.getElementById("goalAccountSelect");

  // Function to populate account dropdown
  function populateGoalAccountDropdown() {
    if (!goalAccountSelect) return;
    
    // Clear existing options except the first one
    goalAccountSelect.innerHTML = '<option value="">No Account (General Goal)</option>';
    
    // Fetch accounts and populate dropdown
    fetch('/api/accounts')
      .then(response => response.json())
      .then(accounts => {
        accounts.forEach(account => {
          const option = document.createElement('option');
          option.value = account.id;
          option.textContent = account.accountName;
          goalAccountSelect.appendChild(option);
        });
      })
      .catch(error => {
        console.error('Error loading accounts for goal modal:', error);
      });
  }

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
      if (goalAccountSelect) {
        goalAccountSelect.value = "";
        populateGoalAccountDropdown();
      }
    });

    // Close modal
    closeGoalModal.addEventListener("click", () => {
      goalModal.style.display = "none";
      currentEditingGoalId = null;
      if (goalAccountSelect) {
        goalAccountSelect.value = "";
      }
    });

    // Save goal
    saveGoalButton.addEventListener("click", () => {
      const name = goalNameInput.value.trim();
      const amount = goalAmountInput.value.trim();
      const accountID = goalAccountSelect ? (goalAccountSelect.value ? parseInt(goalAccountSelect.value) : null) : null;

      if (name && amount) {
<<<<<<< HEAD
        const goalDiv = document.createElement("div");
        goalDiv.className = "goal-item";
        goalDiv.innerHTML = `<h3>${name}</h3><p>Target: $${amount}</p><p>Progress: $0 (0%)</p>`;
        goalsContainer.appendChild(goalDiv);
        goalModal.style.display = "none";
=======
        if (currentEditingGoalId) {
          // Update existing goal
          const updateData = {
            goalName: name,
            target: parseFloat(amount)
          };
          if (accountID !== null) {
            updateData.accountID = accountID;
          }
          
          fetch(`/api/goals/${currentEditingGoalId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData)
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
          const createData = {
            goalName: name,
            target: parseFloat(amount),
            progress: 0.0
          };
          if (accountID !== null) {
            createData.accountID = accountID;
          }
          
          fetch('/api/goals', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(createData)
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
>>>>>>> origin/main
      }
    });

    // Close modal when clicking outside
    window.addEventListener("click", (event) => {
      if (event.target === goalModal) {
        goalModal.style.display = "none";
        currentEditingGoalId = null;
        if (goalAccountSelect) {
          goalAccountSelect.value = "";
        }
      }
    });
  }
<<<<<<< HEAD
});
=======
});

document.addEventListener('DOMContentLoaded', () => {
  const contributionModal = document.getElementById('contributionModal');
  const closeContribution = document.getElementById('closeContributionModal');
  const saveContributionButton = document.getElementById('saveContributionButton');

  if (closeContribution) {
    closeContribution.addEventListener('click', closeContributionModal);
  }
  if (saveContributionButton) {
    saveContributionButton.addEventListener('click', submitGoalContribution);
  }
  if (contributionModal) {
    window.addEventListener('click', (event) => {
      if (event.target === contributionModal) {
        closeContributionModal();
      }
    });
  }

  const projectionModal = document.getElementById('projectionModal');
  const closeProjection = document.getElementById('closeProjectionModal');
  const projectionContributionInput = document.getElementById('projectionContributionInput');
  const projectionRateInput = document.getElementById('projectionRateInput');
  const projectionButton = document.getElementById('projectionCalculateButton');

  if (closeProjection) {
    closeProjection.addEventListener('click', closeProjectionModal);
  }

  if (projectionButton) {
    projectionButton.addEventListener('click', () => {
      const success = updateProjectionResults();
      if (success) {
        closeProjectionModal();
      }
    });
  }

  if (projectionContributionInput) {
    projectionContributionInput.addEventListener('input', () => {
      updateProjectionResults();
    });
  }

  if (projectionRateInput) {
    projectionRateInput.addEventListener('input', () => {
      updateProjectionResults();
    });
  }

  if (projectionModal) {
    window.addEventListener('click', (event) => {
      if (event.target === projectionModal) {
        closeProjectionModal();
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
>>>>>>> origin/main
