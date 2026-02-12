#!/usr/bin/env python3
"""Kubioscloud example for Authorization
The original code: 
https://bitbucket.org/kubios/workspace/snippets/4X95xd/kubioscloud-example-for-authorization-code
Created by Perttu Ranta-aho last modified 2021-11-10

Sakari Lukkarinen 2025-01-22
Added use of .env file for storing sensitive data
"""
import logging
import os
import uuid
from typing import Dict
from urllib.parse import parse_qs, urlparse
from dotenv import load_dotenv
import requests

# Read environment variables from .env file
load_dotenv()
USERNAME = os.getenv("USERNAME")
PASSWORD = os.getenv("PASSWORD")
CLIENT_ID = os.getenv("CLIENT_ID")
LOGIN_URL = os.getenv("LOGIN_URL")
TOKEN_URL = os.getenv("TOKEN_URL")
REDIRECT_URI = os.getenv("REDIRECT_URI")
USER_AGENT = os.getenv("USER_AGENT")

class AuthenticationError(BaseException):
    """Authentication Error"""

def user_login(
    username: str, password: str, client_id: str, redirect_uri: str = REDIRECT_URI
) -> Dict[str, str]:
    """Get authentication tokens using username & password.

    :param: username: KubiosCloud username
    :param: password: Password

    :return: dict with authentication and refresh tokens
    """
    log = logging.getLogger(__name__)
    csrf = str(uuid.uuid4())

    # Authentication
    session = requests.session()
    log.info("Authenticating to %r with client_id: %r", LOGIN_URL, client_id)
    login_data = {
        "client_id": client_id,
        "redirect_uri": redirect_uri,
        "username": username,
        "password": password,
        "response_type": "token",
        "scope": "openid",
        "_csrf": csrf,
    }
    login_response = session.post(
        LOGIN_URL,
        data=login_data,
        allow_redirects=False,
        headers={"Cookie": f"XSRF-TOKEN={csrf}", "User-Agent": USER_AGENT},
    )
    # Verify results
    login_response.raise_for_status()
    location_url = login_response.headers["Location"]
    if location_url == LOGIN_URL:
        raise AuthenticationError(
            f"Status: {login_response.status_code}, Authentication failed."
        )
    parsed = urlparse(location_url)
    parameters = parse_qs(parsed.fragment)
    log.info("Authentication successful")
    log.info("Parameters: %r", parameters)
    tokens = {
        "id_token": parameters["id_token"][0],
        "access_token": parameters["access_token"][0],
    }
    return tokens

def main():
    """Main function"""
    log = logging.getLogger(__name__)

    tokens = user_login(USERNAME, PASSWORD, CLIENT_ID)

    log.info("Query for user details to test obtained credentials")
    session = requests.session()
    response = session.get(
        "https://analysis.kubioscloud.com/v1/user/self",
        headers={"Authorization": tokens["id_token"], "User-Agent": USER_AGENT},
    )
    print(response.json())


if __name__ == "__main__":
    main()
