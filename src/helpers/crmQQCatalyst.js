const {
  qqCatalystRequestSearch,
  qqCatalystRequestNotes,
  qqCatalystInsertContact,
  qqCatalystInsertNotes,
  qqCatalystGetRequest,
  qqCatalystSetSource,
} = require("./qqcatalyst");
const { crmClearNotes, crmInsertNote, crmAddTagSoldToContacts } = require("./crm");

const agents = [
  ["Valery Romero", 37419, 18437],
  ["Ingrid Cely", 42436, 18437],
  ["Antonio Munoz", 40624, 18437],
  ["Gabriela Vazquez", 35841, 18437],
  ["Sonia Bobadilla", 19367, 18437],
  ["Lisbeth Lasso", 7805, 1],
  ["Vanessa Arevalo", 9608, 1],
  ["Victoria Thomas", 40772, 18437],
  ["Alicia Avedano", 35860, 18437],
  ["Isabella Pombo", 36183, 18437],
  ["Steven Franco", 24413, 18437],
  ["Valeria Medina", 30032, 18437],
  ["Camila Burbano", 37306, 18437],
  ["Paula Castaneda", 38084, 18437],
  ["Laura Yaya", 41121, 18437],
  ["Monica Barrero", 41457, 18437],
  ["Darelis Fernandez", 2, 1],
  ["Ayme Mena", 10183, 1],
  ["Marco Romero", 10224, 1],
];

const insertContact = async (contactData) => {
  const cleanPhoneNumber = formatPhoneNumber(contactData.Phone);
  const contactExists = await getContactIdAndName(contactData);

  if (contactExists.EntityId === 0) {
    const { agentId, officeId } = getAgentId(contactData.AgentName);
    const contactPayload = {
      FirstName: formatName(contactData.FirstName),
      LastName: formatName(contactData.LastName),
      Email: contactData.Email,
      Phone: cleanPhoneNumber,
      AgentId: agentId,
      LocationID: officeId,
      ContactSubType: "P",
      ContactType: "P",
      Status: "A",
    };

    if (officeId === 18437) {
      const result = await qqCatalystInsertContact(contactPayload, 89);
      if (result) {
        await setSource(
          contactData.Source,
          contactData.Marketing,
          89,
          result.EntityID,
        );
      }
      return {
        qqId: result.EntityID,
        firstName: contactPayload.FirstName,
        lastName: contactPayload.LastName,
      };
    } else if (officeId === 1) {
      const result = await qqCatalystInsertContact(contactPayload, 117);
      if (result) {
        await setSource(
          contactData.Source,
          contactData.Marketing,
          117,
          result.EntityID,
        );
      }
      return {
        qqId: result.EntityID,
        firstName: contactPayload.FirstName,
        lastName: contactPayload.LastName,
      };
    }

    return { qqId: 0, ErrorMessage: "office ID not found." };
  }

  return {
    qqId: contactExists.EntityId,
    firstName: contactExists.FirstName,
    lastName: contactExists.LastName,
  };
};

// Este codigo hay que arreglarlo!!!
const setSource = async (source, marketing, office, contactId) => {
  if (marketing === "S") {
    const sourceMapping = [
      ["email", 49, 19],
      ["whatsapp", 65, 32],
      ["call", 62, 31],
    ];

    const sourceEntry = sourceMapping.find(([src]) => src === source) || [
      "referral",
      55,
      25,
    ];
    return qqCatalystSetSource(
      contactId,
      office === 89 ? sourceEntry[1] : sourceEntry[2],
      office,
    );
  }

  if (source === "email") {
    return qqCatalystSetSource(contactId, office === 89 ? 49 : 19, office);
  } else {
    return qqCatalystSetSource(contactId, office === 89 ? 84 : 35, office);
  }
};

const getNotes = async (contactData) => {
  const contact = await getContactIdAndName(contactData);
  if (
    contact.EntityId !== 0 &&
    (contact.Office === 89 || contact.Office === 117)
  ) {
    const [notes] = await Promise.all([
      qqCatalystRequestNotes(contact.EntityId, contact.Office),
      crmClearNotes(contactData.CrmContactId, contactData.CrmLocationId),
    ]);
    if (!notes || notes.length === 0) {
      return "No notes found for this contact.";
    }
    return crmInsertNote(
      contactData.CrmContactId,
      makeOneNote(notes),
      contactData.CrmLocationId,
    );
  }

  return "Contact not found for retrieving notes.";
};

const insertNotes = async (noteData) => {
  const contact = await getContactIdAndName(noteData);
  const notePayload = {
    AssignedContactId: contact.EntityId,
    Comment: formatText(noteData.Comment),
    CreatedBy: noteData.CreatedBy || "Trust CRM",
  };
  if (
    contact.EntityId !== 0 &&
    (contact.Office === 89 || contact.Office === 117)
  ) {
    return qqCatalystInsertNotes(notePayload, contact.Office);
  }
  return {
    Result: false,
    ErrorMessage: "Contact not found for inserting notes.",
  };
};

