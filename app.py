import sqlite3
from flask import Flask, render_template, request

app = Flask(__name__)

# (web address, correct answer, reason). All addresses are made up.
QUIZ = [
    ("https://www.mybank.example/help", "Real", "The domain is mybank.example."),
    ("https://www.rnybank.example/login", "Phishing", "'rn' is used to look like 'm'."),
    ("https://mybank.example.free-gift.example", "Phishing", "The real domain is free-gift.example."),
    ("https://www.shopkart.example/orders", "Real", "The domain is shopkart.example."),
    ("http://shopkart.example.win-iphone.example", "Phishing", "The real domain is win-iphone.example."),
    ("https://www.fastp0st.example/track", "Phishing", "A zero replaces the letter o."),
    ("https://portal.mycollege.example/results", "Real", "A subdomain of mycollege.example."),
    ("http://mybank-secure-login.example", "Phishing", "Extra words make a different domain."),
]


def query(sql, args=()):
    con = sqlite3.connect("quiz.db")
    with con:
        con.execute("CREATE TABLE IF NOT EXISTS scores(name TEXT, score TEXT)")
        rows = con.execute(sql, args).fetchall()
    con.close()
    return rows


@app.route("/", methods=["GET", "POST"])
def home():
    score, name = None, ""
    if request.method == "POST":
        score = sum(request.form.get(f"q{i}") == q[1] for i, q in enumerate(QUIZ, 1))
        name = request.form.get("name", "").strip()[:40] or "Guest"
        query("INSERT INTO scores VALUES(?, ?)", (name, f"{score} / {len(QUIZ)}"))
    return render_template("index.html", quiz=QUIZ, score=score, name=name)


@app.route("/results")
def results():
    return render_template("results.html", rows=query("SELECT name, score FROM scores"))


if __name__ == "__main__":
    app.run()
