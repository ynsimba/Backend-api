const prisma = require('../utils/prisma');

const getAll = async (req, res) => {
  try {
    const { role, module, action } = req.query;
    
    const where = {};
    if (role) where.role = role;
    if (module) where.module = module;
    if (action) where.action = action;

    const permissions = await prisma.permission.findMany({
      where,
      orderBy: [{ role: 'asc' }, { module: 'asc' }, { action: 'asc' }]
    });

    res.json(permissions);
  } catch (error) {
    console.error('Erreur lors de la récupération des permissions:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des permissions.' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const permission = await prisma.permission.findUnique({
      where: { id: parseInt(id) }
    });

    if (!permission) {
      return res.status(404).json({ error: 'Permission non trouvée.' });
    }

    res.json(permission);
  } catch (error) {
    console.error('Erreur lors de la récupération de la permission:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la permission.' });
  }
};

const create = async (req, res) => {
  try {
    const { role, module, action, autorise } = req.body;

    if (!role || !module || !action) {
      return res.status(400).json({ error: 'Rôle, module et action requis.' });
    }

    const permission = await prisma.permission.create({
      data: {
        role,
        module,
        action,
        autorise: autorise !== undefined ? autorise : true
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'create',
        resource: 'permission',
        resourceId: permission.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.status(201).json(permission);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Permission déjà existante pour ce rôle, module et action.' });
    }
    console.error('Erreur lors de la création de la permission:', error);
    res.status(500).json({ error: 'Erreur lors de la création de la permission.' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { autorise } = req.body;

    const permission = await prisma.permission.findUnique({
      where: { id: parseInt(id) }
    });

    if (!permission) {
      return res.status(404).json({ error: 'Permission non trouvée.' });
    }

    const permissionUpdated = await prisma.permission.update({
      where: { id: parseInt(id) },
      data: {
        autorise: autorise !== undefined ? autorise : permission.autorise
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'update',
        resource: 'permission',
        resourceId: permissionUpdated.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json(permissionUpdated);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la permission:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la permission.' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const permission = await prisma.permission.findUnique({
      where: { id: parseInt(id) }
    });

    if (!permission) {
      return res.status(404).json({ error: 'Permission non trouvée.' });
    }

    await prisma.permission.delete({
      where: { id: parseInt(id) }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'delete',
        resource: 'permission',
        resourceId: parseInt(id),
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      }
    });

    res.json({ message: 'Permission supprimée avec succès.' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la permission:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de la permission.' });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};