const getContactIdAndName = async (contactData) => {
  const contactId = contactData.QQID ? parseInt(contactData.QQID, 10) : null;
  const phoneNumber = formatPhoneNumber(contactData.Phone);
  if (contactId && !phoneNumber) {
    return getContactNameById(contactId);
  }
  const [contact89, contact117] = await Promise.all([
    qqCatalystRequestSearch(phoneNumber, 89),
    qqCatalystRequestSearch(phoneNumber, 117),
  ]);

  if (contactId) {
    if (contact89.length > 0) {
      const contact = contact89.find(({ EntityId }) => EntityId === contactId);
      if (contact) {
        return {
          EntityId: contact.EntityId,
          FirstName: contact.ContactName.split(" ")[0],
          LastName: contact.ContactName.split(" ").slice(1).join(" "),
          Office: 89,
        };
      }
    }
    if (contact117.length > 0) {
      const contact = contact117.find(({ EntityId }) => EntityId === contactId);
      if (contact) {
        return {
          EntityId: contact.EntityId,
          FirstName: contact.ContactName.split(" ")[0],
          LastName: contact.ContactName.split(" ").slice(1).join(" "),
          Office: 117,
        };
      }
    }
  }

  if (contact89.length > 0) {
    return {
      EntityId: contact89[0].EntityId,
      FirstName: contact89[0].ContactName.split(" ")[0],
      LastName: contact89[0].ContactName.split(" ").slice(1).join(" "),
      Office: 89,
    };
  }

  if (contact117.length > 0) {
    return {
      EntityId: contact117[0].EntityId,
      FirstName: contact117[0].ContactName.split(" ")[0],
      LastName: contact117[0].ContactName.split(" ").slice(1).join(" "),
      Office: 117,
    };
  }

  return { EntityId: 0, FirstName: null, LastName: null, Office: null };
};

const getContactNameById = async (contactId) => {
  const [contact89, contact117] = await Promise.all([
    getContactById(contactId, 89),
    getContactById(contactId, 117),
  ]);
  if (contact89) {
    return {
      EntityId: contactId,
      FirstName: contact89.FirstName,
      LastName: contact89.LastName,
      Office: 89,
    };
  }
  if (contact117) {
    return {
      EntityId: contactId,
      FirstName: contact117.FirstName,
      LastName: contact117.LastName,
      Office: 117,
    };
  }
  return { EntityId: 0, FirstName: null, LastName: null, Office: null };
}

const getAgentId = (agentName) => {
  const agent = agents.find(([name]) => name === agentName);
  return agent
    ? { agentId: agent[1], officeId: agent[2] }
    : { agentId: 2, officeId: 1 };
};

const formatPhoneNumber = (phone) => {
  if (!phone) {
    return "";
  }

  const cleanedPhone = phone.replace(/\D/g, "");
  if (cleanedPhone.length > 10 && cleanedPhone.startsWith("1")) {
    return cleanedPhone.substring(1);
  }
  return cleanedPhone;
};

const formatName = (name) => name?.trim() || "Unknown";
const formatText = (note) => {
  if (!note || note.trim() === "") {
    return ".";
  }

  return note.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t");
};

const makeOneNote = (notes) => {
  let combinedNotes = "";
  for (const note of notes) {
    combinedNotes += `• ${note.Comment}\n-Created By: ${note.CreatedBy}\n-Created Date: ${note.CreatedOn.substring(0, 10)}\n\n`;
  }
  return combinedNotes;
};

const getPolicies = async (office) => {
  const { Data, TotalItems } = await qqCatalystGetRequest(
    "https://api.qqcatalyst.com/v1/Policies/LastModifiedCreated?pageSize=100&pageNumber=1",
    office,
  );
  if (TotalItems > 100) {
    const totalPages = Math.ceil(TotalItems / 100);
    for (let page = 2; page <= totalPages; page++) {
      const pageData = await qqCatalystGetRequest(
        `https://api.qqcatalyst.com/v1/Policies/LastModifiedCreated?pageSize=100&pageNumber=${page}`,
        office,
      );
      Data.push(...pageData.Data);
    }
  }
  return Data;
};

const getContactById = async (contactId, office) => {
  return qqCatalystGetRequest(
    `https://api.qqcatalyst.com/v1/Contacts/${contactId}/ContactSummaryDTO`,
    office,
  );
};

const getPhoneListByOffice = async (office) => {
  const policies = await getPolicies(office);
  const phoneList = [];
  for (const policy of policies) {
    if (
      policy.Status === "A" &&
      policy.CreatedOn.substring(0, 10) ===
        policy.DateLastModified.substring(0, 10)
    ) {
      const { Phone } = await getContactById(policy.CustomerId, office);
      if (Phone) {
        phoneList.push(Phone.length > 10 ? "+" + Phone : Phone);
      }
    }
  }
  return phoneList;
};

const getPhoneList = async () => {
  const [phoneList89, phoneList117] = await Promise.all([
    getPhoneListByOffice(89),
    getPhoneListByOffice(117),
  ]);
  return [...phoneList89, ...phoneList117];
};

const addTagSoldToContacts = async () => {
  const phoneList = await getPhoneList();
  const locations = [crmAddTagSoldToContacts(phoneList, "T"), crmAddTagSoldToContacts(phoneList, "S")];
  return Promise.all(locations);
}

module.exports = {
  insertContact,
  getNotes,
  insertNotes,
  getPhoneList,
  addTagSoldToContacts
};
