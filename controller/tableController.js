const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { statut } = req.query;
    
    const where = {};
    if (statut) where.statut = statut;

    const tables = await prisma.table.findMany({
      where,
      include: {
        commandes: {
          where: {
            statut: 'ouverte'
          },
          include: {
            vente: {
              include: {
                articlesVente: {
                  include: {
                    produit: true
                  }
                }
              }
            },
            employe: {
              select: {
                id: true,
                nom: true
              }
            }
          }
        }
      },
      orderBy: { numero: 'asc' }
    });

    res.json(tables);
  } catch (error) {
    console.error('Erreur lors de la récupération des tables:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des tables.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const table = await prisma.table.findUnique({
      where: { id: parseInt(id) },
      include: {
        commandes: {
          include: {
            vente: {
              include: {
                articlesVente: {
                  include: {
                    produit: true
                  }
                }
              }
            },
            employe: {
              select: {
                id: true,
                nom: true
              }
            }
          },
          orderBy: { dateOuverture: 'desc' }
        }
      }
    });

    if (!table) {
      return res.status(404).json({ error: 'Table non trouvée.' });
    }

    res.json(table);
  } catch (error) {
    console.error('Erreur lors de la récupération de la table:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la table.' });
  }
};

const create = async (req, res) => {
  try {
    const { numero, capacite, positionX, positionY } = req.body;

    if (!numero || !capacite) {
      return res.status(400).json({ error: 'Numéro et capacité requis.' });
    }

    const table = await prisma.table.create({
      data: {
        numero: parseInt(numero),
        capacite: parseInt(capacite),
        positionX: positionX ? parseFloat(positionX) : null,
        positionY: positionY ? parseFloat(positionY) : null,
        statut: 'LIBRE'
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'table',
        resourceId: table.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(table);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Numéro de table déjà utilisé.' });
    }
    console.error('Erreur lors de la création de la table:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la table.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { numero, capacite, statut, positionX, positionY } = req.body;

    const table = await prisma.table.findUnique({
      where: { id: parseInt(id) }
    });

    if (!table) {
      return res.status(404).json({ error: 'Table non trouvée.' });
    }

    const updateData = {};
    if (numero !== undefined) updateData.numero = parseInt(numero);
    if (capacite !== undefined) updateData.capacite = parseInt(capacite);
    if (statut !== undefined) updateData.statut = statut;
    if (positionX !== undefined) updateData.positionX = positionX ? parseFloat(positionX) : null;
    if (positionY !== undefined) updateData.positionY = positionY ? parseFloat(positionY) : null;

    const tableUpdated = await prisma.table.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'table',
        resourceId: tableUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(tableUpdated);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Numéro de table déjà utilisé.' });
    }
    console.error('Erreur lors de la mise à jour de la table:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la table.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const table = await prisma.table.findUnique({
      where: { id: parseInt(id) },
      include: {
        commandes: {
          where: {
            statut: 'ouverte'
          }
        }
      }
    });

    if (!table) {
      return res.status(404).json({ error: 'Table non trouvée.' });
    }

    if (table.commandes && table.commandes.length > 0) {
      return res.status(409).json({ error: 'Impossible de supprimer: table avec commandes ouvertes.' });
    }

    await prisma.table.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'table',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Table supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la table:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de la table.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

