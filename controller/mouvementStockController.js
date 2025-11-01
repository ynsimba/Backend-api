const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { ingredientId, type, dateDebut, dateFin } = req.query;
    
    const where = {};
    if (ingredientId) where.ingredientId = parseInt(ingredientId);
    if (type) where.type = type;
    if (dateDebut || dateFin) {
      where.date = {};
      if (dateDebut) where.date.gte = new Date(dateDebut);
      if (dateFin) where.date.lte = new Date(dateFin);
    }

    const mouvements = await prisma.mouvementStock.findMany({
      where,
      include: {
        ingredient: true
      },
      orderBy: { date: 'desc' }
    });

    res.json(mouvements);
  } catch (error) {
    console.error('Erreur lors de la récupération des mouvements de stock:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des mouvements de stock.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const mouvement = await prisma.mouvementStock.findUnique({
      where: { id: parseInt(id) },
      include: {
        ingredient: true
      }
    });

    if (!mouvement) {
      return res.status(404).json({ error: 'Mouvement de stock non trouvé.' });
    }

    res.json(mouvement);
  } catch (error) {
    console.error('Erreur lors de la récupération du mouvement de stock:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du mouvement de stock.' });
  }
};

const create = async (req, res) => {
  try {
    const { ingredientId, type, quantite, motif, prixUnitaire, uniteUtilisee, date } = req.body;

    if (!ingredientId || !type || !quantite) {
      return res.status(400).json({ error: 'Ingrédient, type et quantité requis.' });
    }

    if (type !== 'entree' && type !== 'sortie') {
      return res.status(400).json({ error: 'Type doit être "entree" ou "sortie".' });
    }

    // Récupérer l'ingrédient
    const ingredient = await prisma.ingredient.findUnique({
      where: { id: parseInt(ingredientId) }
    });

    if (!ingredient) {
      return res.status(404).json({ error: 'Ingrédient non trouvé.' });
    }

    // Convertir la quantité si nécessaire
    let quantiteFinale = parseFloat(quantite);
    if (uniteUtilisee === 'secondaire' && ingredient.facteurConversion > 0) {
      quantiteFinale = quantiteFinale * parseFloat(ingredient.facteurConversion);
    }

    // Créer le mouvement
    const mouvement = await prisma.mouvementStock.create({
      data: {
        ingredientId: parseInt(ingredientId),
        type,
        quantite: quantiteFinale,
        motif,
        prixUnitaire: prixUnitaire ? parseFloat(prixUnitaire) : null,
        uniteUtilisee: uniteUtilisee || 'principale',
        date: date ? new Date(date) : new Date()
      },
      include: {
        ingredient: true
      }
    });

    // Mettre à jour le stock de l'ingrédient
    const nouveauStock = type === 'entree'
      ? parseFloat(ingredient.stockActuel) + quantiteFinale
      : parseFloat(ingredient.stockActuel) - quantiteFinale;

    await prisma.ingredient.update({
      where: { id: parseInt(ingredientId) },
      data: { stockActuel: nouveauStock }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'mouvementStock',
        resourceId: mouvement.id,
        details: {
          ingredientId: ingredientId,
          type: type,
          quantite: quantiteFinale
        },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(mouvement);
  } catch (error) {
    console.error('Erreur lors de la création du mouvement de stock:', error);
    res.status(500).json({ error: 'Erreur lors de la création du mouvement de stock.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const mouvement = await prisma.mouvementStock.findUnique({
      where: { id: parseInt(id) },
      include: {
        ingredient: true
      }
    });

    if (!mouvement) {
      return res.status(404).json({ error: 'Mouvement de stock non trouvé.' });
    }

    // Annuler l'effet sur le stock
    const ingredient = mouvement.ingredient;
    const nouveauStock = mouvement.type === 'entree'
      ? parseFloat(ingredient.stockActuel) - parseFloat(mouvement.quantite)
      : parseFloat(ingredient.stockActuel) + parseFloat(mouvement.quantite);

    await prisma.ingredient.update({
      where: { id: ingredient.id },
      data: { stockActuel: nouveauStock }
    });

    await prisma.mouvementStock.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'mouvementStock',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Mouvement de stock supprimé avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression du mouvement de stock:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du mouvement de stock.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  remove
};

