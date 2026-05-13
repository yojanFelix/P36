const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();

const db = new sqlite3.Database('./datos.db');
app.use(bodyParser.json());
app.use(express.static('public'));

// Crear tabla de usuarios
db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombres TEXT, apellidos TEXT, correo TEXT, contrasena TEXT)");
});

// --- RUTAS API ---

// Registrar
app.post('/usuarios', (req, res) => {
    const { nombres, apellidos, correo, contrasena } = req.body;
    db.run("INSERT INTO usuarios (nombres, apellidos, correo, contrasena) VALUES (?, ?, ?, ?)", 
    [nombres, apellidos, correo, contrasena], function(err) {
        if (err) return res.status(500).send(err.message);
        res.json({ id: this.lastID });
    });
});

// Consultar todos
app.get('/usuarios', (req, res) => {
    db.all("SELECT * FROM usuarios", [], (err, rows) => {
        if (err) return res.status(500).send(err.message);
        res.json(rows);
    });
});

// Modificar
app.put('/usuarios/:id', (req, res) => {
    const { nombres, apellidos, correo, contrasena } = req.body;
    db.run("UPDATE usuarios SET nombres = ?, apellidos = ?, correo = ?, contrasena = ? WHERE id = ?",
    [nombres, apellidos, correo, contrasena, req.params.id], (err) => {
        if (err) return res.status(500).send(err.message);
        res.send("Usuario actualizado");
    });
});

// Eliminar
app.delete('/usuarios/:id', (req, res) => {
    db.run("DELETE FROM usuarios WHERE id = ?", req.params.id, (err) => {
        if (err) return res.status(500).send(err.message);
        res.send("Usuario eliminado");
    });
});

