const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { dateDebut, dateFin, type, statut, employeId } = req.query;
    
    const where = {};
    if (dateDebut || dateFin) {
      where.date = {};
      if (dateDebut) where.date.gte = new Date(dateDebut);
      if (dateFin) where.date.lte = new Date(dateFin);
    }
    if (type) where.type = type;
    if (statut) where.statut = statut;
    if (employeId) where.employeId = parseInt(employeId);

    const ventes = await prisma.vente.findMany({
      where,
      include: {
        employe: {
          select: {
            id: true,
            nom: true,
            role: true
          }
        },
        articlesVente: {
          include: {
            produit: true
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    res.json(ventes);
  } catch (error) {
    console.error('Erreur lors de la récupération des ventes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des ventes.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const vente = await prisma.vente.findUnique({
      where: { id: parseInt(id) },
      include: {
        employe: {
          select: {
            id: true,
            nom: true,
            role: true
          }
        },
        articlesVente: {
          include: {
            produit: true
          }
        },
        commandesTable: {
          include: {
            table: true
          }
        }
      }
    });

    if (!vente) {
      return res.status(404).json({ error: 'Vente non trouvée.' });
    }

    res.json(vente);
  } catch (error) {
    console.error('Erreur lors de la récupération de la vente:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la vente.' });
  }
};

const create = async (req, res) => {
  try {
    const {
      type,
      statut,
      paiement,
      client,
      reduction,
      tva,
      articles,
      tableId
    } = req.body;

    if (!articles || articles.length === 0) {
      return res.status(400).json({ error: 'Au moins un article requis.' });
    }

    // Vérifier et récupérer tous les produits
    const articlesData = [];
    let total = 0;
    
    for (const article of articles) {
      const produit = await prisma.produit.findUnique({
        where: { id: parseInt(article.produitId) }
      });
      if (!produit) {
        return res.status(404).json({ error: `Produit ${article.produitId} non trouvé.` });
      }
      const prix = parseFloat(produit.prix);
      const quantite = parseInt(article.quantite);
      const articleTotal = prix * quantite;
      total += articleTotal;
      
      articlesData.push({
        produitId: parseInt(article.produitId),
        quantite,
        prix,
        total: articleTotal
      });
    }

    // Appliquer la réduction
    const reductionPercent = reduction ? parseFloat(reduction) : 0;
    const montantReduction = total * (reductionPercent / 100);
    total = total - montantReduction;

    // Appliquer la TVA
    const tvaPercent = tva ? parseFloat(tva) : 0;
    const montantTVA = total * (tvaPercent / 100);
    const totalAvecTVA = total + montantTVA;

    // Créer la vente
    const vente = await prisma.vente.create({
      data: {
        type: type || 'SUR_PLACE',
        statut: statut || 'COMPLETE',
        employeId: req.user.id,
        paiement,
        client,
        reduction: reductionPercent,
        tva: tvaPercent,
        total: totalAvecTVA,
        articlesVente: {
          create: articlesData
        }
      },
      include: {
        articlesVente: {
          include: {
            produit: true
          }
        }
      }
    });

    // Si une table est associée, créer la commande de table
    if (tableId) {
      await prisma.commandeTable.create({
        data: {
          tableId: parseInt(tableId),
          venteId: vente.id,
          statut: 'ouverte',
          employeId: req.user.id
        }
      });

      // Mettre à jour le statut de la table
      await prisma.table.update({
        where: { id: parseInt(tableId) },
        data: { statut: 'OCCUPEE' }
      });
    }

    // Mettre à jour les stocks si nécessaire
    for (const article of articles) {
      const produit = await prisma.produit.findUnique({
        where: { id: parseInt(article.produitId) },
        include: {
          recettesProduits: true
        }
      });

      if (produit.recettesProduits && produit.recettesProduits.length > 0) {
        for (const recette of produit.recettesProduits) {
          const quantiteNecessaire = parseFloat(recette.quantite) * parseInt(article.quantite);
          await prisma.mouvementStock.create({
            data: {
              ingredientId: recette.ingredientId,
              type: 'sortie',
              quantite: quantiteNecessaire,
              motif: `Vente #${vente.id} - Produit: ${produit.nom}`,
              uniteUtilisee: 'principale'
            }
          });

          // Mettre à jour le stock
          const ingredient = await prisma.ingredient.findUnique({
            where: { id: recette.ingredientId }
          });
          await prisma.ingredient.update({
            where: { id: recette.ingredientId },
            data: {
              stockActuel: parseFloat(ingredient.stockActuel) - quantiteNecessaire
            }
          });
        }
      }
    }

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'vente',
        resourceId: vente.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(vente);
  } catch (error) {
    console.error('Erreur lors de la création de la vente:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la vente.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut, paiement, reduction, tva } = req.body;

    const vente = await prisma.vente.findUnique({
      where: { id: parseInt(id) }
    });

    if (!vente) {
      return res.status(404).json({ error: 'Vente non trouvée.' });
    }

    const updateData = {};
    if (statut !== undefined) updateData.statut = statut;
    if (paiement !== undefined) updateData.paiement = paiement;
    if (reduction !== undefined) updateData.reduction = parseFloat(reduction);
    if (tva !== undefined) updateData.tva = parseFloat(tva);

    // Recalculer le total si réduction ou TVA changent
    if (reduction !== undefined || tva !== undefined) {
      const articles = await prisma.articleVente.findMany({
        where: { venteId: parseInt(id) }
      });
      let sousTotal = 0;
      for (const article of articles) {
        sousTotal += parseFloat(article.total);
      }
      const reductionPercent = updateData.reduction || parseFloat(vente.reduction);
      const tvaPercent = updateData.tva !== undefined ? parseFloat(updateData.tva) : (vente.tva ? parseFloat(vente.tva) : 0);
      const montantReduction = sousTotal * (reductionPercent / 100);
      const totalSansTVA = sousTotal - montantReduction;
      const montantTVA = totalSansTVA * (tvaPercent / 100);
      updateData.total = totalSansTVA + montantTVA;
    }

    const venteUpdated = await prisma.vente.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        articlesVente: {
          include: {
            produit: true
          }
        }
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'vente',
        resourceId: venteUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(venteUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la vente:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la vente.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const vente = await prisma.vente.findUnique({
      where: { id: parseInt(id) }
    });

    if (!vente) {
      return res.status(404).json({ error: 'Vente non trouvée.' });
    }

    // Annuler plutôt que supprimer
    await prisma.vente.update({
      where: { id: parseInt(id) },
      data: { statut: 'ANNULEE' }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'cancel',
        resource: 'vente',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Vente annulée avec succès.' });
  } catch (error) {
    console.error('Erreur lors de l\'annulation de la vente:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation de la vente.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};