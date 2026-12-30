const axios = require("axios");
const tokenT = process.env.GHL_TOKEN_T;
const tokenS = process.env.GHL_TOKEN_S;
const locationIdT = "0UDiFDyAqwzL1FUL6V2v";
const locationIdS = "Wo8cXl1r2kSzsTzhlZzh";

const crmRequestSearch = async (criteria, account) => {

  const headers = {
    "Content-Type": "application/json",
    "Version": "v4",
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
    const payload = {
      relations: [
        {
          objectKey: "contact",
          recordId: contactId
        }
      ],
    };
    
    const headers = {
      "Content-Type": "application/json",
      "Version": "v4",
      Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
    };
  
    try {
      const response = await axios.post(
        'https://services.leadconnectorhq.com/notes/search',
        payload,
        { headers }
      );
      notes = response.data.notes;
    } catch (error) {
      throw new Error("Failed to clear notes from CRM");
    }

    for (const note of notes) {
      if (note.title === "Notas de QQCatalyst") {
        await crmDeleteNote(note.id, account);
      }
    }
  }
};

const crmDeleteNote = async (noteId, account) => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v4",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  try {
    const response = await axios.delete(
      `https://services.leadconnectorhq.com/notes/${noteId}`,
      { headers }
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to delete note from CRM");
  }
};

const crmInsertNote = async (contactId, note, locationId) => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v4",
    Authorization: `Bearer ${locationId === locationIdT ? tokenT : tokenS}`,
  };

  const notePayload = {
    body: note,
    relations: [
      {
        objectKey: "contact",
        recordId: contactId
      }
    ],
    title: "Notas de QQCatalyst",
    color: "#CFF9FE",
  };

  try {
    const response = await axios.post(
      "https://services.leadconnectorhq.com/notes/",
      notePayload,
      { headers }
    );
    return response.data.id;
  } catch (error) {
    throw new Error("Failed to insert note into CRM");
  }
};

const crmSetUsersPermission = async (usersId, assignedOnly, account) => {
  const users = usersId.split(" ");
  const assignedDataOnly = assignedOnly === "true";
  let results = [];
  for (const userId of users) {
    if (userId) {
      results.push(setUserPermission(userId, assignedDataOnly, account));
    }
  }
  return Promise.all(results);
}

const setUserPermission = async (userId, assignedDataOnly, account = "T") => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v4",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  const payload = {
    permissions: {
      campaignsEnabled: false,
      campaignsReadOnly: false,
      workflowsEnabled: false,
      workflowsReadOnly: false,
      contactsEnabled: true,
      triggersEnabled: false,
      opportunitiesEnabled: true,
      settingsEnabled: true,
      tagsEnabled: true,
      leadValueEnabled: true,
      dashboardStatsEnabled: true,
      bulkRequestsEnabled: true,
      opportunitiesBulkActionsEnabled: true,
      appointmentsEnabled: true,
      reviewsEnabled: false,
      onlineListingsEnabled: false,
      phoneCallEnabled: true,
      conversationsEnabled: true,
      assignedDataOnly: assignedDataOnly,
      funnelsEnabled: false,
      websitesEnabled: false,
      marketingEnabled: false,
      adwordsReportingEnabled: true,
      facebookAdsReportingEnabled: true,
      attributionsReportingEnabled: true,
      membershipEnabled: false,
      botService: false,
      agentReportingEnabled: true,
      socialPlanner: false,
      bloggingEnabled: false,
      invoiceEnabled: false,
      affiliateManagerEnabled: true,
      contentAiEnabled: false,
      refundsEnabled: false,
      recordPaymentEnabled: false,
      cancelSubscriptionEnabled: false,
      paymentsEnabled: false,
      communitiesEnabled: false,
      exportPaymentsEnabled: false,
      certificatesEnabled: false,
      mediaStorageEnabled: true,
      reportingEnabled: true,
      adPublishingEnabled: false,
      adPublishingReadOnly: true,
      wordpressEnabled: false,
      customMenuLinkReadOnly: true,
      customMenuLinkWrite: true,
      gokollabEnabled: false
    },
    scopes: [
      "calendars.readonly",
      "calendars.write",
      "calendars/events.write",
      "calendars/groups.write",
      "contacts.write",
      "contacts/bulkActions.write",
      "conversations.readonly",
      "conversations.write",
      "conversations/message.readonly",
      "conversations/message.write",
      "dashboard/stats.readonly",
      "locations/tags.readonly",
      "locations/tags.write",
      "managed-agents-app.readonly",
      "managed-agents-app.write",
      "managed-agents.buildAndPublish",
      "managed-agents.readonly",
      "managed-agents.write",
      "medias.readonly",
      "medias.write",
      "meet.read",
      "meet.write",
      "opportunities.write",
      "opportunities/bulkActions.write",
      "opportunities/leadValue.readonly",
      "reporting/adwords.readonly",
      "reporting/agent.readonly",
      "reporting/facebookAds.readonly",
      "settings.write",
      "text-ai-agent-training.write",
      "text-ai-agents.write",
      "voice-ai-agents.readonly",
      "voice-ai-agents.write",
      "voice-ai-common.readonly",
      "voice-ai-common.write"
    ],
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

const crmAddTagSoldToContacts = async (phoneList, account) => {
  for (const phone of phoneList) {
    try {
      const contacts = await crmRequestSearch(phone, account);
      for (const contact of contacts) {
        await addTag(contact.id, "sold", account);
      }
    } catch (error) {
      throw new Error(`Failed to add tag to contact with phone ${phone}:`);
    }
  }
};

const addTag = async (contactId, tagName, account) => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v4",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  const payload = {
    tags: [tagName]
  };

  try {
    const response = await axios.post(
      `https://services.leadconnectorhq.com/contacts/${contactId}/tags`,
      payload,
      { headers }
    );
    return response.data;
  } catch (error) {
    throw new Error("Failed to add tag to contact in CRM");
  }
};

const crmUpdateContact = async (contactId, contactData, account) => {
  const headers = {
    "Content-Type": "application/json",
    "Version": "v4",
    Authorization: `Bearer ${account === "T" ? tokenT : tokenS}`,
  };

  const payload = {
    firstName: contactData.firstName,
    lastName: contactData.lastName,
    customFields: [
      {
        key: "qq_id",
        fieldValue: contactData.qqId || ""
      }
    ]
  };

  try {
    const response = await axios.patch(
      `https://services.leadconnectorhq.com/contacts/${contactId}`,
      payload,
      { headers }
    );
    await addTag(contactId, "qqcatalyst", account);
    return response.data.traceId;
  } catch (error) {
    throw new Error("Failed to update contact in CRM");
  }
};

module.exports = {
  crmRequestSearch,
  crmClearNotes,
  crmInsertNote,
  crmSetUsersPermission,
  crmAddTagSoldToContacts,
  crmUpdateContact
};
