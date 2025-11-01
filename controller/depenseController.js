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

    const depenses = await prisma.depense.findMany({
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

    res.json(depenses);
  } catch (error) {
    console.error('Erreur lors de la récupération des dépenses:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des dépenses.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const depense = await prisma.depense.findUnique({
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

    if (!depense) {
      return res.status(404).json({ error: 'Dépense non trouvée.' });
    }

    res.json(depense);
  } catch (error) {
    console.error('Erreur lors de la récupération de la dépense:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la dépense.' });
  }
};

const create = async (req, res) => {
  try {
    const { date, montant, categorie, description } = req.body;

    if (!montant || !categorie) {
      return res.status(400).json({ error: 'Montant et catégorie requis.' });
    }

    const depense = await prisma.depense.create({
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
        resource: 'depense',
        resourceId: depense.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(depense);
  } catch (error) {
    console.error('Erreur lors de la création de la dépense:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la dépense.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, montant, categorie, description } = req.body;

    const depense = await prisma.depense.findUnique({
      where: { id: parseInt(id) }
    });

    if (!depense) {
      return res.status(404).json({ error: 'Dépense non trouvée.' });
    }

    const updateData = {};
    if (date !== undefined) updateData.date = new Date(date);
    if (montant !== undefined) updateData.montant = parseFloat(montant);
    if (categorie !== undefined) updateData.categorie = categorie;
    if (description !== undefined) updateData.description = description;

    const depenseUpdated = await prisma.depense.update({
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
        resource: 'depense',
        resourceId: depenseUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(depenseUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la dépense:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la dépense.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const depense = await prisma.depense.findUnique({
      where: { id: parseInt(id) }
    });

    if (!depense) {
      return res.status(404).json({ error: 'Dépense non trouvée.' });
    }

    await prisma.depense.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'depense',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Dépense supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la dépense:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de la dépense.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

