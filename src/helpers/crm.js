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

module.exports = {
  crmRequestSearch,
};
