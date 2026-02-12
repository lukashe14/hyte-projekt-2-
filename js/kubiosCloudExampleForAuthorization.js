// Description: Example of Kubios Cloud API authorization using Node.js
// Based on Kubioscloud Python example for Authorization code grant flow
// Source: bitbucket.org/kubios
// Translated to Node.js by: Sakari Lukkarinen
// Usage: node kubiosCloudExampleForAuthorization.js
// Version: 1.0

require('dotenv').config()
const axios = require('axios')
const uuid = require('uuid')
const { setLevel, info } = require('loglevel')

setLevel('info')

const USERNAME = process.env.KUBIOS_USERNAME
const PASSWORD = process.env.KUBIOS_PASSWORD
const CLIENT_ID = process.env.CLIENT_ID
const LOGIN_URL = process.env.LOGIN_URL
const REDIRECT_URI = process.env.REDIRECT_URI
const USER_AGENT = process.env.USER_AGENT


class AuthenticationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AuthenticationError'
  }
}

// Login to Kubios API
// Returns id_token
const user_login = async () => {
  const csrfToken = uuid.v4()

  const loginData = {
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    username: USERNAME,
    password: PASSWORD,
    response_type: 'token',
    scope: 'openid',
    _csrf: csrfToken,
  }

  // console.log('Login data:', loginData)
  console.log(`Authenticating to ${LOGIN_URL} with client_id: ${CLIENT_ID}`)

  try {
    const loginResponse = await axios.post(LOGIN_URL, new URLSearchParams(loginData), {
      headers: {
        'Cookie': `XSRF-TOKEN=${csrfToken}`,
        'User-Agent': USER_AGENT,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      maxRedirects: 0,
      validateStatus: (status) => status >= 200 && status < 400,
    })

    const locationUrl = loginResponse.headers.location
    if (locationUrl === LOGIN_URL) {
      throw new AuthenticationError(`Status: ${loginResponse.status}, Authentication failed.`)
    }

    const parsedUrl = new URL(locationUrl)
    const parameters = new URLSearchParams(parsedUrl.hash.substring(1))
    const tokens = {
      id_token: parameters.get('id_token'),
      access_token: parameters.get('access_token'),
    }

    return tokens
  } catch (error) {
    console.error('Error during authentication:', error.message)
    throw new AuthenticationError('Authentication failed.')
  }
}

// Main function
// Test obtained credentials by querying user details
const main = async () => {
  try {
    const tokens = await user_login()

    info('Query for user details to test obtained credentials')
    const response = await axios.get('https://analysis.kubioscloud.com/v1/user/self', {
      headers: {
        'Authorization': tokens.id_token,
        'User-Agent': USER_AGENT,
      },
    })

    console.log('User details:')
    console.log(response.data)
  } catch (error) {
    console.error('Error:', error.message)
  }
}

main()