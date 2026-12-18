const axios = require("axios");
const tokenT = process.env.GHL_TOKEN_T;
const tokenS = process.env.GHL_TOKEN_S;
const locationIdT = "0UDiFDyAqwzL1FUL6V2v";
const locationIdS = "Wo8cXl1r2kSzsTzhlZzh";

const crmRequestSearch = async (criteria, account) => {

  const headers = {
    "Content-Type": "application/json",
    "Version": "v3",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  const payload = {
    locationId : account === "T" ? locationIdT : locationIdS,
    pageLimit: 20,
    page: 1,
    query: criteria,
  };

    try {
        const response = await axios.post(
            "https://services.leadconnectorhq.com/contacts/search",
            payload,
            { headers }
        );
        return response.data.contacts;
    } catch (error) {
        throw new Error("Failed to fetch from CRM");
    }
};

const crmClearNotes = async (contactId, locationId) => {
  if (contactId && locationId) {
    const account = locationId === locationIdT ? "T" : "S";
    let notes = [];
    
    const headers = {
      "Content-Type": "application/json",
      "Version": "v3",
      Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
    };
  
    try {
      const response = await axios.get(
        `https://services.leadconnectorhq.com/contacts/${contactId}/notes`,
        { headers }
      );
      notes = response.data.notes;
    } catch (error) {
      throw new Error("Failed to clear notes from CRM");
    }

    for (const note of notes) {
      if (note.title === "Notas de QQCatalyst") {
        await crmDeleteNote(contactId, note.id, account);
      }
    }
  }
};

const crmDeleteNote = async (contactId, noteId, account) => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v3",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  try {
    const response = await axios.delete(
      `https://services.leadconnectorhq.com/contacts/${contactId}/notes/${noteId}`,
      { headers }
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete note from CRM");
  }
};

const crmSetUsersPermission = async (usersId, assignedDataOnly, account) => {
  if (!Array.isArray(usersId)) {
    usersId = [usersId];
  }
  let results = [];
  for (const userId of usersId) {
    if (userId) {
      results.push(setUserPermission(userId, assignedDataOnly, account));
    }
  }
  return Promise.all(results);
}

const setUserPermission = async (userId, assignedDataOnly, account = "T") => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v3",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  const payload = {
    permissions: {
      assignedDataOnly: assignedDataOnly,
    },
  };

  try {
    const response = await axios.put(
      `https://services.leadconnectorhq.com/users/${userId}`,
      payload,
      { headers }
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to set user permission in CRM");
  }
};

module.exports = {
  crmRequestSearch,
  crmClearNotes,
  crmSetUsersPermission
};
