const {
  insertContact,
  getNotes,
  insertNotes,
  getPhoneList,
  addTagSoldToContacts
} = require("../helpers/crmQQCatalyst");
const { crmSetUsersPermission, crmUpdateContact } = require("../helpers/crm");

const insert = async (req, res) => {
  const authHeader = req.headers.authorization;
  const secret = process.env.GHL_WEBHOOK_SECRET;

  if (authHeader !== `Bearer ${secret}` && authHeader !== secret) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  try {
    const result = await insertContact(req.body.customData);
    if (result && result.qqId === 0) {
      return res.status(400).json({ message: result.ErrorMessage });
    }
    
    await crmUpdateContact(req.body.customData.CrmContactId, result, req.body.customData.Marketing);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getNotesController = async (req, res) => {
  const authHeader = req.headers.authorization;
  const secret = process.env.GHL_WEBHOOK_SECRET;

  if (authHeader !== `Bearer ${secret}` && authHeader !== secret) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  try {
    const result = await getNotes(req.body.customData);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const insertNotesController = async (req, res) => {
  const authHeader = req.headers.authorization;
  const secret = process.env.GHL_WEBHOOK_SECRET;

  if (authHeader !== `Bearer ${secret}` && authHeader !== secret) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  try {
    const result = await insertNotes(req.body.customData);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPhoneListController = async (req, res) => {
  const authHeader = req.headers.authorization;
  const secret = process.env.GHL_WEBHOOK_SECRET;
  
  if (authHeader !== `Bearer ${secret}` && authHeader !== secret) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  try {
    const result = await getPhoneList();
    res.status(200).json({ phones: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addTagSoldController = async (req, res) => {
  const authHeader = req.headers.authorization;
  const secret = process.env.GHL_WEBHOOK_SECRET;
  
  if (authHeader !== `Bearer ${secret}` && authHeader !== secret) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  try {
    await addTagSoldToContacts();
    res.status(200).json({ message: "Tag 'Sold' added to contacts successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const setUsersPermissionController = async (req, res) => {
  const authHeader = req.headers.authorization;
  const secret = process.env.GHL_WEBHOOK_SECRET;

  if (authHeader !== `Bearer ${secret}` && authHeader !== secret) {
    return res.status(401).json({
      error: "Unauthorized",
    });
  }

  try {
    const { UsersId, AssignedDataOnly, Account } = req.body.customData;
    const result = await crmSetUsersPermission(
      UsersId,
      AssignedDataOnly,
      Account,
    );
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  insert,
  getNotesController,
  insertNotesController,
  getPhoneListController,
  addTagSoldController,
  setUsersPermissionController,
};
