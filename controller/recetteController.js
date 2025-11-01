const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { dateDebut, dateFin, categorie, employeId } = req.query;
    
    const where = {};
    if (dateDebut || dateFin) {
      where.date = {};
      if (dateDebut) where.date.gte = new Date(dateDebut);
      if (dateFin) where.date.lte = new Date(dateFin);
    }
    if (categorie) where.categorie = categorie;
    if (employeId) where.employeId = parseInt(employeId);

    const recettes = await prisma.recette.findMany({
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
      orderBy: { date: 'desc' }
    });

    res.json(recettes);
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des recettes.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const recette = await prisma.recette.findUnique({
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

    if (!recette) {
      return res.status(404).json({ error: 'Recette non trouvée.' });
    }

    res.json(recette);
  } catch (error) {
    console.error('Erreur lors de la récupération de la recette:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la recette.' });
  }
};

const create = async (req, res) => {
  try {
    const { date, montant, categorie, description } = req.body;

    if (!montant || !categorie) {
      return res.status(400).json({ error: 'Montant et catégorie requis.' });
    }

    const recette = await prisma.recette.create({
      data: {
        date: date ? new Date(date) : new Date(),
        montant: parseFloat(montant),
        categorie,
        description,
        employeId: req.user.id
      },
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

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'recette',
        resourceId: recette.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(recette);
  } catch (error) {
    console.error('Erreur lors de la création de la recette:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la recette.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, montant, categorie, description } = req.body;

    const recette = await prisma.recette.findUnique({
      where: { id: parseInt(id) }
    });

    if (!recette) {
      return res.status(404).json({ error: 'Recette non trouvée.' });
    }

    const updateData = {};
    if (date !== undefined) updateData.date = new Date(date);
    if (montant !== undefined) updateData.montant = parseFloat(montant);
    if (categorie !== undefined) updateData.categorie = categorie;
    if (description !== undefined) updateData.description = description;

    const recetteUpdated = await prisma.recette.update({
      where: { id: parseInt(id) },
      data: updateData,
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

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'recette',
        resourceId: recetteUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(recetteUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la recette:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la recette.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const recette = await prisma.recette.findUnique({
      where: { id: parseInt(id) }
    });

    if (!recette) {
      return res.status(404).json({ error: 'Recette non trouvée.' });
    }

    await prisma.recette.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'recette',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Recette supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la recette:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de la recette.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

