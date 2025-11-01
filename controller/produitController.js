const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { categorie, typeBoisson, actif, search } = req.query;
    
    const where = {};
    if (categorie) where.categorie = categorie;
    if (typeBoisson) where.typeBoisson = typeBoisson;
    if (actif !== undefined) where.actif = actif === 'true';
    if (search) {
      where.nom = { contains: search, mode: 'insensitive' };
    }

    const produits = await prisma.produit.findMany({
      where,
      orderBy: { nom: 'asc' }
    });

    res.json(produits);
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des produits.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const produit = await prisma.produit.findUnique({
      where: { id: parseInt(id) },
      include: {
        recettesProduits: {
          include: {
            ingredient: true
          }
        }
      }
    });

    if (!produit) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }

    res.json(produit);
  } catch (error) {
    console.error('Erreur lors de la récupération du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du produit.' });
  }
};

const create = async (req, res) => {
  try {
    const { nom, categorie, typeBoisson, prix, coutMatiere, actif, recettes } = req.body;

    if (!nom || !categorie || !prix) {
      return res.status(400).json({ error: 'Nom, catégorie et prix requis.' });
    }

    const produit = await prisma.produit.create({
      data: {
        nom,
        categorie,
        typeBoisson: typeBoisson || null,
        prix: parseFloat(prix),
        coutMatiere: coutMatiere ? parseFloat(coutMatiere) : null,
        actif: actif !== undefined ? actif : true,
        recettesProduits: recettes ? {
          create: recettes.map(r => ({
            ingredientId: r.ingredientId,
            quantite: parseFloat(r.quantite),
            unite: r.unite
          }))
        } : undefined
      },
      include: {
        recettesProduits: {
          include: {
            ingredient: true
          }
        }
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'produit',
        resourceId: produit.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(produit);
  } catch (error) {
    console.error('Erreur lors de la création du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la création du produit.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom, categorie, typeBoisson, prix, coutMatiere, actif, recettes } = req.body;

    const produit = await prisma.produit.findUnique({
      where: { id: parseInt(id) }
    });

    if (!produit) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }

    // Mettre à jour le produit
    const updateData = {};
    if (nom !== undefined) updateData.nom = nom;
    if (categorie !== undefined) updateData.categorie = categorie;
    if (typeBoisson !== undefined) updateData.typeBoisson = typeBoisson;
    if (prix !== undefined) updateData.prix = parseFloat(prix);
    if (coutMatiere !== undefined) updateData.coutMatiere = coutMatiere ? parseFloat(coutMatiere) : null;
    if (actif !== undefined) updateData.actif = actif;

    const produitUpdated = await prisma.produit.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        recettesProduits: {
          include: {
            ingredient: true
          }
        }
      }
    });

    // Mettre à jour les recettes si fournies
    if (recettes) {
      // Supprimer les anciennes recettes
      await prisma.recetteProduit.deleteMany({
        where: { produitId: parseInt(id) }
      });

      // Créer les nouvelles recettes
      if (recettes.length > 0) {
        await prisma.recetteProduit.createMany({
          data: recettes.map(r => ({
            produitId: parseInt(id),
            ingredientId: r.ingredientId,
            quantite: parseFloat(r.quantite),
            unite: r.unite
          }))
        });
      }

      // Récupérer le produit avec les nouvelles recettes
      const produitFinal = await prisma.produit.findUnique({
        where: { id: parseInt(id) },
        include: {
          recettesProduits: {
            include: {
              ingredient: true
            }
          }
        }
      });

      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'update',
          resource: 'produit',
          resourceId: produitFinal.id,
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        }
      });

      return res.json(produitFinal);
    }

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'produit',
        resourceId: produitUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(produitUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du produit.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const produit = await prisma.produit.findUnique({
      where: { id: parseInt(id) }
    });

    if (!produit) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }

    await prisma.produit.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'produit',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Produit supprimé avec succès.' });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(409).json({ error: 'Impossible de supprimer: produit utilisé dans des ventes.' });
    }
    console.error('Erreur lors de la suppression du produit:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du produit.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

