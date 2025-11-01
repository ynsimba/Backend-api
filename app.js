require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const app = express();

// Configuration CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true // permet d'envoyer les cookies
}));

// Augmenter la limite de taille pour les requêtes JSON
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(cookieParser());

// Routes
const authRoutes = require('./routes/authRoutes');
const employeRoutes = require('./routes/employeRoutes');
const produitRoutes = require('./routes/produitRoutes');
const ingredientRoutes = require('./routes/ingredientRoutes');
const mouvementStockRoutes = require('./routes/mouvementStockRoutes');
const venteRoutes = require('./routes/venteRoutes');
const tableRoutes = require('./routes/tableRoutes');
const commandeTableRoutes = require('./routes/commandeTableRoutes');
const depenseRoutes = require('./routes/depenseRoutes');
const recetteRoutes = require('./routes/recetteRoutes');
const horaireRoutes = require('./routes/horaireRoutes');
const permissionRoutes = require('./routes/permissionRoutes');
const compteRoutes = require('./routes/compteRoutes');
const auditLogRoutes = require('./routes/auditLogRoutes');
const parametreRoutes = require('./routes/parametreRoutes');

// Utilisation des routes
app.use('/api/auth', authRoutes);
app.use('/api/employes', employeRoutes);
app.use('/api/produits', produitRoutes);
app.use('/api/ingredients', ingredientRoutes);
app.use('/api/mouvements-stock', mouvementStockRoutes);
app.use('/api/ventes', venteRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/commandes-table', commandeTableRoutes);
app.use('/api/depenses', depenseRoutes);
app.use('/api/recettes', recetteRoutes);
app.use('/api/horaires', horaireRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/comptes', compteRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/parametres', parametreRoutes);

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API is running' });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error('Erreur:', err);
  res.status(500).json({ error: 'Erreur serveur interne' });
});

module.exports = app;