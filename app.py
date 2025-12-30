from flask import Flask, render_template, jsonify, request
import holidays
from datetime import date

app = Flask(__name__)

@app.route('/')
def index():
    # Provide a list of supported countries to the frontend
    # This is a subset of supported countries in the 'holidays' library
    country_list = sorted([
        ('US', 'United States'),
        ('GB', 'United Kingdom'),
        ('IN', 'India'),
        ('CA', 'Canada'),
        ('AU', 'Australia'),
        ('DE', 'Germany'),
        ('FR', 'France'),
        ('JP', 'Japan'),
        ('BR', 'Brazil'),
        ('CN', 'China')
    ])
    return render_template('index.html', countries=country_list)

@app.route('/api/holidays')
def get_holidays():
    country = request.args.get('country', 'US')
    year = int(request.args.get('year', date.today().year))
    
    try:
        # Get base holidays to find supported categories
        h = holidays.country_holidays(country, years=year)
        supported_categories = h.supported_categories
        
        # Re-fetch including all supported categories (e.g., religious, optional, unofficial)
        country_holidays = holidays.country_holidays(
            country, 
            years=year, 
            categories=supported_categories
        )
        
        holiday_data = {}
        for dt, name in sorted(country_holidays.items()):
            holiday_data[dt.isoformat()] = name
        return jsonify(holiday_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
