const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { userId, action, resource, dateDebut, dateFin } = req.query;
    
    const where = {};
    if (userId) where.userId = parseInt(userId);
    if (action) where.action = action;
    if (resource) where.resource = resource;
    if (dateDebut || dateFin) {
      where.timestamp = {};
      if (dateDebut) where.timestamp.gte = new Date(dateDebut);
      if (dateFin) where.timestamp.lte = new Date(dateFin);
    }

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        employe: {
          select: {
            id: true,
            nom: true,
            role: true
          }
        }
      },
      orderBy: { timestamp: 'desc' },
      take: 1000 // Limiter les résultats
    });

    res.json(logs);
  } catch (error) {
    console.error('Erreur lors de la récupération des logs d\'audit:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des logs d\'audit.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const log = await prisma.auditLog.findUnique({
      where: { id: parseInt(id) },
      include: {
        employe: {
          select: {
            id: true,
            nom: true,
            role: true
          }
        }
      }
    });

    if (!log) {
      return res.status(404).json({ error: 'Log d\'audit non trouvé.' });
    }

    res.json(log);
  } catch (error) {
    console.error('Erreur lors de la récupération du log d\'audit:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du log d\'audit.' });
  }
};

module.exports = {
  getAll,
  getById
};

