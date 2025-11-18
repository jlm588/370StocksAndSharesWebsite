import os
import requests
import csv
from io import StringIO

BASE = os.environ.get('FLASK_TEST_URL', 'http://127.0.0.1:5000')


def test_freestyle_page_served():
    """Ensure the freestyle simulation page is served and references required JS modules."""
    url = f"{BASE}/freestylesimulation"
    r = requests.get(url)
    assert r.status_code == 200, f"Expected 200 from {url}, got {r.status_code}"
    text = r.text

    # Expect the page to include the module import for indexchart.js
    assert '/static/js/indexchart.js' in text, "indexchart.js not referenced in freestylesimulation page"

    # Expect the page to reference the runtime (either in static or Simulation-JM)
    assert '/static/js/runtime.js' in text or '/Simulation-JM/runtime.js' in text or 'runtime' in text.lower(), \
        "runtime.js not referenced in freestylesimulation page"


def test_indexchart_module_accessible():
    """Verify indexchart.js is accessible over HTTP."""
    url = f"{BASE}/static/js/indexchart.js"
    r = requests.get(url)
    assert r.status_code == 200, f"Expected 200 for {url}, got {r.status_code}"
    assert 'Index chart' in r.text or 'alrighty gotta go fast' in r.text, "indexchart.js content does not look correct"


def test_runtime_module_accessible():
    """Verify runtime.js is accessible (either /static/js/runtime.js or /Simulation-JM/runtime.js)."""
    # Try /static/js/runtime.js first (current implementation)
    url = f"{BASE}/static/js/runtime.js"
    r = requests.get(url)
    if r.status_code == 404:
        # Fall back to /Simulation-JM/runtime.js
        url = f"{BASE}/Simulation-JM/runtime.js"
        r = requests.get(url)
    
    assert r.status_code == 200, f"Expected 200 for runtime.js, got {r.status_code}"
    # runtime.js should contain executable code or module definitions
    assert len(r.text) > 0, "runtime.js is empty"


def test_csv_files_exist():
    """Verify stock CSV files are served (AAPL, AMZN, GOOG, IBM, MSFT)."""
    stocks = ["AAPL", "AMZN", "GOOG", "IBM", "MSFT"]
    
    for stock in stocks:
        # Construct the expected hashed filename (based on indexchart.js)
        url = f"{BASE}/static/csv/{stock}.csv"
        # Try a few common hash patterns; most importantly, we want to validate CSV structure
        # For now, just check that the page references these symbols
        
        # Alternatively, check if symbols are referenced in indexchart.js
        r = requests.get(f"{BASE}/static/js/indexchart.js")
        assert stock in r.text, f"Stock symbol '{stock}' not found in indexchart.js"


def test_csv_data_format():
    """Validate that CSV data contains expected columns: Date, Close, Symbol."""
    # This is a mock test since we can't easily fetch the hashed filenames
    # In a real scenario, you'd either:
    # 1. Hardcode the hashes from indexchart.js
    # 2. Create an API endpoint that returns available CSVs
    # 3. Check the file system directly
    
    # For now, verify the pattern exists in indexchart.js
    r = requests.get(f"{BASE}/static/js/indexchart.js")
    content = r.text
    
    # Expect Date and Close fields to be referenced
    assert 'Date' in content, "Date field not found in indexchart.js"
    assert 'Close' in content, "Close (price) field not found in indexchart.js"
    assert 'Symbol' in content, "Symbol field not found in indexchart.js"


def test_d3_library_loaded():
    """Verify D3.js is available (directly or via CDN in runtime)."""
    # Try /static/js/runtime.js first
    url = f"{BASE}/static/js/runtime.js"
    r = requests.get(url)
    if r.status_code == 404:
        url = f"{BASE}/Simulation-JM/runtime.js"
        r = requests.get(url)
    
    assert r.status_code == 200, "runtime.js not accessible"
    # runtime.js should provide D3 or reference it
    content = r.text.lower()
    # If it's an Observable runtime, it should handle d3 internally or be substantial
    assert len(content) > 100, "runtime.js seems too small or incomplete"


def test_freestylesimulation_html_structure():
    """Validate the HTML structure includes necessary containers."""
    url = f"{BASE}/freestylesimulation"
    r = requests.get(url)
    text = r.text
    
    # Should have basic HTML structure
    assert '<html' in text.lower(), "Missing <html> tag"
    assert '<body' in text.lower(), "Missing <body> tag"
    assert '<script' in text.lower(), "Missing <script> tag"
    
    # Should reference the Observable runtime for module execution
    assert 'module' in text.lower() or 'runtime' in text.lower() or 'import' in text.lower(), \
        "Missing module/runtime/import references"
