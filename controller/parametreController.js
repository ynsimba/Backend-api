const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const parametres = await prisma.parametre.findMany({
      orderBy: { cle: 'asc' }
    });

    res.json(parametres);
  } catch (error) {
    console.error('Erreur lors de la récupération des paramètres:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des paramètres.' });
  }
};

const getByKey = async (req, res) => {
  try {
    const { cle } = req.params;

    const parametre = await prisma.parametre.findUnique({
      where: { cle }
    });

    if (!parametre) {
      return res.status(404).json({ error: 'Paramètre non trouvé.' });
    }

    res.json(parametre);
  } catch (error) {
    console.error('Erreur lors de la récupération du paramètre:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du paramètre.' });
  }
};

const create = async (req, res) => {
  try {
    const { cle, valeur } = req.body;

    if (!cle || valeur === undefined) {
      return res.status(400).json({ error: 'Clé et valeur requis.' });
    }

    const parametre = await prisma.parametre.create({
      data: {
        cle,
        valeur: String(valeur)
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'parametre',
        resourceId: parametre.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(parametre);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Paramètre déjà existant.' });
    }
    console.error('Erreur lors de la création du paramètre:', error);
    res.status(500).json({ error: 'Erreur lors de la création du paramètre.' });
  }
};

const update = async (req, res) => {
  try {
    const { cle } = req.params;
    const { valeur } = req.body;

    const parametre = await prisma.parametre.findUnique({
      where: { cle }
    });

    if (!parametre) {
      return res.status(404).json({ error: 'Paramètre non trouvé.' });
    }

    const parametreUpdated = await prisma.parametre.update({
      where: { cle },
      data: {
        valeur: String(valeur)
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'parametre',
        resourceId: parametreUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(parametreUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du paramètre:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du paramètre.' });
  }
};

const remove = async (req, res) => {
  try {
    const { cle } = req.params;

    const parametre = await prisma.parametre.findUnique({
      where: { cle }
    });

    if (!parametre) {
      return res.status(404).json({ error: 'Paramètre non trouvé.' });
    }

    await prisma.parametre.delete({
      where: { cle }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'parametre',
        resourceId: parametre.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Paramètre supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression du paramètre:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du paramètre.' });
  }
};

module.exports = {
  getAll,
  getByKey,
  create,
  update,
  remove
};

