const axios = require("axios");
let accessToken89;
let accessToken117;
let tokenExpired89 = false;
let tokenExpired117 = false;

const getAccessToken89 = async () => {
  const params = new URLSearchParams();
  params.append("client_id", process.env.QQ1_CLIENT_ID);
  params.append("client_secret", process.env.QQ1_CLIENT_SECRET);
  params.append("grant_type", "password");
  params.append("username", process.env.QQ89_USER);
  params.append("password", process.env.QQ89_PASSWORD);

  try {
    const response = await axios.post(
      "https://login.qqcatalyst.com/oauth/token",
      params,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    return response.data.access_token;
  } catch (error) {
    throw new Error("Failed to fetch access token QQ-1");
  }
};

const getAccessToken117 = async () => {
  const params = new URLSearchParams();
  params.append("client_id", process.env.QQ2_CLIENT_ID);
  params.append("client_secret", process.env.QQ2_CLIENT_SECRET);
  params.append("grant_type", "password");
  params.append("username", process.env.QQ117_USER);
  params.append("password", process.env.QQ117_PASSWORD);

  try {
    const response = await axios.post(
      "https://login.qqcatalyst.com/oauth/token",
      params,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    return response.data.access_token;
  } catch (error) {
    throw new Error("Failed to fetch access token QQ-2");
  }
};

const getAccessToken = async (office, update) => {
  if (office === 89) {
    if (tokenExpired89) {
      await new Promise((resolve) => setTimeout(resolve, 45000));
      return accessToken89;
    }
    if (accessToken89 && !update) {
      return accessToken89;
    }
    if (accessToken89 && update) {
      tokenExpired89 = true;
      await new Promise((resolve) => setTimeout(resolve, 45000));
      accessToken89 = await getAccessToken89();
      tokenExpired89 = false;
    } else if (!accessToken89) {
      tokenExpired89 = true;
      accessToken89 = await getAccessToken89();
      tokenExpired89 = false;
    }
    return accessToken89;
  } 
  
  if (office === 117) {
    if (tokenExpired117) {
      await new Promise((resolve) => setTimeout(resolve, 45000));
      return accessToken117;
    }
    if (accessToken117 && !update) {
      return accessToken117;
    }
    if (accessToken117 && update) {
      tokenExpired117 = true;
      await new Promise((resolve) => setTimeout(resolve, 45000));
      accessToken117 = await getAccessToken117();
      tokenExpired117 = false;
    } else if (!accessToken117) {
      tokenExpired117 = true;
      accessToken117 = await getAccessToken117();
      tokenExpired117 = false;
    }
    return accessToken117;
  } else {
    return null; // or throw an error if the office is not recognized
  }
};

module.exports = {
  getAccessToken,
};