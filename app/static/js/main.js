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
    }
});

// Handle CSV upload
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

        let existingTransactions =
            JSON.parse(localStorage.getItem("transactions")) || [];

        // Standardize each transaction
        const cleaned = results.data.map(tx => ({
            Name: tx.Name || tx.Description || "Unnamed",
            Date: tx.Date || "",
            Amount: tx.Amount !== undefined ? Number(tx.Amount) : 0,
            Type: tx.Type ? tx.Type.toLowerCase() : "expense" // default to expense
        }));

        existingTransactions = existingTransactions.concat(cleaned);

        localStorage.setItem("transactions", JSON.stringify(existingTransactions));

        document.getElementById("importModal").style.display = "none";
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

    // Save goal
    saveGoalButton.addEventListener("click", () => {
      const name = goalNameInput.value.trim();
      const amount = goalAmountInput.value.trim();
      if (name && amount) {
        const goalDiv = document.createElement("div");
        goalDiv.className = "goal-item";
        goalDiv.innerHTML = `<h3>${name}</h3><p>Target: $${amount}</p><p>Progress: $0 (0%)</p>`;
        goalsContainer.appendChild(goalDiv);
        goalModal.style.display = "none";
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