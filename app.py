from flask import Flask, render_template
from config import SECRET_KEY
from database import init_db
from routes import register_blueprints

app = Flask(__name__, template_folder='template')
app.secret_key = SECRET_KEY

register_blueprints(app)


@app.route('/')
def home():
    return render_template("index.html")


init_db()

if __name__ == "__main__":
    app.run(debug=True)
