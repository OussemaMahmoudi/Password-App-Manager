# app.py
from flask import Flask, redirect, url_for, request, session, flash, render_template, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
from datetime import datetime
from db import get_db_connection, init_db
from encryption import encrypt_password, decrypt_password
from config import Config

app = Flask(__name__)
app.secret_key = Config.SECRET_KEY
app.config.from_object(Config)

# Initialisation de la base de données
init_db()

# Décorateur pour les routes nécessitant une connexion
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            flash('Veuillez vous connecter pour accéder à cette page', 'error')
            return redirect(url_for('signin'))
        return f(*args, **kwargs)
    return decorated_function

@app.route('/')
def home():
    return redirect(url_for('signin'))

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '')
        confirm_password = request.form.get('confirm_password', '')

        # Validation
        if not all([username, email, password, confirm_password]):
            flash('Tous les champs sont obligatoires', 'error')
            return redirect(url_for('signup'))

        if len(username) < 3:
            flash('Le nom d\'utilisateur doit contenir au moins 3 caractères', 'error')
            return redirect(url_for('signup'))

        if password != confirm_password:
            flash("Les mots de passe ne correspondent pas", "error")
            return redirect(url_for('signup'))

        if len(password) < 6:
            flash("Le mot de passe doit contenir au moins 6 caractères", "error")
            return redirect(url_for('signup'))

        conn = None
        try:
            conn = get_db_connection()
            # Vérifier si l'email existe déjà
            if conn.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone():
                flash('Cet email est déjà enregistré', 'error')
                return redirect(url_for('signup'))

            hashed_password = generate_password_hash(password)
            conn.execute(
                'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                (username, email, hashed_password)
            )
            conn.commit()
            flash('Compte créé avec succès ! Veuillez vous connecter', 'success')
            return redirect(url_for('signin'))
        except Exception as e:
            flash(f'Erreur lors de la création du compte : {str(e)}', 'error')
            return redirect(url_for('signup'))
        finally:
            if conn:
                conn.close()

    return render_template('signup.html')

@app.route('/signin', methods=['GET', 'POST'])
def signin():
    if request.method == 'POST':
        email = request.form.get('email', '').strip()
        password = request.form.get('password', '')

        conn = None
        try:
            conn = get_db_connection()
            user = conn.execute(
                'SELECT * FROM users WHERE email = ?', 
                (email,)
            ).fetchone()

            if user and check_password_hash(user['password'], password):
                session['user_id'] = user['id']
                session['username'] = user['username']
                flash(f'Bienvenue, {user["username"]} !', 'success')
                return redirect(url_for('dashboard'))
            elif not user:
                flash('Aucun compte trouvé avec cet email', 'error')
            else:
                flash('Mot de passe incorrect', 'error')
            
            return render_template('signin.html', email=email)
        except Exception as e:
            flash(f'Erreur de connexion : {str(e)}', 'error')
            return redirect(url_for('signin'))
        finally:
            if conn:
                conn.close()

    return render_template('signin.html')

@app.route('/logout')
def logout():
    session.clear()
    flash('Vous avez été déconnecté avec succès', 'success')
    return redirect(url_for('signin'))

@app.route('/dashboard')
@login_required
def dashboard():
    conn = None
    try:
        conn = get_db_connection()
        passwords = conn.execute('''
            SELECT id, website, login, updated_at 
            FROM passwords WHERE user_id = ?
            ORDER BY website ASC
        ''', (session['user_id'],)).fetchall()

        return render_template('dashboard.html',
                            username=session['username'],
                            passwords=passwords,
                            password_count=len(passwords))
    except Exception as e:
        flash(f'Erreur lors du chargement du tableau de bord : {str(e)}', 'error')
        return redirect(url_for('home'))
    finally:
        if conn:
            conn.close()

@app.route('/add_password', methods=['GET', 'POST'])
@login_required
def add_password():
    if request.method == 'POST':
        website = request.form.get('website', '').strip()
        login = request.form.get('login', '').strip()
        password = request.form.get('password', '')

        if not all([website, login, password]):
            flash('Tous les champs sont obligatoires', 'error')
            return redirect(url_for('add_password'))

        if len(password) < 8:
            flash('Le mot de passe doit contenir au moins 8 caractères', 'error')
            return redirect(url_for('add_password'))

        conn = None
        try:
            encrypted_password = encrypt_password(password)
            conn = get_db_connection()
            conn.execute('''
                INSERT INTO passwords (user_id, website, login, encrypted_password)
                VALUES (?, ?, ?, ?)
            ''', (session['user_id'], website, login, encrypted_password))
            conn.commit()
            flash('Mot de passe enregistré avec succès', 'success')
            return redirect(url_for('dashboard'))
        except Exception as e:
            flash(f'Erreur lors de l\'enregistrement du mot de passe : {str(e)}', 'error')
            return redirect(url_for('add_password'))
        finally:
            if conn:
                conn.close()

    return render_template('add-password.html')

@app.route('/get-password/<int:pid>')
@login_required
def get_password(pid):
    conn = None
    try:
        conn = get_db_connection()
        password = conn.execute('''
            SELECT encrypted_password FROM passwords 
            WHERE id = ? AND user_id = ?
        ''', (pid, session['user_id'])).fetchone()
        
        if password:
            decrypted = decrypt_password(password['encrypted_password'])
            return jsonify({
                'password': decrypted,
                'success': True
            })
        return jsonify({'error': 'Password not found', 'success': False}), 404
    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 500
    finally:
        if conn:
            conn.close()

@app.route('/passwords/<int:pid>', methods=['PUT'])
@login_required
def update_password(pid):
    data = request.get_json()
    
    if not all(key in data for key in ['website', 'username', 'password']):
        return jsonify({
            'success': False,
            'error': 'Missing fields'
        }), 400

    if len(data['password']) < 8:
        return jsonify({
            'success': False,
            'error': 'Password must be at least 8 characters'
        }), 400

    conn = None
    try:
        encrypted_password = encrypt_password(data['password'])
        conn = get_db_connection()
        conn.execute('''
            UPDATE passwords 
            SET website = ?, 
                login = ?, 
                encrypted_password = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND user_id = ?
        ''', (
            data['website'],
            data['username'],
            encrypted_password,
            pid,
            session['user_id']
        ))
        conn.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
    finally:
        if conn:
            conn.close()

@app.route('/passwords/<int:pid>', methods=['DELETE'])
@login_required
def delete_password(pid):
    conn = None
    try:
        conn = get_db_connection()
        conn.execute(
            'DELETE FROM passwords WHERE id = ? AND user_id = ?', 
            (pid, session['user_id'])
        )
        conn.commit()
        return jsonify({'success': True}), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500
    finally:
        if conn:
            conn.close()

if __name__ == '__main__':
    app.run(debug=True)