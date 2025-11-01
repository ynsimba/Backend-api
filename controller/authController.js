const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 jours en millisecondes

// Connexion
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis.' });
    }

    // Trouver l'employé
    const employe = await prisma.employe.findUnique({
      where: { email }
    });

    if (!employe) {
      // Enregistrer la tentative de connexion
      await prisma.loginAttempt.create({
        data: {
          nom: email,
          success: false
        }
      });

      return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }

    // Vérifier si le compte est actif
    if (!employe.actif || employe.archive) {
      return res.status(403).json({ error: 'Compte désactivé ou archivé.' });
    }

    // Vérifier le mot de passe
    if (!employe.passwordHash) {
      return res.status(401).json({ error: 'Mot de passe non configuré.' });
    }

    const isPasswordValid = await bcrypt.compare(password, employe.passwordHash);

    if (!isPasswordValid) {
      // Enregistrer la tentative de connexion
      await prisma.loginAttempt.create({
        data: {
          nom: email,
          success: false
        }
      });

      return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }

    // Créer le token JWT
    const token = jwt.sign(
      { 
        employeId: employe.id,
        role: employe.role,
        email: employe.email
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    // Créer une session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 jours

    await prisma.session.create({
      data: {
        employeId: employe.id,
        expiresAt
      }
    });

    // Enregistrer la tentative de connexion réussie
    await prisma.loginAttempt.create({
      data: {
        nom: email,
        success: true
      }
    });

    // Enregistrer dans les logs d'audit
    await prisma.auditLog.create({
      data: {
        userId: employe.id,
        action: 'login',
        resource: 'employe',
        resourceId: employe.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    // Définir le cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: COOKIE_MAX_AGE
    });

    // Retourner les informations de l'employé (sans le mot de passe)
    const { passwordHash, ...employeSansPassword } = employe;

    res.json({
      message: 'Connexion réussie',
      user: employeSansPassword,
      token // Pour compatibilité avec les clients qui utilisent le token dans le header
    });
  } catch (error) {
    console.error('Erreur de connexion:', error);
    res.status(500).json({ error: 'Erreur lors de la connexion.' });
  }
};

// Déconnexion
const logout = async (req, res) => {
  try {
    if (req.user) {
      // Fermer la session active
      await prisma.session.updateMany({
        where: {
          employeId: req.user.id,
          dateDeconnexion: null
        },
        data: {
          dateDeconnexion: new Date()
        }
      });

      // Enregistrer dans les logs d'audit
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'logout',
          resource: 'employe',
          resourceId: req.user.id,
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        }
      });
    }

    // Supprimer le cookie
    res.clearCookie('token');

    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    console.error('Erreur de déconnexion:', error);
    res.status(500).json({ error: 'Erreur lors de la déconnexion.' });
  }
};

// Vérifier l'authentification actuelle
const me = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié.' });
    }

    const employe = await prisma.employe.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        telephone: true,
        adresse: true,
        dateNaissance: true,
        dateEmbauche: true,
        dateCreation: true,
        salaire: true,
        actif: true,
        archive: true
      }
    });

    res.json({ user: employe });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du profil.' });
  }
};

module.exports = {
  login,
  logout,
  me
};

