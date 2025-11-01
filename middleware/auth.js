const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

// Middleware d'authentification JWT via cookies
const authenticate = async (req, res, next) => {
  try {
    // Récupérer le token depuis les cookies
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ error: 'Non authentifié. Token manquant.' });
    }

    // Vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

    // Récupérer l'employé depuis la base de données
    const employe = await prisma.employe.findUnique({
      where: { id: decoded.employeId },
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        actif: true,
        archive: true,
      }
    });

    if (!employe) {
      return res.status(401).json({ error: 'Utilisateur non trouvé.' });
    }

    if (!employe.actif || employe.archive) {
      return res.status(403).json({ error: 'Compte désactivé ou archivé.' });
    }

    // Ajouter l'employé à la requête
    req.user = employe;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token invalide.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré.' });
    }
    return res.status(500).json({ error: 'Erreur d\'authentification.' });
  }
};

// Middleware de vérification des rôles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Accès refusé. Rôle insuffisant.',
        requiredRoles: roles,
        currentRole: req.user.role
      });
    }

    next();
  };
};

// Middleware pour vérifier les permissions spécifiques
const checkPermission = (module, action) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Non authentifié.' });
      }

      // Vérifier la permission dans la base de données
      const permission = await prisma.permission.findUnique({
        where: {
          role_module_action: {
            role: req.user.role,
            module: module,
            action: action
          }
        }
      });

      // Si l'admin, accès automatique
      if (req.user.role === 'admin') {
        return next();
      }

      if (!permission || !permission.autorise) {
        return res.status(403).json({ 
          error: 'Permission refusée.',
          requiredPermission: { module, action }
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({ error: 'Erreur de vérification des permissions.' });
    }
  };
};

module.exports = {
  authenticate,
  authorize,
  checkPermission
};

