const bcrypt = require('bcrypt');
const prisma = require('../utils/prisma');

// Récupérer tous les employés
const getAll = async (req, res) => {
  try {
    const { role, actif, archive, search } = req.query;
    
    const where = {};
    if (role) where.role = role;
    if (actif !== undefined) where.actif = actif === 'true';
    if (archive !== undefined) where.archive = archive === 'true';
    if (search) {
      where.OR = [
        { nom: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { telephone: { contains: search, mode: 'insensitive' } }
      ];
    }

    const employes = await prisma.employe.findMany({
      where,
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        telephone: true,
        adresse: true,
        dateNaissance: true,
        dateEmbauche: true,
        dateCreation: true,
        salaire: true,
        notes: true,
        actif: true,
        archive: true
      },
      orderBy: { dateCreation: 'desc' }
    });

    res.json(employes);
  } catch (error) {
    console.error('Erreur lors de la récupération des employés:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des employés.' });
  }
};

// Récupérer un employé par ID
const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const employe = await prisma.employe.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        telephone: true,
        adresse: true,
        dateNaissance: true,
        dateEmbauche: true,
        dateCreation: true,
        salaire: true,
        notes: true,
        actif: true,
        archive: true
      }
    });

    if (!employe) {
      return res.status(404).json({ error: 'Employé non trouvé.' });
    }

    res.json(employe);
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'employé:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'employé.' });
  }
};

// Créer un employé
const create = async (req, res) => {
  try {
    const {
      nom,
      role,
      email,
      telephone,
      adresse,
      dateNaissance,
      dateEmbauche,
      salaire,
      notes,
      password
    } = req.body;

    if (!nom || !role) {
      return res.status(400).json({ error: 'Nom et rôle requis.' });
    }

    // Hasher le mot de passe si fourni
    let passwordHash = null;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const employe = await prisma.employe.create({
      data: {
        nom,
        role,
        email,
        telephone,
        adresse,
        dateNaissance: dateNaissance ? new Date(dateNaissance) : null,
        dateEmbauche: dateEmbauche ? new Date(dateEmbauche) : null,
        salaire: salaire ? parseFloat(salaire) : null,
        notes,
        passwordHash
      },
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        telephone: true,
        adresse: true,
        dateNaissance: true,
        dateEmbauche: true,
        dateCreation: true,
        salaire: true,
        notes: true,
        actif: true,
        archive: true
      }
    });

    // Enregistrer la modification
    await prisma.modificationEmploye.create({
      data: {
        employeId: employe.id,
        type: 'creation',
        nouvelleValeur: JSON.stringify(employe),
        modifiePar: req.user.id
      }
    });

    // Log d'audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'employe',
        resourceId: employe.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(employe);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email déjà utilisé.' });
    }
    console.error('Erreur lors de la création de l\'employé:', error);
    res.status(500).json({ error: 'Erreur lors de la création de l\'employé.' });
  }
};

// Mettre à jour un employé
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nom,
      role,
      email,
      telephone,
      adresse,
      dateNaissance,
      dateEmbauche,
      salaire,
      notes,
      password,
      actif,
      archive
    } = req.body;

    // Récupérer l'employé existant pour l'historique
    const ancienEmploye = await prisma.employe.findUnique({
      where: { id: parseInt(id) }
    });

    if (!ancienEmploye) {
      return res.status(404).json({ error: 'Employé non trouvé.' });
    }

    const updateData = {};
    if (nom !== undefined) updateData.nom = nom;
    if (role !== undefined) updateData.role = role;
    if (email !== undefined) updateData.email = email;
    if (telephone !== undefined) updateData.telephone = telephone;
    if (adresse !== undefined) updateData.adresse = adresse;
    if (dateNaissance !== undefined) updateData.dateNaissance = dateNaissance ? new Date(dateNaissance) : null;
    if (dateEmbauche !== undefined) updateData.dateEmbauche = dateEmbauche ? new Date(dateEmbauche) : null;
    if (salaire !== undefined) updateData.salaire = salaire ? parseFloat(salaire) : null;
    if (notes !== undefined) updateData.notes = notes;
    if (actif !== undefined) updateData.actif = actif;
    if (archive !== undefined) updateData.archive = archive;

    // Hasher le nouveau mot de passe si fourni
    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const employe = await prisma.employe.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        telephone: true,
        adresse: true,
        dateNaissance: true,
        dateEmbauche: true,
        dateCreation: true,
        salaire: true,
        notes: true,
        actif: true,
        archive: true
      }
    });

    // Enregistrer la modification
    await prisma.modificationEmploye.create({
      data: {
        employeId: employe.id,
        type: 'update',
        ancienValeur: JSON.stringify(ancienEmploye),
        nouvelleValeur: JSON.stringify(employe),
        modifiePar: req.user.id
      }
    });

    // Log d'audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'employe',
        resourceId: employe.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(employe);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Email déjà utilisé.' });
    }
    console.error('Erreur lors de la mise à jour de l\'employé:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'employé.' });
  }
};

// Supprimer un employé (soft delete)
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const employe = await prisma.employe.findUnique({
      where: { id: parseInt(id) }
    });

    if (!employe) {
      return res.status(404).json({ error: 'Employé non trouvé.' });
    }

    // Soft delete : archiver au lieu de supprimer
    const employeArchive = await prisma.employe.update({
      where: { id: parseInt(id) },
      data: { archive: true, actif: false },
      select: {
        id: true,
        nom: true,
        role: true,
        email: true,
        telephone: true,
        adresse: true,
        dateNaissance: true,
        dateEmbauche: true,
        dateCreation: true,
        salaire: true,
        notes: true,
        actif: true,
        archive: true
      }
    });

    // Enregistrer la modification
    await prisma.modificationEmploye.create({
      data: {
        employeId: employeArchive.id,
        type: 'suppression',
        ancienValeur: JSON.stringify(employe),
        modifiePar: req.user.id
      }
    });

    // Log d'audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'employe',
        resourceId: employeArchive.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Employé archivé avec succès.', employe: employeArchive });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'employé:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'employé.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

