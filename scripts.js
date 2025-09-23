const modal = document.getElementById("importModal");
const btn = document.getElementById("import-button");
const close = document.querySelector(".close");

btn.onclick = function() {
  modal.style.display = "block";
}

close.onclick = function() {
  modal.style.display = "none";
}

window.onclick = function(event) {
  if (event.target === modal) {
    modal.style.display = "none";
  }
}

document.addEventListener('DOMContentLoaded', () => {
    const ctx = document.getElementById('monthComparisonChart').getContext('2d');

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
});
