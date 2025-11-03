from flask import Flask, render_template
app = Flask(__name__)

@app.route('/')
@app.route('/home')
def home():
    return render_template('index.html', app_name='First Web App')

@app.route('/budget')
def budget():
    return render_template('budget.html')

@app.route('/quiz')
def quiz():
    return render_template('quiz.html')

@app.route('/questions')
def questions():
    return render_template('questions.html')

@app.route('/achievements')
def achievements():
    return render_template('achievements.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/simulation')
def simulation():
    return render_template('simulation.html')

@app.route('/transaction_history')
def transaction_history():
    return render_template('transaction_history.html')

@app.route('/freestylesimulation')
def freestylesimulation():
    return render_template('freestylesimulation.html')


# Serve files from /Simulation-JM/ at the root URL
from flask import send_from_directory
import os

@app.route('/Simulation-JM/<path:filename>')
def simulation_jm_static(filename):
    simjm_dir = os.path.join(app.root_path, '../Simulation-JM')
    return send_from_directory(simjm_dir, filename)

if __name__ == "__main__":
    app.run(debug=True)
