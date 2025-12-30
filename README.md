# Holiday Calendar

A beautiful, feature-rich holiday calendar web application built with Flask. View national holidays for different countries, manage personal notes, and identify long weekends.

## Features

- 🌍 **Multi-Country Support**: View holidays for various countries
- 🌓 **Dark/Light Mode**: Toggle between themes
- 📝 **Personal Notes**: Add notes to any date with smart emoji icons
- 🎯 **Long Weekend Highlighting**: Holidays creating 3+ day weekends are highlighted in gold
- 📱 **Responsive Design**: Works on desktop and mobile
- 🎨 **Modern UI**: Glassmorphism design with smooth animations

## Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **API**: holidays library for holiday data

## Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/kalendar.git
cd kalendar
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the application:
```bash
python app.py
```

5. Open your browser and navigate to `http://127.0.0.1:5000`

## Deployment on Render.com

1. Push your code to GitHub
2. Go to [Render.com](https://render.com) and sign up/login
3. Click "New +" and select "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: kalendar (or your choice)
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
6. Click "Create Web Service"

## Usage

- **Select Country**: Choose from the dropdown to view holidays for different countries
- **Navigate Years**: Use arrow buttons to change years
- **View Modes**: Toggle between full year and single month view
- **Add Notes**: Click any date to add personal notes
- **Dark Mode**: Toggle theme with the moon/sun button

## License

MIT License
