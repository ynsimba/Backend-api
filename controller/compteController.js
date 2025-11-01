const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { dateDebut, dateFin, type } = req.query;
    
    const where = {};
    if (dateDebut || dateFin) {
      where.date = {};
      if (dateDebut) where.date.gte = new Date(dateDebut);
      if (dateFin) where.date.lte = new Date(dateFin);
    }
    if (type) where.type = type;

    const comptes = await prisma.compte.findMany({
      where,
      orderBy: { date: 'desc' }
    });

    res.json(comptes);
  } catch (error) {
    console.error('Erreur lors de la récupération des comptes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des comptes.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const compte = await prisma.compte.findUnique({
      where: { id: parseInt(id) }
    });

    if (!compte) {
      return res.status(404).json({ error: 'Compte non trouvé.' });
    }

    res.json(compte);
  } catch (error) {
    console.error('Erreur lors de la récupération du compte:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du compte.' });
  }
};

const getSolde = async (req, res) => {
  try {
    const dernierCompte = await prisma.compte.findFirst({
      orderBy: { date: 'desc' }
    });

    const solde = dernierCompte ? parseFloat(dernierCompte.soldeApres) : 0;

    res.json({ solde });
  } catch (error) {
    console.error('Erreur lors de la récupération du solde:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du solde.' });
  }
};

module.exports = {
  getAll,
  getById,
  getSolde
};

