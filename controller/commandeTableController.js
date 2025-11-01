const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { tableId, statut, dateDebut, dateFin } = req.query;
    
    const where = {};
    if (tableId) where.tableId = parseInt(tableId);
    if (statut) where.statut = statut;
    if (dateDebut || dateFin) {
      where.dateOuverture = {};
      if (dateDebut) where.dateOuverture.gte = new Date(dateDebut);
      if (dateFin) where.dateOuverture.lte = new Date(dateFin);
    }

    const commandes = await prisma.commandeTable.findMany({
      where,
      include: {
        table: true,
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
    });

    res.json(commandes);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes de table:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes de table.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const commande = await prisma.commandeTable.findUnique({
      where: { id: parseInt(id) },
      include: {
        table: true,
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
    });

    if (!commande) {
      return res.status(404).json({ error: 'Commande de table non trouvée.' });
    }

    res.json(commande);
  } catch (error) {
    console.error('Erreur lors de la récupération de la commande de table:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la commande de table.' });
  }
};

const fermer = async (req, res) => {
  try {
    const { id } = req.params;

    const commande = await prisma.commandeTable.findUnique({
      where: { id: parseInt(id) },
      include: {
        table: true
      }
    });

    if (!commande) {
      return res.status(404).json({ error: 'Commande de table non trouvée.' });
    }

    if (commande.statut === 'fermee') {
      return res.status(400).json({ error: 'Commande déjà fermée.' });
    }

    // Fermer la commande
    const commandeFermee = await prisma.commandeTable.update({
      where: { id: parseInt(id) },
      data: {
        statut: 'fermee',
        dateFermeture: new Date()
      },
      include: {
        table: true,
        vente: true
      }
    });

    // Vérifier s'il reste des commandes ouvertes pour cette table
    const autresCommandes = await prisma.commandeTable.count({
      where: {
        tableId: commande.tableId,
        statut: 'ouverte',
        id: { not: parseInt(id) }
      }
    });

    // Si aucune autre commande ouverte, libérer la table
    if (autresCommandes === 0) {
      await prisma.table.update({
        where: { id: commande.tableId },
        data: { statut: 'LIBRE' }
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'commandeTable',
        resourceId: commandeFermee.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(commandeFermee);
  } catch (error) {
    console.error('Erreur lors de la fermeture de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de la fermeture de la commande.' });
  }
};

const annuler = async (req, res) => {
  try {
    const { id } = req.params;

    const commande = await prisma.commandeTable.findUnique({
      where: { id: parseInt(id) },
      include: {
        table: true
      }
    });

    if (!commande) {
      return res.status(404).json({ error: 'Commande de table non trouvée.' });
    }

    // Annuler la commande
    const commandeAnnulee = await prisma.commandeTable.update({
      where: { id: parseInt(id) },
      data: {
        statut: 'annulee',
        dateFermeture: new Date()
      }
    });

    // Annuler la vente associée
    await prisma.vente.update({
      where: { id: commande.venteId },
      data: { statut: 'ANNULEE' }
    });

    // Vérifier s'il reste des commandes ouvertes pour cette table
    const autresCommandes = await prisma.commandeTable.count({
      where: {
        tableId: commande.tableId,
        statut: 'ouverte',
        id: { not: parseInt(id) }
      }
    });

    // Si aucune autre commande ouverte, libérer la table
    if (autresCommandes === 0) {
      await prisma.table.update({
        where: { id: commande.tableId },
        data: { statut: 'LIBRE' }
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'cancel',
        resource: 'commandeTable',
        resourceId: commandeAnnulee.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Commande annulée avec succès.', commande: commandeAnnulee });
  } catch (error) {
    console.error('Erreur lors de l\'annulation de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation de la commande.' });
  }
};

module.exports = {
  getAll,
  getById,
  fermer,
  annuler
};

