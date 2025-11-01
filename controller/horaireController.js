const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { employeId, dateDebut, dateFin } = req.query;
    
    const where = {};
    if (employeId) where.employeId = parseInt(employeId);
    if (dateDebut || dateFin) {
      where.date = {};
      if (dateDebut) where.date.gte = new Date(dateDebut);
      if (dateFin) where.date.lte = new Date(dateFin);
    }

    const horaires = await prisma.horaire.findMany({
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

    res.json(horaires);
  } catch (error) {
    console.error('Erreur lors de la récupération des horaires:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des horaires.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const horaire = await prisma.horaire.findUnique({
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

    if (!horaire) {
      return res.status(404).json({ error: 'Horaire non trouvé.' });
    }

    res.json(horaire);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'horaire:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'horaire.' });
  }
};

const create = async (req, res) => {
  try {
    const { employeId, date, heureEntree, heureSortie, heuresTravaillees } = req.body;

    if (!employeId || !date) {
      return res.status(400).json({ error: 'Employé et date requis.' });
    }

    const horaire = await prisma.horaire.create({
      data: {
        employeId: parseInt(employeId),
        date: new Date(date),
        heureEntree: heureEntree ? new Date(`1970-01-01T${heureEntree}`) : null,
        heureSortie: heureSortie ? new Date(`1970-01-01T${heureSortie}`) : null,
        heuresTravaillees: heuresTravaillees ? parseFloat(heuresTravaillees) : null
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
        resource: 'horaire',
        resourceId: horaire.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(horaire);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Horaire déjà existant pour cet employé et cette date.' });
    }
    console.error('Erreur lors de la création de l\'horaire:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'horaire.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { heureEntree, heureSortie, heuresTravaillees } = req.body;

    const horaire = await prisma.horaire.findUnique({
      where: { id: parseInt(id) }
    });

    if (!horaire) {
      return res.status(404).json({ error: 'Horaire non trouvé.' });
    }

    const updateData = {};
    if (heureEntree !== undefined) updateData.heureEntree = heureEntree ? new Date(`1970-01-01T${heureEntree}`) : null;
    if (heureSortie !== undefined) updateData.heureSortie = heureSortie ? new Date(`1970-01-01T${heureSortie}`) : null;
    if (heuresTravaillees !== undefined) updateData.heuresTravaillees = heuresTravaillees ? parseFloat(heuresTravaillees) : null;

    const horaireUpdated = await prisma.horaire.update({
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
        resource: 'horaire',
        resourceId: horaireUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(horaireUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'horaire:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'horaire.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const horaire = await prisma.horaire.findUnique({
      where: { id: parseInt(id) }
    });

    if (!horaire) {
      return res.status(404).json({ error: 'Horaire non trouvé.' });
    }

    await prisma.horaire.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'horaire',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Horaire supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'horaire:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'horaire.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

