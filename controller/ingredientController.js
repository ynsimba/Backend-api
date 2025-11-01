const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { search, stockMin } = req.query;
    
    const where = {};
    if (search) {
      where.nom = { contains: search, mode: 'insensitive' };
    }

    const ingredients = await prisma.ingredient.findMany({
      where,
      orderBy: { nom: 'asc' }
    });

    res.json(ingredients);
  } catch (error) {
    console.error('Erreur lors de la récupération des ingrédients:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des ingrédients.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const ingredient = await prisma.ingredient.findUnique({
      where: { id: parseInt(id) },
      include: {
        mouvementsStock: {
          orderBy: { date: 'desc' },
          take: 50
        }
      }
    });

    if (!ingredient) {
      return res.status(404).json({ error: 'Ingrédient non trouvé.' });
    }

    res.json(ingredient);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'ingrédient:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'ingrédient.' });
  }
};

const create = async (req, res) => {
  try {
    const {
      nom,
      unite,
      stockActuel,
      stockMin,
      prixUnitaire,
      unitePrincipale,
      uniteSecondaire,
      facteurConversion
    } = req.body;

    if (!nom || !unitePrincipale || !prixUnitaire) {
      return res.status(400).json({ error: 'Nom, unité principale et prix unitaire requis.' });
    }

    const ingredient = await prisma.ingredient.create({
      data: {
        nom,
        unite: unite || unitePrincipale,
        stockActuel: stockActuel ? parseFloat(stockActuel) : 0,
        stockMin: stockMin ? parseFloat(stockMin) : 0,
        prixUnitaire: parseFloat(prixUnitaire),
        unitePrincipale,
        uniteSecondaire,
        facteurConversion: facteurConversion ? parseFloat(facteurConversion) : 0
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'ingredient',
        resourceId: ingredient.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(ingredient);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ingrédient déjà existant.' });
    }
    console.error('Erreur lors de la création de l\'ingrédient:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'ingrédient.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nom,
      unite,
      stockActuel,
      stockMin,
      prixUnitaire,
      unitePrincipale,
      uniteSecondaire,
      facteurConversion
    } = req.body;

    const ingredient = await prisma.ingredient.findUnique({
      where: { id: parseInt(id) }
    });

    if (!ingredient) {
      return res.status(404).json({ error: 'Ingrédient non trouvé.' });
    }

    const updateData = {};
    if (nom !== undefined) updateData.nom = nom;
    if (unite !== undefined) updateData.unite = unite;
    if (stockActuel !== undefined) updateData.stockActuel = parseFloat(stockActuel);
    if (stockMin !== undefined) updateData.stockMin = parseFloat(stockMin);
    if (prixUnitaire !== undefined) updateData.prixUnitaire = parseFloat(prixUnitaire);
    if (unitePrincipale !== undefined) updateData.unitePrincipale = unitePrincipale;
    if (uniteSecondaire !== undefined) updateData.uniteSecondaire = uniteSecondaire;
    if (facteurConversion !== undefined) updateData.facteurConversion = parseFloat(facteurConversion);

    const ingredientUpdated = await prisma.ingredient.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'ingredient',
        resourceId: ingredientUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(ingredientUpdated);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ingrédient déjà existant.' });
    }
    console.error('Erreur lors de la mise à jour de l\'ingrédient:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'ingrédient.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const ingredient = await prisma.ingredient.findUnique({
      where: { id: parseInt(id) }
    });

    if (!ingredient) {
      return res.status(404).json({ error: 'Ingrédient non trouvé.' });
    }

    await prisma.ingredient.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'ingredient',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Ingrédient supprimé avec succès.' });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(409).json({ error: 'Impossible de supprimer: ingrédient utilisé dans des recettes.' });
    }
    console.error('Erreur lors de la suppression de l\'ingrédient:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'ingrédient.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

